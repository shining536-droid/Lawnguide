'use client';

import { useDiagnosisEvents } from '@/lib/use-diagnosis-events';
import EvidenceChoices from './EvidenceChoices';
import DiagnosisSafety from './DiagnosisSafety';

import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import ProgressBar from './ProgressBar';
import ResultCard from './ResultCard';
import { nextStepId, resolveStepResult } from '@/lib/diagnosis-routing';
import { trackEvent, trackGuideStart } from '@/lib/measurement-page';
import type { Question, BranchesFile, ResultsFile } from '@/lib/domains';

interface DiagnosisFlowProps {
  questions: Question[];
  branches: BranchesFile;
  results: ResultsFile;
  domainName: string;
  /** 도메인 id (예: 'unemployment'). GA4 guide_domain 파라미터용 — 표시명(domainName)과 구분한다. */
  domain: string;
}

const REDIRECTS: Record<string, { message: string; link: string; linkText: string }> = {
  REDIRECT_SANGGA: {
    message: '상가건물 임대차는 별도 상황 정리를 이용해주세요.',
    link: '/diagnosis/sangga',
    linkText: '상가건물 임대차 준비사항 확인하기',
  },
};

function ShareButtons() {
  const [copied, setCopied] = useState(false);

  // 결과 복원 기능이 없으므로 진단 선택값을 URL 에 싣지 않는다 (개인정보·로그 노출 방지).
  // 쿼리 없는 페이지 URL 만 복사한다.
  const handleCopyLink = useCallback(() => {
    const url = `${window.location.origin}${window.location.pathname}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, []);

  const handleSavePDF = useCallback(() => {
    window.print();
  }, []);

  return (
    <>
      <button
        onClick={handleCopyLink}
        className="btn-secondary btn-sm"
      >
        {copied ? '복사됨!' : '링크 복사'}
      </button>
      <button
        onClick={handleSavePDF}
        className="rounded-lg bg-[#165be0] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        PDF 저장
      </button>
      <button
        disabled
        className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-400 cursor-not-allowed"
        title="준비 중"
      >
        카카오톡 공유
      </button>
    </>
  );
}

export default function DiagnosisFlow({ questions, branches, results, domainName, domain }: DiagnosisFlowProps) {
  // 과거에 복사된 공유 링크(?field=value…)가 열릴 수 있다. 결과 복원은 지원하지 않으므로
  // 주소창·재공유·이후 계측에 진단 선택값이 남지 않도록 쿼리를 즉시 제거한다.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.search) return;
    window.history.replaceState(window.history.state, '', window.location.pathname);
  }, []);
  // Auto-skip Q1 if it has only one option (e.g., drug-crime has only "혐의")
  const q1Skip = useMemo(() => {
    const q1 = questions[0];
    if (q1 && q1.options.length === 1) {
      const value = String(q1.options[0].value);
      const nextId = q1.next[value];
      const nextIndex = questions.findIndex((q) => q.id === nextId);
      if (nextIndex >= 0) {
        return { answers: { [q1.field]: value }, startIndex: nextIndex };
      }
    }
    return null;
  }, [questions]);

  const [answers, setAnswers] = useState<Record<string, string>>(q1Skip?.answers ?? {});
  const [currentIndex, setCurrentIndex] = useState(q1Skip?.startIndex ?? 0);
  const [history, setHistory] = useState<number[]>([q1Skip?.startIndex ?? 0]);
  const [finished, setFinished] = useState(false);
  const [redirect, setRedirect] = useState<string | null>(null);
  const [multiSelectState, setMultiSelectState] = useState<Record<string, boolean>>({});

  const currentQuestion = questions[currentIndex];
  const snapshots = useRef<Array<{ answers: typeof answers; choices: typeof multiSelectState }>>([]);
  const docs = currentQuestion?.field === 'existing_docs';
  // 안전 안내로 곧바로 종료했는지 추론할 수 없도록 이혼은 첫 질문까지만 세부 계측한다.
  const step = !currentQuestion || finished || redirect || (domain === 'divorce' && history.length > 1)
    ? null : docs ? 'evidence' : 'question';
  const { answer: recordStep, reset: resetEvents } = useDiagnosisEvents('diagnosis_route', step,
    history.filter(i => questions[i]?.field !== 'existing_docs').length);

  const screenRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    screenRef.current?.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    screenRef.current?.focus({ preventScroll: true });
  }, [currentIndex, finished, redirect]);

  /* ─── /diagnosis 퍼널 계측 (situation_start → situation_complete) ───
     기존 이벤트(chat_start·chat_complete·diagnosis_save·diagnosis_share)는 /chat 결과카드에서 발사되는 것이라
     이름·파라미터를 건드리지 않는다. 이름이 섞이지 않도록 /diagnosis 경로는 화면 명칭('상황 정리')을 따라
     situation_* 으로 분리하고, entry_surface='diagnosis_route' 를 함께 보낸다 (ANALYTICS_EVENTS.md 참조).
     PII 금지: 사용자의 선택 조합(answers)·자유입력·결과 문구는 보내지 않고, 앱이 정의한 카테고리 값만 보낸다. */
  const trackDiagnosis = useCallback(
    (eventName: 'situation_start' | 'situation_complete', params?: Record<string, string>) => {
      trackEvent(eventName, {
        guide_domain: domain,
        entry_surface: 'diagnosis_route',
        page_path: window.location.pathname,
        ...params,
      });
    },
    [domain]
  );

  // situation_start — 첫 질문에 실제로 답한 시점에 1회. 페이지 렌더나 CTA 노출로는 발사하지 않는다.
  const startFired = useRef(false);
  const fireStartOnce = useCallback(() => {
    if (startFired.current) return;
    startFired.current = true;
    trackDiagnosis('situation_start');
    trackGuideStart(domain);
  }, [trackDiagnosis, domain]);

  // 결과 상태로 전환됐을 때의 결과 엔트리 — 화면에 렌더되는 것과 같은 계산을 재사용한다.
  const finishedResult = useMemo(() => {
    if (!finished) return null;
    return resolveStepResult(branches, results, answers);
  }, [finished, branches, answers, results]);

  // situation_complete — flow 가 실제로 결과 상태에 도달했을 때 1회.
  // ref 가드로 리렌더·StrictMode 중복 발사를 막는다(ChatResultCard 의 chat_complete 와 같은 방식).
  const completeFired = useRef(false);
  useEffect(() => {
    if (!finished || !finishedResult || completeFired.current) return;
    completeFired.current = true;
    // 안전 안내를 본 이용자를 구분할 수 없도록 이혼 경로 전체에 같은 완료 항목을 보낸다.
    trackDiagnosis('situation_complete', domain === 'divorce' ? {} : {
      result_type_id: finishedResult.type_id,
      // risk_level 은 경로에 따라 안내 문장이 들어올 수 있어 ChatResultCard 와 동일한 화이트리스트로 좁힌다.
      risk_level: ['높음', '보통', '낮음'].includes(finishedResult.risk_level) ? finishedResult.risk_level : 'other',
    });
  }, [finished, finishedResult, trackDiagnosis, domain]);

  // 이전 답을 반영해 지금 가능한 최장 경로를 계산한다. 앞으로 갈라질 경로는 상한으로 표시한다.
  const [minimum, maximum] = useMemo(() => {
    if (!currentQuestion) return [history.length, history.length];
    const keys = Array.from(new Set(['perspective', ...questions.flatMap(q => q.next_if?.map(r => r.field) ?? [])]));
    type Range = [number, number];
    const lengths = new Map<string, Range>();
    const remaining = (q: Question, state: Record<string, string>): Range => {
      const key = JSON.stringify([q.id, ...keys.map(k => state[k])]);
      const known = lengths.get(key);
      if (known !== undefined) return known;
      lengths.set(key, [0, 0]);
      const paths = q.options.map((option): Range => {
        const value = String(option.value);
        const next = keys.includes(q.field) ? { ...state, [q.field]: value } : state;
        const child = questions.find(item => item.id === nextStepId(q, value, next));
        return child ? remaining(child, next) : [0, 0];
      });
      const range: Range = paths.length ? [
        1 + Math.min(...paths.map(p => p[0])),
        1 + Math.max(...paths.map(p => p[1])),
      ] : [1, 1];
      lengths.set(key, range);
      return range;
    };
    return remaining(currentQuestion, answers).map(n => history.length - 1 + n);
  }, [questions, answers, history.length, currentQuestion]);

  const advanceToNext = useCallback(
    (nextId: string | undefined) => {
      if (nextId && nextId.startsWith('REDIRECT_')) {
        setRedirect(nextId);
        return;
      }
      if (!nextId || nextId === 'RESULT') {
        setFinished(true);
        return;
      }
      const nextIndex = questions.findIndex((q) => q.id === nextId);
      if (nextIndex >= 0) {
        setHistory((prev) => [...prev, nextIndex]);
        setCurrentIndex(nextIndex);
      } else {
        setFinished(true);
      }
    },
    [questions]
  );

  const handleSelect = (value: string) => {
    if (!currentQuestion) return;
    moved.current = true;
    snapshots.current.push({ answers, choices: multiSelectState });
    fireStartOnce();
    recordStep(docs && !value);
    const newAnswers = { ...answers, [currentQuestion.field]: value };
    setAnswers(newAnswers);
    setMultiSelectState({});
    advanceToNext(nextStepId(currentQuestion, value, newAnswers));
  };

  const handleBack = () => {
    const previous = snapshots.current.pop();
    if (!previous) return;
    setAnswers(previous.answers);
    setMultiSelectState(previous.choices);
    if (!finished && !redirect) {
      setHistory(history.slice(0, -1));
      setCurrentIndex(history[history.length - 2]);
    }
    setFinished(false);
    setRedirect(null);
  };

  const handleRestart = useCallback(() => {
    // "다시 정리하기" 는 새로운 진단 1회다. 다시 답하면 start, 다시 끝내면 complete 가 각각 1회 더 발사된다.
    startFired.current = false;
    completeFired.current = false;
    snapshots.current = [];
    resetEvents();
    setAnswers(q1Skip?.answers ?? {});
    setCurrentIndex(q1Skip?.startIndex ?? 0);
    setHistory([q1Skip?.startIndex ?? 0]);
    setMultiSelectState({});
    setFinished(false);
    setRedirect(null);
  }, [q1Skip, resetEvents]);

  // Redirect screen
  if (redirect) {
    const info = REDIRECTS[redirect];
    return (
      <div ref={screenRef} tabIndex={-1} className="scroll-mt-20">
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm text-center">
          <p className="mb-6 text-lg text-gray-700">{info?.message ?? '별도 상황 정리를 이용해주세요.'}</p>
          <Link
            href={info?.link ?? '/'}
            className="inline-block rounded-xl bg-primary-600 px-8 py-3.5 text-base font-semibold text-white hover:bg-primary-700"
          >
            {info?.linkText ?? '이동'} {'\u2192'}
          </Link>
        </div>
        <button
          onClick={handleBack}
          className="mt-4 text-sm text-gray-400 hover:text-primary-600"
        >
          {'\u2190'} 이전 질문
        </button>
      </div>
    );
  }

  if (finished && finishedResult) {
    const result = finishedResult;
    // 안전 안내를 요청한 경우 다른 답변이나 자료 준비를 요구하지 않는다.
    if (domain === 'divorce' && result.type_id === 'TYPE_VIOLENCE') {
      return (
        <div ref={screenRef} tabIndex={-1} className="scroll-mt-20 diagnosis-result space-y-5">
          <section role="alert" className="rounded-xl border-2 border-red-300 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold text-red-800">지금은 안전이 먼저예요</h2>
            <p className="mt-3 leading-relaxed">당장 위험하다면 가능한 한 안전한 곳으로 이동하고 112에 신고하세요. 질문을 더 진행할 필요는 없어요.</p>
            <a href="tel:112" className="mt-4 block rounded-xl bg-red-700 px-5 py-3 text-center font-bold text-white">112 긴급 신고</a>
            <p className="mt-5 leading-relaxed">여성긴급전화 1366은 24시간 상담을 제공하고 필요한 보호 시설을 안내해요.</p>
            <a href="tel:1366" className="mt-3 block rounded-xl border border-primary-600 px-5 py-3 text-center font-bold text-primary-700">1366 상담 전화</a>
            <p className="mt-4 text-sm text-gray-600">전화하면 기기에 통화 기록이 남을 수 있어요.</p>
          </section>
          <button type="button" className="btn-secondary" onClick={handleBack}>이전 질문</button>
          <button type="button" className="btn-secondary" onClick={handleRestart}>처음부터 다시 정리하기</button>
        </div>
      );
    }
    // 청구 유형과 금액에 맞는 기존 결과를 보존하고 자료 부족만 별도로 알린다.
    // 응답 보류를 포함한 안전 확인 답변은 일반 화면과 인쇄물에 담지 않는다.
    const visibleAnswers = { ...answers };
    if (domain === 'divorce') delete visibleAnswers.domestic_violence;
    const evidenceHelp = domain === 'small-claims' && answers.evidence_level === '부족' && result.type_id !== 'TYPE_NO_EVIDENCE'
      ? results.results.find(r => r.type_id === 'TYPE_NO_EVIDENCE')?.first_action
      : undefined;

    return (
      <div ref={screenRef} tabIndex={-1} className="scroll-mt-20 diagnosis-result">
        {/* 조작 버튼 행은 인쇄본에서 숨긴다 (report-hide). 리포트 저장 버튼은
            ResultCard 상단 배너에도 있어 여기서 가려도 접근성이 떨어지지 않는다. */}
        <div className="report-hide mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold text-navy-700 md:text-2xl">준비사항 확인</h2>
          <div className="grid grid-cols-2 gap-2 md:flex md:items-center">
            <button onClick={handleBack} className="btn-secondary btn-sm">이전 질문</button>
            <ShareButtons />
            <button
              onClick={handleRestart}
              className="btn-secondary btn-sm"
            >
              다시 정리하기
            </button>
          </div>
        </div>
        {evidenceHelp && (
          <section className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-5">
            <h3 className="font-bold text-amber-900">자료가 부족할 때 먼저 확인할 내용</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {evidenceHelp.items.map(item => <li key={item}>{item}</li>)}
            </ul>
          </section>
        )}
        <ResultCard result={result} answers={visibleAnswers} domain={domain} domainName={domainName} />
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="diagnosis-step" ref={screenRef} tabIndex={history.length > 1 ? -1 : undefined}>
      <ProgressBar
        current={history.length}
        total={maximum}
        minimum={minimum}
        stage={currentQuestion.stage}
      />

      {domain !== 'divorce' && (
        <DiagnosisSafety domain={domain} victim={answers.perspective === '피해'}
          subtype={answers.fraud_type === '보이스피싱' ? 'voice-phishing' : undefined} />
      )}
      <div className="diagnosis-question rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <h2 className="mb-2 text-xl font-bold leading-tight text-gray-900 md:text-2xl">{currentQuestion.text}</h2>
        {currentQuestion.description && (
          <p className="mb-5 text-base text-gray-500">{currentQuestion.description}</p>
        )}
        {!currentQuestion.description && <div className="mb-5" />}

        {currentQuestion.type === 'multiselect' ? (
          <div className="space-y-2.5">
            <EvidenceChoices key={currentQuestion.id} options={currentQuestion.options}
              selected={multiSelectState} setSelected={setMultiSelectState} />
            <div className="diagnosis-actions">
              <button
                onClick={() => handleSelect(Object.keys(multiSelectState).filter(k => multiSelectState[k]).join(','))}
                className="btn-primary w-full"
              >
                다음
              </button>
              {docs && !Object.values(multiSelectState).some(Boolean) && (
                <button type="button" onClick={() => handleSelect('')} className="min-h-11 text-sm font-medium text-blue-800">
                  자료 선택은 나중에 할게요
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {currentQuestion.options.map((option) => (
              <button
                key={String(option.value)}
                onClick={() => handleSelect(String(option.value))}
                className="w-full rounded-xl border border-brand-line bg-white px-5 py-4 text-left text-base text-brand-text transition-colors hover:border-brand-accent hover:bg-brand-sky active:bg-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/50"
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        {history.length > 1 && (
          <button
            onClick={handleBack}
            className="mt-5 text-sm text-gray-400 hover:text-primary-600"
          >
            {'\u2190'} 이전 질문
          </button>
        )}
      </div>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3.5">
        <p className="text-xs leading-relaxed text-amber-800">
          이 상황 정리는 법적 효력을 갖는 유권해석이 아닙니다. 정확한 판단은 전문가 상담을 받으시기 바랍니다.
        </p>
      </div>
    </div>
  );
}
