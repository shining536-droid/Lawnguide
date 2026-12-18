'use client';

import type { ResultEntry, DocumentItem, KeyCheckpoint, TimelineStep, FirstAction } from '@/lib/domains';

interface ResultCardProps {
  result: ResultEntry;
  answers?: Record<string, string>;
  /** 도메인 id. 변호사 질문 목록(LAWYER_QUESTIONS) 조회에 사용. */
  domain?: string;
  /** 표시용 도메인명. 인쇄 머리글에 들어간다. */
  domainName?: string;
}

import {
  useEvidenceChecklist,
  EvidenceSplit,
  LawyerQuestions,
  ReportSaveBanner,
  SaveReportButton,
  ReportPrintTitle,
  FactTimeline,
  buildFacts,
} from './consult-report';
import ResultLawyerAds from './lawyer/ResultLawyerAds';

// Fallback values for template variables that may not exist in answers
const TEMPLATE_FALLBACKS: Record<string, string> = {
  duration: '최근',
  timeline: '최근',
  existing_docs: '정리된 자료가 많지 않은 상태',
  progress_stage: '확인이 필요한',
  counterparty_contact: '연락 상태 확인이 필요한',
  contact_status: '연락 상태 확인이 필요한',
  first_action_short: '기본 자료부터 정리해두는 것',
  perspective: '해당',
  situation_type: '해당',
  problem_type: '해당',
  residence_status: '확인이 필요한',
  deposit_status: '확인이 필요한',
  payment_status: '확인이 필요한',
  employment_status: '확인이 필요한',
  move_in_report: '확인이 필요한',
  fixed_date: '확인이 필요한',
  assault_type: '해당',
  report_status: '확인 전',
  medical_exam: '확인 전',
  crime_subtype: '해당',
  harassment_type: '해당',
  stalking_type: '해당',
  divorce_type: '해당',
  dispute_type: '해당',
  claim_type: '해당',
  debtor_type: '해당',
  fraud_type: '해당',
  issue_type: '해당',
  sale_stage: '해당',
  auction_stage: '해당',
  accident_type: '해당',
  benefit_type: '해당',
  separation_reason_ue: '해당',
  defamation_type: '해당',
  violence_type: '해당',
  support_status: '해당',
  inheritance_status: '해당',
};

// Template replacement: {field} -> answer value with fallback
function renderTemplate(template: string, answers: Record<string, string>, result?: ResultEntry): string {
  // Derive first_action_short from result if not in answers
  const vars: Record<string, string> = { ...answers };
  if (result?.first_action?.items?.[0] && !vars.first_action_short) {
    vars.first_action_short = result.first_action.items[0]
      .replace(/해보세요$/, '해보는 것')
      .replace(/하세요$/, '하는 것')
      .replace(/받아보세요$/, '받아보는 것')
      .replace(/보세요$/, '보는 것');
  }

  return template.replace(/\{(\w+)\}/g, (_, field) => {
    return vars[field] || TEMPLATE_FALLBACKS[field] || '';
  });
}

// [A] Safety Warning
function SafetyWarning({ message }: { message: string }) {
  return (
    <section className="rounded-xl border-2 border-red-300 bg-red-50 p-5 md:p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">!</span>
        <div>
          <h3 className="text-lg font-bold text-red-800">안전 안내</h3>
          <p className="mt-1 text-base leading-relaxed text-red-700">{message}</p>
        </div>
      </div>
    </section>
  );
}

// [B] First Action Box
function FirstActionBox({ firstAction, onScrollTo }: { firstAction: FirstAction; onScrollTo?: (target: string) => void }) {
  return (
    <section className="rounded-xl border-2 border-primary-300 bg-gradient-to-br from-primary-50 to-blue-50 p-6 md:p-8 shadow-sm">
      <h3 className="mb-3 text-xl font-bold text-navy-700 md:text-2xl">{firstAction.title}</h3>
      <ul className="space-y-2">
        {firstAction.items.map((item, i) => (
          <li key={i} className="flex gap-2 text-lg leading-relaxed text-gray-800">
            <span className="mt-1.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">{i + 1}</span>
            {item}
          </li>
        ))}
      </ul>
      {/* 스크롤 앵커 버튼 — 종이에서는 의미가 없어 인쇄에서 숨긴다(report-hide) */}
      {firstAction.buttons && firstAction.buttons.length > 0 && (
        <div className="report-hide mt-5 flex flex-wrap gap-2">
          {firstAction.buttons.map((btn, i) => (
            <button
              key={i}
              type="button"
              aria-controls={btn.target}
              onClick={() => onScrollTo?.(btn.target)}
              className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 transition-colors"
            >
              {btn.label} &darr;
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

// [C] Status Summary
function StatusSummary({ result, answers }: { result: ResultEntry; answers?: Record<string, string> }) {
  const summary = result.status_summary_template && answers
    ? renderTemplate(result.status_summary_template, answers, result)
    : result.status_summary;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
      <h3 className="mb-3 text-xl font-bold text-navy-700 md:text-2xl">현재 상황 요약</h3>
      <p className="text-base leading-relaxed text-gray-700 md:text-lg">{summary}</p>
      <p className="mt-3 text-sm font-medium text-primary-600">{result.risk_level}</p>
    </section>
  );
}

// [D] Key Checkpoints
function KeyCheckpoints({ checkpoints }: { checkpoints: KeyCheckpoint[] }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
      <h3 className="mb-4 text-xl font-bold text-navy-700 md:text-2xl">핵심 확인 포인트</h3>
      <div className="space-y-4">
        {checkpoints.map((cp, i) => (
          <div key={i} className="rounded-lg border border-gray-100 bg-gray-50 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-navy-700 text-xs font-bold text-white">{i + 1}</span>
              <div>
                <h4 className="text-lg font-semibold text-navy-700">{cp.title}</h4>
                <p className="mt-1 text-base leading-relaxed text-gray-600">{cp.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// [E] Today's Items
function TodayItems({ items }: { items: string[] }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
      <h3 className="mb-3 flex items-center gap-2 text-xl font-bold text-navy-700 md:text-2xl">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-red-100 text-sm text-red-700">!</span>
        오늘 확인할 사항
      </h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-lg leading-relaxed text-gray-800">
            <span className="mt-2 block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-400" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

// [F] This Week's Items
function ThisWeekItems({ items }: { items: string[] }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
      <h3 className="mb-3 flex items-center gap-2 text-xl font-bold text-navy-700 md:text-2xl">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-primary-100 text-sm text-primary-600">&rarr;</span>
        이번 주에 준비할 것
      </h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-lg leading-relaxed text-gray-800">
            <span className="mt-2 block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary-400" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

// [G] Timeline Visualization — horizontal on desktop, vertical on mobile
function Timeline({ steps }: { steps: TimelineStep[] }) {
  // Find index of first active step (for completed logic)
  const activeIndex = steps.findIndex((s) => s.active);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
      <h3 className="mb-5 text-xl font-bold text-navy-700 md:text-2xl">진행 절차 안내</h3>

      {/* Desktop: horizontal layout (md+) */}
      <div className="hidden md:flex items-start overflow-x-auto pb-2">
        {steps.map((step, i) => (
          <div key={i} className="flex items-start">
            <div className="flex flex-col items-center" style={{ minWidth: '120px' }}>
              <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                step.active
                  ? 'bg-primary-600 text-white ring-4 ring-primary-100'
                  : activeIndex >= 0 && i < activeIndex
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-500'
              }`}>
                {activeIndex >= 0 && i < activeIndex ? '\u2713' : i + 1}
              </div>
              <p className={`mt-2 text-center text-sm font-medium ${step.active ? 'text-primary-700' : 'text-gray-600'}`}>
                {step.label}
              </p>
              <p className="mt-0.5 text-center text-xs text-gray-400" style={{ maxWidth: '110px' }}>
                {step.desc}
              </p>
            </div>
            {i < steps.length - 1 && (
              <div className="mt-5 h-0.5 w-8 flex-shrink-0 bg-gray-200 md:w-12" />
            )}
          </div>
        ))}
      </div>

      {/* Mobile: vertical layout (<md) */}
      <div className="md:hidden flex flex-col">
        {steps.map((step, i) => {
          const isCompleted = activeIndex >= 0 && i < activeIndex;
          const isActive = step.active;
          return (
            <div key={i} className="flex items-start gap-4">
              {/* Left: circle + connector line */}
              <div className="flex flex-col items-center">
                <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  isActive
                    ? 'bg-primary-600 text-white ring-4 ring-primary-100'
                    : isCompleted
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                }`}>
                  {isCompleted ? '\u2713' : i + 1}
                </div>
                {i < steps.length - 1 && (
                  <div className="w-0.5 flex-1 min-h-[28px] bg-gray-200 my-1" />
                )}
              </div>
              {/* Right: label + description */}
              <div className={`pb-5 ${i === steps.length - 1 ? 'pb-0' : ''}`}>
                <p className={`text-base font-medium ${isActive ? 'text-primary-700 font-bold' : 'text-gray-600'}`}>
                  {step.label}
                </p>
                <p className="text-sm text-gray-400 mt-0.5">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// [H] Prep Memo (collapsible)
function PrepMemo({ answers }: { answers: Record<string, string> }) {
  if (!answers || Object.keys(answers).length === 0) return null;

  return (
    <section className="rounded-xl border border-primary-200 bg-primary-50 p-6 md:p-8 shadow-sm">
      <details open>
        <summary className="cursor-pointer text-xl font-bold text-navy-700 md:text-2xl">
          상담 전 준비 메모
        </summary>
        {/* 공용 FactTimeline 사용: 라벨이 없는 key(예: wage_issue_type)를 버려
            사용자에게 원시 field 명이 노출되지 않게 한다. /chat 결과카드와 동일 표시. */}
        <div className="mt-4">
          <FactTimeline facts={buildFacts(answers)} />
        </div>
        <textarea
          className="mt-4 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-base text-gray-700 placeholder:text-gray-400 resize-y focus:border-primary-400 focus:outline-none focus:ring-1 focus:ring-primary-400"
          placeholder="변호사에게 전달할 메모를 자유롭게 적어보세요"
          style={{ height: '100px' }}
        />
      </details>
    </section>
  );
}

// [I] Priority-split Checklist
function PriorityChecklist({
  priority = [],
  optional = [],
  fallback,
  deferred,
  checkedDocs,
  toggleDoc,
}: {
  priority?: DocumentItem[];
  optional?: DocumentItem[];
  fallback: DocumentItem[];
  deferred?: boolean;
  checkedDocs: boolean[];
  toggleDoc: (index: number) => void;
}) {
  const renderDocItem = (doc: DocumentItem, i: number) => {
    const isChecked = checkedDocs[i];
    return (
      <button
        type="button"
        key={i}
        aria-pressed={isChecked}
        className="block w-full cursor-pointer rounded-lg bg-gray-50 px-4 py-3.5 text-left"
        onClick={() => toggleDoc(i)}
      >
        <span className={`block text-base font-semibold ${isChecked ? 'text-gray-500' : 'text-gray-800'}`}>
          {doc.label}
        </span>
        {doc.note && (
          <span className="mt-1 block text-sm leading-relaxed text-gray-500">{doc.note}</span>
        )}
        <span className={`mt-1.5 flex items-center gap-1.5 text-sm font-medium ${isChecked ? 'text-green-600' : 'text-orange-600'}`}>
          <span
            className={`inline-flex items-center justify-center rounded border-2 ${isChecked ? 'border-green-500 bg-green-500 text-white' : 'border-gray-300 bg-white'}`}
            style={{ width: '22px', height: '22px', fontSize: '14px' }}
          >
            {isChecked ? '\u2713' : ''}
          </span>
          {isChecked ? '준비 완료' : deferred ? '보유 여부 미확인' : '준비 필요'}
        </span>
      </button>
    );
  };

  if (priority.length || optional.length) {
    return (
      <section id="checklist" tabIndex={-1} className="scroll-mt-24 rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
        <h3 className="mb-4 text-xl font-bold text-navy-700 md:text-2xl">상담 전 체크리스트</h3>
        {priority && priority.length > 0 && (
          <div className="mb-4">
            <h4 className="mb-2 flex items-center gap-2 text-base font-semibold text-red-700">
              <span className="flex h-5 w-5 items-center justify-center rounded bg-red-100 text-xs">!</span>
              먼저 확인할 자료
            </h4>
            <div className="space-y-2.5">{priority.map(renderDocItem)}</div>
          </div>
        )}
        {optional && optional.length > 0 && (
          <div>
            <h4 className="mb-2 flex items-center gap-2 text-base font-semibold text-gray-500">
              <span className="flex h-5 w-5 items-center justify-center rounded bg-gray-100 text-xs">+</span>
              있으면 좋은 것
            </h4>
            <div className="space-y-2.5">{optional.map((doc, i) => renderDocItem(doc, priority.length + i))}</div>
          </div>
        )}
      </section>
    );
  }

  if (!fallback.length) return null;
  return (
    <section id="checklist" tabIndex={-1} className="scroll-mt-24 rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
      <h3 className="mb-4 text-xl font-bold text-navy-700 md:text-2xl">상담 전 체크리스트</h3>
      <div className="space-y-2.5">{fallback.map(renderDocItem)}</div>
    </section>
  );
}

// [J] Free Help Institutions
function PublicConnections({ connections }: { connections: { name: string; phone?: string; url?: string; note?: string }[] }) {
  return (
    <section id="institutions" tabIndex={-1} className="scroll-mt-24 rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
      <h3 className="mb-4 text-xl font-bold text-navy-700 md:text-2xl">무료로 도움받을 수 있는 곳</h3>
      <div className="space-y-2">
        {connections.map((conn, i) => (
          <div key={i} className="rounded-lg bg-primary-50 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="break-keep text-lg font-semibold text-navy-700">{conn.name}</span>
              <div className="flex flex-wrap items-center gap-2">
                {conn.phone && (
                  <a href={`tel:${conn.phone}`} aria-label={`${conn.name} ${conn.phone} 전화하기`} className="rounded-lg bg-primary-600 px-4 py-1.5 text-base font-medium text-white hover:bg-primary-700">
                    {conn.phone}
                  </a>
                )}
                {conn.url?.startsWith('https://') && (
                  <a href={conn.url} target="_blank" rel="noopener noreferrer" aria-label={`${conn.name} 홈페이지 열기 (새 창)`}
                    className="rounded-lg border border-primary-600 bg-white px-3 py-1.5 text-base font-medium text-primary-700 hover:bg-primary-50">
                    <span className="report-hide">홈페이지 <span aria-hidden="true">↗</span></span>
                    <span className="hidden break-all print:inline">{new URL(conn.url).hostname}</span>
                  </a>
                )}
              </div>
            </div>
            {conn.note && <p className="mt-1 text-base text-gray-600">{conn.note}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

// [K] Professional Section
function ProfessionalSection() {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
      <h3 className="mb-4 text-xl font-bold text-navy-700 md:text-2xl">전문가 상담이 필요한 경우</h3>
      <p className="text-base leading-relaxed text-gray-700">
        위 무료 기관에 먼저 연락해보시고, 필요시 해당 분야 변호사 상담을 검토해보세요.
      </p>
    </section>
  );
}

// [L] Related Systems & Legal Basis
function LegalInfo({ result }: { result: ResultEntry }) {
  if ((!result.related_systems || result.related_systems.length === 0) && (!result.legal_basis || result.legal_basis.length === 0)) return null;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 md:p-8 shadow-sm">
      <h3 className="mb-4 text-xl font-bold text-navy-700 md:text-2xl">관련 제도 / 법적 근거</h3>
      {result.related_systems?.length > 0 && (
        <div className="mb-3 space-y-2">
          {result.related_systems.map((sys, i) => (
            <div key={i}>
              <h4 className="text-lg font-semibold text-navy-700">{sys.name}</h4>
              <p className="text-base leading-relaxed text-gray-700">{sys.description}</p>
            </div>
          ))}
        </div>
      )}
      {result.legal_basis?.length > 0 && (
        <ul className="space-y-1">
          {result.legal_basis.map((basis, i) => (
            <li key={i} className="text-base text-gray-600">{basis}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Caution Items
function CautionSection({ items }: { items: string[] }) {
  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50 p-6 md:p-8 shadow-sm">
      <h3 className="mb-3 flex items-center gap-2 text-xl font-bold text-amber-800 md:text-2xl">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-amber-100 text-sm text-amber-700">{'\u26A0'}</span>
        유의사항
      </h3>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-lg leading-relaxed text-amber-900">
            <span className="mt-2 block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-400" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

// [M] Disclaimer
function Disclaimer() {
  return (
    <div className="report-block report-disclaimer rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
      <p className="text-base text-amber-800">이 서비스는 법적 효력을 갖는 유권해석이 아닙니다.</p>
      <p className="mt-1 text-sm text-amber-700">
        이 리포트는 상담 전 정리를 돕는 정보 제공용이며 <strong>법률 자문을 대체하지 않습니다</strong>.
      </p>
      <p className="mt-1 text-sm text-amber-700">데이터 출처: 법제처 | lawnguide.co.kr</p>
    </div>
  );
}

export default function ResultCard({ result, answers, domain, domainName }: ResultCardProps) {
  const actions = result.actions;
  /* 상담 준비 리포트: 체크리스트를 '이미 준비된 / 추가로 준비하면 좋은' 으로 3분류.
     AI 호출 없이 result.checklist_* + answers 만 사용한다. */
  const deferred = answers?.existing_docs === '';
  const reportDocs = [
    ...(result.checklist_priority ?? []),
    ...(result.checklist_optional ?? []),
  ];
  const fallback = (result.documents ?? []).map((doc): DocumentItem =>
    typeof doc === 'string' ? { label: doc, status: 'need' } : doc,
  );
  const { checkedDocs, toggleDoc, evidenceBuckets } = useEvidenceChecklist(
    reportDocs.length ? reportDocs : fallback, answers?.existing_docs?.split(',') ?? [],
  );
  const isOk = result.type_id === 'TYPE_OK';

  // 같은 행동은 가장 먼저 나오는 곳에 남긴다. 기한이나 예외가 한 글자라도 다르면 보존한다.
  const shown = new Set<string>();
  const unique = (items: string[] = []) => items.filter(item => {
    const key = item.trim().replace(/\s+/g, ' ').replace(/\.$/, '');
    if (!key || shown.has(key)) return false;
    shown.add(key);
    return true;
  });
  const first = result.first_action;
  const firstItems = unique(first?.items);
  const today = unique(actions?.today);
  const thisWeek = unique(actions?.this_week);
  const buttons = [
    { target: 'checklist', label: '체크리스트 보기', available: reportDocs.length || fallback.length },
    { target: 'institutions', label: '무료 상담 기관', available: result.connections?.public?.length },
  ].filter(btn => btn.available).map(({ target, label }) =>
    first?.buttons?.find(btn => btn.target === target) ?? { target, label }
  );

  const scrollTo = (target: string) => {
    const el = document.getElementById(target);
    if (!el) return;
    el.focus({ preventScroll: true });
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  };

  // TYPE_OK: compact view
  if (isOk) {
    return (
      <div className="space-y-5 md:space-y-6">
        <section className="rounded-xl border border-green-200 bg-green-50 p-6 text-center shadow-sm md:p-8">
          <div className="mb-3 text-4xl">{'\u2705'}</div>
          <p className="text-xl font-semibold text-green-800 md:text-2xl">{result.status_summary}</p>
        </section>

        {actions?.checklist && actions.checklist.length > 0 && (
          <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
            <h3 className="mb-4 text-xl font-bold text-navy-700 md:text-2xl">마무리 확인사항</h3>
            <ul className="space-y-2">
              {actions.checklist.map((item, i) => (
                <li key={i} className="flex gap-2 text-lg leading-relaxed text-gray-800">
                  <span className="mt-2 block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-green-400" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        <Disclaimer />
      </div>
    );
  }

  return (
    <div className="space-y-5 md:space-y-6">
      <ReportPrintTitle domainName={domainName} />

      {/* [A] Safety Warning */}
      {result.safety_warning && <SafetyWarning message={result.safety_warning} />}

      {/* [B] First Action Box */}
      {first && <FirstActionBox firstAction={{ ...first, items: firstItems, buttons }} onScrollTo={scrollTo} />}

      {/* [C] Status Summary */}
      <StatusSummary result={result} answers={answers} />

      {/* 상담 준비 리포트 저장 (상단) — 하단까지 스크롤하지 않아도 보이게 */}
      <ReportSaveBanner />

      {/* [D] Key Checkpoints */}
      {result.key_checkpoints && result.key_checkpoints.length > 0 && (
        <KeyCheckpoints checkpoints={result.key_checkpoints} />
      )}

      {/* [E] Today's Items */}
      {today.length > 0 && <TodayItems items={today} />}

      {/* [F] This Week's Items */}
      {thisWeek.length > 0 && <ThisWeekItems items={thisWeek} />}

      {/* 이 분야 변호사 광고 — 핵심 안내(지금 할 일) 바로 다음, 상세 절차 앞 (2026-12-11) */}
      <section className="report-hide rounded-xl border border-gray-200 bg-white p-4 shadow-sm empty:hidden md:p-8">
        <ResultLawyerAds domainKey={domain} />
      </section>

      {/* [G] Timeline */}
      {result.timeline_steps && result.timeline_steps.length > 0 && <Timeline steps={result.timeline_steps} />}

      {/* [H] Prep Memo */}
      {answers && Object.keys(answers).length > 0 && <PrepMemo answers={answers} />}

      {/* 자료 준비 상태 — 이미 준비된 / 추가로 준비하면 좋은 자료 */}
      <EvidenceSplit deferred={deferred} buckets={evidenceBuckets} />

      {/* [I] Checklist */}
      <PriorityChecklist
        priority={result.checklist_priority}
        optional={result.checklist_optional}
        deferred={deferred}
        fallback={fallback}
        checkedDocs={checkedDocs}
        toggleDoc={toggleDoc}
      />

      {/* Caution Items */}
      {actions?.caution && actions.caution.length > 0 && <CautionSection items={actions.caution} />}

      {/* [J] Free Help Institutions */}
      {result.connections?.public?.length > 0 && (
        <PublicConnections connections={result.connections.public} />
      )}

      {/* [K] 전문가 상담 안내 */}
      {result.connections?.professional?.length > 0 && (
        <ProfessionalSection />
      )}

      {/* [L] Related Systems & Legal Basis */}
      <LegalInfo result={result} />

      {/* 변호사에게 물어볼 질문 */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <LawyerQuestions domainKey={['혐의', '사실과다름', '임대인'].includes(answers?.perspective ?? '') ? 'COMMON' : domain} />
      </section>

      {/* 리포트 저장 (하단) */}
      <SaveReportButton variant="subtle" />

      {/* [M] Disclaimer */}
      <Disclaimer />
    </div>
  );
}
