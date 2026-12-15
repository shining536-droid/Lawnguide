import { type ComponentProps, StrictMode } from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ChatBot from '@/components/ChatBot';
import DiagnosisFlow from '@/components/DiagnosisFlow';
import { DOMAINS, getBranches, getQuestions, getResults, resolveResult } from '@/lib/domains';
import { labelsFor, prepareSummary, resolveFactChecks, resolveStepResult, UNDECIDED } from '@/lib/diagnosis-routing';

vi.mock('@/components/lawyer/ResultLawyerAds', () => ({ default: () => null }));

type ChatData = ComponentProps<typeof ChatBot>['subtypesData'];
const configs: ChatData = {};
for (const file of ['subtypes.json', 'subtypes-2.json']) {
  const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), '..', 'domains', 'chat-config', file), 'utf8'));
  delete data._meta;
  Object.assign(configs, data);
}

const inputs = (domain: string) => ({
  questions: getQuestions(domain).questions,
  branches: getBranches(domain),
  results: getResults(domain),
});

describe('실제 설정의 참조 무결성', () => {
  it.each(DOMAINS.map(d => d.id))('%s 단계형의 문항 수, 분기, 결과를 연결한다', domain => {
    const { questions, branches, results } = inputs(domain);
    const ids = new Set(questions.map(q => q.id));
    expect(ids.size).toBe(questions.length);
    expect(questions.length).toBe(getQuestions(domain).totalQuestions);
    for (const q of questions) {
      const next = [...Object.values(q.next), ...Object.values(q.next_perspective ?? {})];
      for (const n of next) {
        expect(ids.has(n) || ['RESULT', '_PERSPECTIVE', 'REDIRECT_SANGGA'].includes(n)).toBe(true);
      }
    }
    expect([...branches.resolution_order].sort()).toEqual(results.results.map(r => r.type_id).sort());
  });

  it.each(Object.keys(configs))('%s 대화형은 각 선택 ID에 일치하는 문항과 결과만 사용한다', key => {
    const data = configs[key];
    expect([...data.perspectives].sort()).toEqual(Object.keys(data.subtypes).sort());
    for (const p of data.perspectives) {
      expect(data.perspectiveLabels?.[p]).toBeTruthy();
      const subtypes = data.subtypes[p];
      const ids = subtypes.map(x => x.id ?? x.value ?? x.label);
      expect(new Set(ids).size).toBe(subtypes.length);
      for (const id of ids) {
        const checks = resolveFactChecks(data, p, id);
        expect(checks).toBe(data.factChecks[p + ':' + id] ?? data.factChecks[p]);
        expect(checks.length).toBeGreaterThan(0);
        expect(new Set(checks.map(c => c.id)).size).toBe(checks.length);
        expect(data.resultTemplates[p][id]).toBeDefined();
        expect(prepareSummary(key, p, id, checks, {}).incomplete).toBe(true);
      }
    }
  });

  it('같은 문항 ID는 실제 질문의 문구를 사용하며 설정이 빠져도 피해자 문항을 빌리지 않는다', () => {
    const checks = resolveFactChecks(configs.fraud, 'unmapped', 'online-trade');
    expect(checks).toEqual(resolveFactChecks(configs.fraud, UNDECIDED, UNDECIDED));
    expect(labelsFor(checks)).not.toHaveProperty('amount');
    expect(labelsFor([{ id: 'amount', question: '다른 질문?', options: [] }])).toEqual({ amount: '다른 질문' });
  });
});

const track = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  track.mockClear();
  vi.stubGlobal('gtag', track);
  vi.stubGlobal('requestAnimationFrame', () => 0);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function runTimers() { act(() => { vi.runAllTimers(); }); }
function start(domain: string) {
  render(<StrictMode><ChatBot initialDomain={domain} subtypesData={configs}
    allDomainData={{ [domain]: inputs(domain) }} /></StrictMode>);
  runTimers();
}
function choose(label: string) {
  fireEvent.click(screen.getByRole('button', { name: label }));
  runTimers();
}
function finish() {
  fireEvent.click(screen.getByRole('checkbox', { name: '없음' }));
  choose('다음');
  expect(track.mock.calls.filter(args => args[1] === 'chat_complete')).toHaveLength(1);
  const node = document.querySelector<HTMLElement>('.chat-report')!;
  expect(node).toBeTruthy();
  return node.textContent!;
}

describe('대화형 실제 화면', () => {
  it.each([
    ['school-violence','혐의를 받고 있습니다 (학부모)','물리적 폭력 혐의','물리적 폭력'],
    ['school-violence','피해를 입었습니다 (학부모)','물리적 폭력','물리적 폭력 혐의'],
    ['divorce','사실과 다른 주장을 받고 있습니다','외도 허위 주장','배우자 외도'],
    ['divorce','이혼을 요구받고 있습니다','배우자 외도 주장 대응','외도 허위 주장'],
  ])('%s / %s', (domain, label, correct, opposite) => {
    start(domain);
    choose(label);
    expect(screen.getByRole('button', { name: correct })).toBeTruthy();
    expect(screen.queryByRole('button', { name: opposite })).toBeNull();
  });

  it.each([true, false])('미정 응답 시 첫 분류를 적용하지 않는다 (입장 미정 %s)', unknownRole => {
    start('fraud');
    if (!unknownRole) choose('피해를 입었습니다');
    choose('잘 모르겠어요');
    expect(screen.getByText('문제가 생긴 시점을 알고 계신가요?')).toBeTruthy();
    choose('잘 모르겠어요');
    choose('잘 모르겠어요');
    const report = finish();
    expect(report).toContain('세부 유형 미정');
    expect(report).not.toMatch(/중고거래|전자상거래법|경찰·기관 신고/);
    if (unknownRole) expect(report).not.toContain('피해를 입었습니다');
  });

  it('개인파산의 준비 화면에는 형사 신고 타임라인이 없다', () => {
    start('bankruptcy');
    ['채무자입니다','파산 신청 준비','소득 없음','거의 없음','생활비/의료비','예'].forEach(choose);
    const report = finish();
    expect(report).toContain('파산 신청 준비');
    expect(report).not.toMatch(/경찰·기관 신고|경찰·검찰 조사|정상 거래 입증/);
  });

  it.each([
    ['100만원 미만','계좌이체','연락 가능','아직 안 함','오늘~1주일 이내','이체확인증','접수번호'],
    ['1000만원 이상','기타','차단당함','신고 완료','1년 이상','접수번호','이체확인증'],
  ])('사기 답변을 요약과 준비 목록에 반영한다 (%s)', (amount, payment, contact, report, when, show, hide) => {
    start('fraud');
    ['피해를 입었습니다', '중고거래/온라인거래 사기', amount, payment, contact, report, when].forEach(choose);
    const output = finish();
    const summary = document.querySelector('.chat-report p.report-block')!.textContent;
    for (const value of [amount, payment, contact, report, when]) expect(summary).toContain(value);
    expect(output).toContain(show);
    expect(output).not.toContain(hide);
    expect(JSON.stringify(track.mock.calls)).not.toContain(amount);
  });

  it('선택 직후 다시 시작해도 이전 상담 질문이 섞이지 않는다', () => {
    start('fraud');
    fireEvent.click(screen.getByRole('button', { name: '피해를 입었습니다' }));
    choose('처음부터 다시 시작');
    expect(screen.getByRole('button', { name: /사기\/재산범죄/ })).toBeTruthy();
    expect(screen.queryByText('구체적으로 어떤 상황인가요?')).toBeNull();
  });
});

describe('단계형 실제 화면', () => {
  it.each([
    ['neighbor-dispute', {"problem_type": "층간소음", "dispute_type": "반려동물", "severity": "경미", "property_damage": "없음", "physical_harm": "없음", "mediation_interest": "관심있음"}],
    ['industrial-accident', {"problem_type": "산재신청", "accident_type": "과로·스트레스", "injury_severity": "경상", "employer_report": "사업주가신고함", "time_since_accident": "1주이내", "employer_pressure": "없음"}],
    ['industrial-accident1', {"problem_type": "산재신청", "accident_type": "과로·스트레스", "injury_severity": "경상", "employer_report": "사업주가신고함", "time_since_accident": "1주이내", "employer_pressure": "없음"}],
    ['industrial-accident2', {"problem_type": "급여신청", "benefit_type": "요양급여", "claim_status": "미신청", "disability_grade": "8~10급", "objection_interest": "아니요", "return_to_work": "복귀예정"}],
    ['unemployment', {"problem_type": "수급자격확인", "separation_reason_ue": "기타", "employment_period": "180일~1년", "application_timing": "퇴직후1개월이내", "age_group": "30세미만", "special_case": "해당없음"}],
  ] as [string, Record<string, string>][])('%s 조건이 맞지 않을 때 마지막 결과나 초록색 확인 표시를 내지 않는다', (domain, answers) => {
    const props = inputs(domain);
    expect(resolveResult(props.branches, answers)).toBeNull();
    expect(resolveStepResult(props.branches, props.results, answers).type_id).toBe('UNRESOLVED');
    render(<DiagnosisFlow {...props} domain={domain} domainName={domain} />);
    for (const q of props.questions) {
      const option = q.options.find(o => o.value === answers[q.field]) ?? q.options[0];
      choose(q.type === 'multiselect' ? '다음' : option.label);
    }
    expect(screen.getByText('추가 확인 필요')).toBeTruthy();
    expect(screen.queryByText('마무리 확인사항')).toBeNull();
  });

  it('해당 결과 파일이 비어도 다른 유형을 선택하지 않는다', () => {
    const { branches, results } = inputs('small-claims');
    const partial = { ...results, results: results.results.filter(r => r.type_id !== 'TYPE_PT_LOAN') };
    expect(resolveStepResult(branches, partial, { problem_type: '대여금' }).type_id).toBe('UNRESOLVED');
  });


  it.each(['이혼을 원합니다','이혼을 요구받고 있습니다','사실과 다른 주장을 받고 있습니다 (허위 가정폭력 등)'])('이혼 %s 선택 후 안전 지원을 바로 연다', label => {
    render(<DiagnosisFlow {...inputs('divorce')} domain="divorce" domainName="이혼" />);
    choose(label);
    choose('네, 안전을 위한 안내가 필요합니다');
    const help = within(screen.getByRole('alert'));
    expect(help.getByRole('link', {name: '112 긴급 신고'}).getAttribute('href')).toBe('tel:112');
    expect(help.getByRole('link', {name: '1366 상담 전화'}).getAttribute('href')).toBe('tel:1366');
    expect(track.mock.calls.filter(args => args[1] === 'situation_complete')).toHaveLength(1);
    expect(JSON.stringify(track.mock.calls)).not.toMatch(/VIOLENCE|가정폭력|domestic_violence|risk_level|result_type_id/);
    choose('처음부터 다시 정리하기');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it.each(['아니요','잘 모르겠어요','답변하지 않고 계속할게요'])('이혼 안전 확인 %s → 기존 질문 및 결과', label => {
    const props = inputs('divorce');
    render(<DiagnosisFlow {...props} domain="divorce" domainName="이혼" />);
    choose('이혼을 요구받고 있습니다');
    choose(label);
    expect(screen.getByText('지금 어디까지 진행된 상황인가요?')).toBeTruthy();
    for (const q of props.questions.filter(q => /^Q00[2-9]$|^Q_R/.test(q.id))) {
      choose(q.type === 'multiselect' ? '다음' : q.options[0].label);
    }
    expect(screen.getByText('준비사항 확인')).toBeTruthy();
    expect(resolveResult(props.branches, { perspective: 'respondent', domestic_violence: '모름' })).toBe('TYPE_RESPONDENT');
    expect(track.mock.calls.find(args => args[1] === 'situation_complete')?.[2]).toEqual({
      guide_domain: 'divorce', entry_surface: 'diagnosis_route', page_path: window.location.pathname,
    });
  });

  it.each(['부족','충분'])('소액사건의 보조 안내는 응답에 따라 표시한다 (%s)', level => {
    const props = inputs('small-claims');
    render(<DiagnosisFlow {...props} domain="small-claims" domainName="소액사건재판" />);
    for (const q of props.questions) {
      const option = q.field === 'evidence_level' ? q.options.find(o => o.value === level)! : q.options[0];
      choose(q.type === 'multiselect' ? '다음' : option.label);
    }
    expect(!!screen.queryByText('자료가 부족할 때 먼저 확인할 내용')).toBe(level === '부족');
    expect(track.mock.calls.find(args => args[1] === 'situation_complete')?.[2].result_type_id).toBe('TYPE_PT_LOAN');
  });
});
