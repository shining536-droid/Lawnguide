'use client';

/**
 * 상담 준비 리포트 — /chat(ChatResultCard) 와 /diagnosis(ResultCard) 공용 조각.
 *
 * 설계 원칙
 *  - **새 AI/LLM 호출 없음.** 이미 prop 으로 들어오는 answers + result 로만 결정론적으로 렌더한다.
 *  - **단정적 법률 판단 금지.** "핵심 법률 쟁점" 은 쟁점만 제시하고 귀속 판단을 하지 않는다.
 *    자료는 "이미 준비된 자료 / 추가로 준비하면 좋은 자료 / 아직 확인이 필요한 항목" 3단계로 나눠
 *    추론이 불확실한 항목을 단정하지 않는다.
 *  - **GA4 이벤트를 새로 발사하지 않는다.** 인쇄 계측은 부모가 넘기는 onPrint 에서만 처리한다
 *    (ChatResultCard 의 afterprint → diagnosis_save 흐름을 그대로 유지).
 *  - 런타임 fs 없음. 라벨 맵은 `@/data/answer-field-labels` 상수뿐.
 *  - 인쇄 대상 블록은 `report-block`, 인쇄에서 숨길 요소는 `report-hide` 클래스를 쓴다
 *    (globals.css 의 @media print 규칙과 짝).
 */

import { CopyConsultText } from './ConsultTools';
import { useState } from 'react';
import { factValue } from '@/lib/diagnosis-summary';
import { FIELD_LABELS } from '@/data/answer-field-labels';

/* ─── answers → 사실관계 목록 ────────────────────────────────── */

export interface Fact {
  key: string;
  label: string;
  value: string;
}

/** 값이 비었거나 "모름"류면 사실관계로 세우지 않는다. */
function isBlank(v: unknown): boolean {
  if (v === null || v === undefined) return true;
  const s = String(v).trim();
  return s === '' || s === '모름' || s === '모르겠음' || s === '잘 모르겠어요' || s === '선택 안 함' || s === '해당없음';
}

/**
 * answers 를 "라벨 — 값" 목록으로 변환.
 * - 라벨을 못 찾는 key(영문 field, factCheck id 등)는 **버린다.** 원시 key 노출 방지.
 * - 보유 자료(다중선택)은 " · " 로 이어 붙인다.
 */
export function buildFacts(
  answers: Record<string, string> | undefined,
  /**
   * 추가 라벨 맵. /chat 의 multi-step(subtype) 흐름은 answers 키가 factCheck id(`fc-...`)라
   * FIELD_LABELS 에 없다. ChatBot 이 subtypes 데이터에서 id→질문문 맵을 만들어 넘긴다
   * (이미 클라이언트에 있는 데이터라 번들이 늘지 않는다).
   */
  extraLabels?: Record<string, string>
): Fact[] {
  if (!answers) return [];
  const out: Fact[] = [];
  for (const [key, raw] of Object.entries(answers)) {
    const label = extraLabels?.[key] ?? FIELD_LABELS[key];
    if (!label || key === 'domestic_violence') continue;
    if (isBlank(raw)) continue;
    const value = factValue(key, raw);
    if (!value) continue;
    out.push({ key, label, value });
  }
  return out;
}

/* ─── 1. 사실관계 타임라인 ───────────────────────────────────── */

export function FactTimeline({ facts }: { facts: Fact[] }) {
  if (facts.length === 0) return null;
  return (
    <div className="report-block">
      <p className="mb-2 text-sm font-bold text-gray-900">🗂 내가 입력한 사실관계</p>
      <p className="mb-3 text-xs text-gray-500">
        상담 때 이 내용을 그대로 설명하면 시간을 아낄 수 있습니다.
      </p>
      <dl className="divide-y divide-gray-100 overflow-hidden rounded-lg border border-gray-200">
        {facts.map((f) => (
          <div key={f.key} className="flex gap-3 bg-white px-3 py-2 text-sm">
            <dt className="w-28 flex-shrink-0 text-gray-500">{f.label}</dt>
            <dd className="flex-1 font-medium text-gray-800">{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ─── 2. 핵심 법률 쟁점 ─────────────────────────────────────── */

export function LegalIssues({ basis }: { basis?: string[] }) {
  if (!basis || basis.length === 0) return null;
  return (
    <div className="report-block">
      <p className="mb-2 text-sm font-bold text-gray-900">⚖️ 핵심 법률 쟁점</p>
      <p className="mb-3 text-xs text-gray-500">
        상담에서 다뤄질 가능성이 큰 조항입니다. 적용 여부는 사실관계에 따라 달라집니다.
      </p>
      <ul className="space-y-1.5">
        {basis.map((b, i) => (
          <li key={i} className="flex gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
            <span className="text-gray-400">·</span>
            <span>{b}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─── 3. 자료 준비 상태 (준비됨 / 추가 준비 / 확인 필요) ─────── */

export interface EvidenceBuckets {
  ready: string[];
  todo: string[];
  unsure: string[];
}

const docKey = (label: string) => label.replace(/\s/g, '');

/** 자료 선택에서만 초기 상태를 읽고, 요약·체크리스트·인쇄에 같은 상태를 쓴다. */
export function useEvidenceChecklist(
  docs: { label: string; status?: string }[],
  selected: string[],
) {
  const [changes, setChanges] = useState<Record<number, boolean>>({});
  const evidence = selected.filter(item => !isBlank(item));
  const keys = new Set(evidence.map(docKey));
  const checkedDocs = docs.map((doc, i) => changes[i] ?? (doc.status === 'has' || keys.has(docKey(doc.label))));
  const toggleDoc = (index: number) => {
    setChanges(prev => ({ ...prev, [index]: !(prev[index] ?? checkedDocs[index]) }));
  };
  const evidenceBuckets: EvidenceBuckets = {
    ready: docs.filter((_, i) => checkedDocs[i]).map(doc => doc.label),
    todo: docs.filter((_, i) => !checkedDocs[i]).map(doc => doc.label),
    unsure: evidence.filter(item => !docs.some(doc => docKey(doc.label) === docKey(item))),
  };
  return { checkedDocs, toggleDoc, evidenceBuckets, edited: Object.keys(changes).length > 0 };
}

export function EvidenceSplit({ buckets, deferred }: { buckets: EvidenceBuckets; deferred?: boolean }) {
  const { ready, todo, unsure } = buckets;
  if (deferred) return (
    <div className="report-block rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-950">
      <p className="font-bold">자료 선택을 보류했어요</p>
      <p className="mt-1">{ready.length + todo.length > 0
        ? '아래에서 가지고 있는 자료를 체크해 주세요. 체크하지 않은 자료는 보유 여부가 미확인 상태예요.'
        : '상담 전에 가지고 있는 자료를 확인해 보세요.'}</p>
      {ready.length > 0 && <p className="mt-2 font-medium">확인한 자료 · {ready.join(', ')}</p>}
    </div>
  );
  if (ready.length + todo.length + unsure.length === 0) return null;
  return (
    <div className="report-block grid gap-3 sm:grid-cols-2">
      <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
        <p className="mb-2 text-sm font-bold text-emerald-800">✅ 이미 준비된 자료</p>
        {ready.length ? (
          <ul className="space-y-1 text-sm text-emerald-900">
            {ready.map((l, i) => (
              <li key={i}>· {l}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-emerald-700">아직 확인된 항목이 없습니다.</p>
        )}
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3">
        <p className="mb-2 text-sm font-bold text-amber-800">📌 추가로 준비하면 좋은 자료</p>
        {todo.length ? (
          <ul className="space-y-1 text-sm text-amber-900">
            {todo.map((l, i) => (
              <li key={i}>· {l}</li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-amber-700">현재 목록에서 빠진 자료는 없습니다.</p>
        )}
        {unsure.length > 0 && (
          <div className="mt-3 border-t border-amber-200 pt-2">
            <p className="mb-1 text-xs font-semibold text-amber-800">아직 확인이 필요한 항목</p>
            <ul className="space-y-0.5 text-xs text-amber-900">
              {unsure.map((l, i) => (
                <li key={i}>· {l} — 원본과 날짜가 남아 있는지 확인해두세요</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── 4. 변호사에게 물어볼 질문 ─────────────────────────────── */

export function LawyerQuestions({ questions }: { questions: string[] }) {
  return (
    <div className="report-block">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-gray-900">❓ 변호사에게 물어볼 질문</p>
        <CopyConsultText label="질문 복사" text={() => questions.map((q, i) => (i + 1) + '. ' + q).join('\n')} />
      </div>
      <ol className="space-y-1.5">
        {questions.map((q, i) => (
          <li key={i} className="flex gap-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
            <span className="font-semibold text-gray-400">{i + 1}.</span>
            <span>{q}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ─── 5. 리포트 저장 버튼 (상단·하단 공용) ──────────────────── */

/**
 * 브라우저 인쇄 기반. 서버사이드 PDF 생성을 하지 않는다.
 * onPrint 를 주면 그 핸들러를 쓴다(ChatResultCard 는 afterprint → diagnosis_save 계측에 필요).
 * 없으면 window.print() 만 호출하고 **어떤 이벤트도 발사하지 않는다.**
 */
export function SaveReportButton({
  onPrint,
  variant = 'primary',
}: {
  onPrint?: () => void;
  variant?: 'primary' | 'subtle';
}) {
  const handle = () => {
    if (onPrint) onPrint();
    else if (typeof window !== 'undefined') window.print();
  };
  const cls =
    variant === 'primary'
      ? 'w-full rounded-lg bg-navy-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800'
      : 'w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50';
  return (
    <button onClick={handle} className={`report-hide ${cls}`}>
      상담 준비 리포트 저장하기
    </button>
  );
}

export function ReportDisclaimer() {
  return (
    <div className="report-block rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5">
      <p className="text-xs leading-relaxed text-amber-900">
        이 리포트는 상담 전 상황 정리를 돕는 정보 제공용이며, <strong>법률 자문을 대체하지 않습니다</strong>.
        법적 효력을 갖는 유권해석이 아니고, 실제 판단은 사실관계와 증거에 따라 달라집니다.
        정확한 판단은 전문가 상담을 받으시기 바랍니다.
      </p>
    </div>
  );
}
