import { chatGuidance, stepGuidance, safetyNotice, procedureIds, needsDivorceSafety } from './diagnosis-guidance';
import type { BranchesFile, Question, ResultEntry, ResultsFile } from './domains-client';

/** 지금 고른 응답과 앞선 답변이 함께 맞을 때만 조건부 이동을 우선한다. */
export function nextStepId(q: Question, value: string, answers: Record<string, string>) {
  const rule = q.next_if?.find(r => r.on === value && r.values.includes(answers[r.field]));
  if (rule) return rule.target;
  const next = q.type === 'multiselect' ? q.next._next ?? Object.values(q.next)[0] : q.next[value];
  return next === '_PERSPECTIVE' ? q.next_perspective?.[answers.perspective] : next;
}

/** 결과 순서와 조건을 명시적으로 따른다. 일치하지 않으면 임의의 유형을 선택하지 않는다. */
export function resolveResult(branches: BranchesFile, answers: Record<string, string | boolean>): string | null {
  for (const id of branches.resolution_order) {
    const branch = branches.types.find(t => t.id === id);
    if (!branch) continue;
    const alternatives = [branch.conditions, ...(branch.alternative_conditions ?? [])];
    if (alternatives.some(conditions => Object.entries(conditions).every(([field, expected]) => {
      const value = answers[field];
      if (value === undefined) return false;
      return Array.isArray(expected) ? expected.includes(String(value)) : String(expected) === String(value);
    }))) return id;
  }
  return null;
}

export function resolveStepResult(
  branches: BranchesFile, results: ResultsFile, answers: Record<string, string>,
): ResultEntry {
  const id = resolveResult(branches, answers);
  const matched = id && results.results.find(result => result.type_id === id);
  if (matched) {
    const items = stepGuidance(branches.domain, answers);
    if (!items.length) return matched;
    return {
      ...matched,
      first_action: {
        title: '먼저 확인할 내용', ...matched.first_action,
        // 복합 상황에서 답변별 주의사항과 해당 유형의 첫 행동을 모두 유지한다.
        items: Array.from(new Set([...items, ...(matched.first_action?.items ?? [])])).slice(0, Math.max(4, items.length + 1)),
      },
    };
  }
  return {
    type_id: 'UNRESOLVED', type_name: '추가 확인 필요',
    status_summary: '현재 답변으로는 세부 유형을 정하기 어려워요. 아래 답변을 확인하고 상황에 맞는 절차를 상담해 보세요.',
    risk_level: '추가 확인 필요',
    first_action: {
      title: '상담 전에 정리할 내용',
      items: ['문제가 생긴 시점과 이후 달라진 내용을 적어 두세요.', '받은 문서가 있다면 문서에 적힌 날짜와 안내를 확인하세요.'],
    },
    actions: {}, documents: [], related_systems: [], legal_basis: [],
    connections: { public: [], professional: [] },
    disclaimer: '상담을 위한 정리 자료입니다. 개별 사안은 전문가에게 확인하세요.',
  };
}

/** 분류를 보류한 상태는 사용자가 직접 선택한 '기타'와 구별한다. */
export const UNDECIDED = '_dont_know';

export interface FactCheck {
  id: string;
  question: string;
  why?: string;
  options: string[];
}

const neutralChecks: FactCheck[] = [
  { id: 'neutral-time', question: '문제가 생긴 시점을 알고 계신가요?', options: ['정확히 알아요', '대략 알아요', '잘 모르겠어요'] },
  { id: 'neutral-need', question: '어떤 도움이 가장 필요하신가요?', options: ['상황 정리', '자료 정리', '상담 질문 준비', '잘 모르겠어요'] },
];

export const neutralDocs = ['사건 일지', '주고받은 메시지', '관련 문서'];

export function resolveFactChecks(
  data: { factChecks: Record<string, FactCheck[]> }, role: string, subtype: string | null,
): FactCheck[] {
  if (role === UNDECIDED || !subtype || subtype === UNDECIDED) return neutralChecks;
  const checks = data.factChecks[role + ':' + subtype] ?? data.factChecks[role];
  return checks?.length ? checks : neutralChecks;
}

export function labelsFor(checks: FactCheck[]): Record<string, string> {
  return Object.fromEntries(checks.map(c => [c.id, c.question.replace(/[?？]$/, '')]));
}

export function isKnown(value?: string): value is string {
  return !!value && !['모름', '모르겠음', '잘 모르겠어요', '선택 안 함', '해당없음'].includes(value.trim());
}

/** 답한 사실만 요약한다. 답변만으로 법적 결론이나 위험도를 추정하지 않는다. */
export function prepareSummary(
  domain: string, role: string, subtype: string, checks: FactCheck[], facts: Record<string, string>,
) {
  const known = checks.filter(c => isKnown(facts[c.id]));
  const uncertain = role === UNDECIDED || subtype === UNDECIDED || checks === neutralChecks;
  const incomplete = uncertain || !known.length;
  const items: string[] = [];
  const summary: string[] = [];
  if (uncertain) {
    summary.push('세부 유형을 정하지 않고 상담 준비에 필요한 내용만 정리했어요.');
    if (facts['neutral-need'] === '상담 질문 준비') items.push('상담에서 가장 먼저 묻고 싶은 질문을 한 줄로 적어 두세요.');
    if (facts['neutral-need'] === '자료 정리') items.push('갖고 있는 문서를 날짜순으로 모으고, 빠진 자료를 표시해 두세요.');
    if (isKnown(facts['neutral-time'])) items.push('기억하는 시점과 그때 있었던 일을 순서대로 적어 두세요.');
  } else if (!known.length) {
    summary.push('선택하신 유형 외에 확인된 내용이 없어요. 추가 사실을 확인한 뒤 다시 정리할 수 있어요.');
  } else if (domain === 'fraud' && role === 'victim') {
    const fields = [['amount', '피해 금액'], ['transaction-method', '거래 방식'], ['contact-status', '연락 상태'],
      ['police-report', '신고 상태'], ['time-elapsed', '발생 시점']];
    const details = fields.filter(([id]) => isKnown(facts[id])).map(([id, name]) => name + ' ' + facts[id]);
    if (details.length) summary.push(details.join(' · '));
    const report = facts['police-report'];
    if (report === '신고 완료' || report === '사이버수사대 접수') {
      items.push('접수 일자와 접수번호, 담당 기관에서 받은 안내를 정리해 두세요.');
    } else if (report === '아직 안 함' && subtype !== 'voice-phishing') {
      items.push('거래 날짜와 약속 내용, 실제로 받은 것을 순서대로 정리해 두세요.');
    }
    if (['연락 두절', '차단당함'].includes(facts['contact-status'])) {
      items.push('마지막으로 연락한 시점과 남아 있는 대화 기록을 확인해 두세요.');
    }
    if (facts['transaction-method'] === '계좌이체') items.push('이체확인증에서 거래 일시와 금액을 확인해 두세요.');
    // 신고 여부가 불확실하면 접수나 미신고를 전제하지 않고 확인 가능한 거래 기록을 안내한다.
    if (!items.length && subtype !== 'voice-phishing') {
      switch (facts['transaction-method']) {
        case '현금거래': items.push('현금을 건넨 일시와 장소를 적고 영수증이나 당시 대화 기록을 찾아보세요.'); break;
        case '카드결제': items.push('카드 승인 내역에서 가맹점 이름과 결제 일시, 금액을 확인하세요.'); break;
        case '가상화폐': items.push('거래소 출금 내역과 전송 시각, 거래 ID를 보관하세요.'); break;
        default: items.push('상대방이 약속한 내용과 실제로 일어난 일을 날짜순으로 적고 대화 원본을 보관하세요.');
      }
    }
  }
  if (known.length && (!summary.length || uncertain)) {
    const pending = checks.filter(c => !isKnown(facts[c.id]));
    if (!uncertain) {
      const first = known[0];
      summary.push('“' + first.question + '”에 대한 답변은 “' + facts[first.id] + '”입니다.');
    }
    if (pending.length) {
      summary.push('아직 확인할 내용이 ' + pending.length + '개 있어요. 먼저 “' + pending[0].question + '”에 대한 답을 확인해 보세요.');
    } else if (!uncertain) {
      summary.push('아래에서 나머지 답변과 준비할 자료를 확인하세요.');
    }
  }
  if (incomplete && !items.length) items.push('기억나는 사실과 아직 확인하지 못한 내용을 나눠 적어 두세요.');
  const confirmed = Object.fromEntries(known.map(c => [c.id, facts[c.id]]));
  if (!incomplete) {
    items.unshift(...chatGuidance(domain, role, subtype, confirmed));
  } else {
    // 세부 사실이 미정이어도 이미 선택한 위험 상황의 도움말은 결과에서 유지한다.
    const notice = safetyNotice(domain, role === 'victim', subtype);
    if (notice) items.unshift(notice.text + (notice.support ? ' 긴급 신고 112 · 상담 1366' : ''));
  }
  const missingTitle = domain === 'child-support' && confirmed['agreement-type'] !== '법원 판결/조정';
  const procedureId = incomplete || missingTitle ? undefined : procedureIds[[domain, role, subtype].join(':')];
  const consultationTopic = domain === 'divorce' && needsDivorceSafety(subtype, confirmed)
    ? 'divorceSafety'
    : incomplete || ['offender', 'falsely_accused', 'landlord', 'employer'].includes(role) ? 'COMMON' : domain;
  return { summary: summary.join(' '), incomplete, items, procedureId, consultationTopic };
}
