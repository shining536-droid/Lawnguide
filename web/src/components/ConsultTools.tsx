'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ConsultPlan } from '@/lib/consultation';
import type { EvidenceBuckets } from './consult-report';
import { keepSupportLinkPrivate, reportAction, requestReportPrint, type ReportSurface } from '@/lib/report-events';
import './consult-sheet.css';

interface SheetData {
  domainName: string;
  label: string;
  summary: string;
  actions: string[];
  plan: ConsultPlan;
  buckets: EvidenceBuckets;
  deferred?: boolean;
  questions: string[];
}

function Reference({ plan, onFollow }: { plan: ConsultPlan; onFollow?: () => void }) {
  const [href, title] = plan.guide;
  return (
    <a href={href} onClickCapture={event => {
      // 지원기관 주소가 자동 외부 클릭 이벤트에 복사되지 않게 한다.
      // 링크의 기본 이동과 새 탭 열기는 브라우저가 처리한다.
      if (!href.startsWith('/')) keepSupportLinkPrivate(event);
      onFollow?.();
    }} rel="noopener noreferrer" target="_blank" className="consult-reference">
      <span>{plan.indexOnly ? '분야별 가이드' : href.startsWith('/') ? '관련 가이드' : '공식 지원 안내'}</span>
      <strong>{title} <span aria-hidden="true">↗</span></strong>
      <span className="sr-only">새 탭에서 열기</span>
    </a>
  );
}

function groups({ buckets, deferred }: SheetData) {
  return [
    ['준비 완료', buckets.ready.join(' · ') || '체크한 자료 없음'],
    [deferred ? '보유 미확인' : '확인할 자료', buckets.todo.join(' · ') || (buckets.ready.length ? '모두 확인함' : '상담 시 확인')],
    ...(buckets.unsure.length ? [['별도 선택', buckets.unsure.join(' · ')]] : []),
  ];
}

// 미리보기, 인쇄와 복사에서 서로 다른 체크 상태가 섞이지 않도록 같은 데이터를 사용한다.
function Summary({ data, date, onFollow }: { data: SheetData; date: string; onFollow?: () => void }) {
  const { plan, label, domainName, summary, actions, questions } = data;
  return (
    <article className="consult-page" lang="ko">
      <div className="consult-mast"><b>로앤가이드</b><span>{date} 기준</span></div>
      <h2>상담 준비 리포트</h2>
      <div className="consult-caption">{domainName} · {label}</div>
      <div className="consult-part">
        <h3>01　내 상황 요약</h3>
        <p>{summary}</p>
      </div>
      <div className="consult-part consult-next">
        <h3>02　먼저 할 일</h3>
        <ol>{actions.slice(0, 2).map((v, i) => <li key={i}>{v}</li>)}</ol>
      </div>
      <div className="consult-part">
        <h3>03　상담 준비 자료</h3>
        <dl>{groups(data).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        {(plan.safety || plan.restricted) && <p className="consult-note">{plan.tip}</p>}
      </div>
      <div className="consult-part">
        <h3>04　변호사에게 물어볼 질문</h3>
        <ol>{questions.map((q, i) => <li key={i}>{q}</li>)}</ol>
      </div>
      <Reference plan={plan} onFollow={onFollow} />
      <div className="consult-part consult-memo">
        <h3>05　상담 메모</h3>
        <div>상담 일시와 상담처</div>
        <div>확인한 기한</div>
        <div>다음에 할 일</div>
      </div>
      <div className="consult-fine">lawnguide.co.kr　·　입력한 답변을 바탕으로 정리한 상담용 요약입니다. 법률 자문을 대체하지 않습니다.</div>
    </article>
  );
}

function summaryText(data: SheetData) {
  const [href, title] = data.plan.guide;
  return [
    '로앤가이드 상담 준비 리포트', data.domainName + ' · ' + data.label, data.summary,
    '', '먼저 할 일', ...data.actions.slice(0, 2),
    '', '상담 준비 자료', ...groups(data).map(row => row.join(' — ')),
    ...(data.plan.restricted || data.plan.safety ? [data.plan.tip] : []),
    '', '변호사에게 물어볼 질문', ...data.questions.map((v, i) => (i + 1) + '. ' + v),
    '', title, new URL(href, window.location.origin).href, '상담용 요약이며 법률 자문을 대체하지 않습니다.',
  ].join('\n');
}

export function CopyConsultText({ text, label, onCopied }: { text: () => string; label: string; onCopied: () => void }) {
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setMessage('복사했어요.');
      setManual(false);
      onCopied();
    } catch {
      setManual(true);
      setMessage('아래 내용을 길게 누르거나 선택해서 복사해 주세요.');
    }
  };
  return (
    <div className="consult-copy">
      <button type="button" className="consult-btn" onClick={copy}>{label}</button>
      <div role="status" className="text-xs text-gray-700">{message}</div>
      {manual && <textarea aria-label={label + '용 텍스트'} className="mt-2 w-full rounded-lg border p-2 text-base"
        readOnly value={text()} onFocus={e => e.currentTarget.select()} rows={5} />}
    </div>
  );
}

export function ConsultTools({ surface, ...data }: SheetData & { surface: ReportSurface }) {
  const [date, setDate] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setDate(new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long' }).format(new Date()));
  }, []);
  const print = (location: 'result' | 'preview' | 'fallback') => {
    if (dialog.current?.open) dialog.current.close();
    requestReportPrint(surface, location);
  };
  const open = () => {
    if (!dialog.current?.showModal) {
      print('fallback');
      return;
    }
    if (dialog.current.open) return;
    dialog.current.showModal();
    reportAction(surface, { name: 'diagnosis_report_preview', location: 'result' });
    if (view.current) view.current.scrollTop = 0;
  };
  const jump = () => {
    const target = document.getElementById('consult-materials');
    target?.scrollIntoView({ block: 'start' });
    target?.focus({ preventScroll: true });
  };
  const ready = data.buckets.ready.length;
  const pending = data.buckets.todo;
  return (
    <div className="consult-tools report-hide">
      <Reference plan={data.plan} onFollow={() => reportAction(surface, { name: 'diagnosis_guide_click', location: 'result' })} />
      <div className="consult-save">
        <div className="flex flex-wrap items-center justify-between gap-x-2">
          <strong className="text-base text-navy-800">상담 준비 리포트</strong>
          <button type="button" onClick={jump} className="min-h-11 text-sm font-semibold text-primary-700 underline underline-offset-4">자료·질문 확인</button>
        </div>
        <p className="text-sm text-gray-700">
          {data.deferred && !ready ? '보유 자료 미확인' : '자료 ' + ready + '개 체크'} · 상담 질문 {data.questions.length}개
        </p>
        {pending.length > 0 && <p className="mt-1 text-sm text-gray-700">먼저 확인할 자료　<strong>{pending[0]}</strong></p>}
        <div className="consult-actions">
          <button type="button" ref={trigger} aria-haspopup="dialog" onClick={open} className="consult-btn">요약 미리보기</button>
          <button type="button" onClick={() => print('result')} className="consult-btn main">PDF 저장·인쇄</button>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">인쇄 메뉴에서 PDF 저장 또는 공유를 선택하세요. 저장 메뉴가 없으면 미리보기에서 내용을 복사할 수 있어요.</p>
      </div>
      {date && createPortal(
        <>
          <div className="consult-print" aria-hidden="true"><Summary data={data} date={date} /></div>
          <dialog ref={dialog} className="consult-dialog report-hide" aria-label="상담 준비 리포트 미리보기"
            onClose={() => trigger.current?.focus({ preventScroll: true })}>
            <div className="consult-dialog-bar">
              <b>저장할 내용 미리보기</b>
              <button type="button" onClick={() => dialog.current?.close()} className="consult-btn">닫기</button>
            </div>
            <div ref={view} className="consult-scroll" tabIndex={0}>
              <Summary data={data} date={date}
                onFollow={() => reportAction(surface, { name: 'diagnosis_guide_click', location: 'preview' })} />
            </div>
            <div className="consult-dialog-foot">
              <p>개인적인 내용이 포함돼요. 저장하거나 복사하기 전에 기기와 공유 대상을 확인하세요.</p>
              <div className="consult-actions">
                <CopyConsultText label="요약 복사" text={() => summaryText(data)}
                  onCopied={() => reportAction(surface, { name: 'diagnosis_report_copy', location: 'preview' })} />
                <button type="button" onClick={() => print('preview')} className="consult-btn main">PDF 저장·인쇄</button>
              </div>
            </div>
          </dialog>
        </>, document.body)}
    </div>
  );
}
