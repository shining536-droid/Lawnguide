import { type ComponentProps, StrictMode } from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PROCEDURE_DATA } from '@/data/procedure-data-generated';
import ChatBot from '@/components/ChatBot';
import DiagnosisFlow from '@/components/DiagnosisFlow';
import ResultCard from '@/components/ResultCard';
import { DOMAINS, getBranches, getQuestions, getResults, resolveResult } from '@/lib/domains';
import { loadChatProcedureData } from '@/lib/procedure-data';
import { procedureIds } from '@/lib/diagnosis-guidance';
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
      const next = [...Object.values(q.next), ...Object.values(q.next_perspective ?? {}), ...(q.next_if ?? []).map(r => r.target)];
      for (const rule of q.next_if ?? []) {
        const previous = questions.slice(0, questions.indexOf(q)).find(x => x.field === rule.field);
        expect(q.options.some(o => String(o.value) === rule.on)).toBe(true);
        for (const value of rule.values) expect(previous?.options.some(o => String(o.value) === value)).toBe(true);
      }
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

  it.each(Object.keys(configs))('%s 대화형 답변 조합에 따라 다음 행동이 달라진다', domain => {
    const config = configs[domain];
    for (const role of config.perspectives) {
      for (const sub of config.subtypes[role]) {
        const id = sub.id ?? sub.value ?? sub.label;
        const checks = resolveFactChecks(config, role, id);
        const plans = new Set<string>();
        const facts: Record<string, string> = {};
        const visit = (index: number) => {
          if (index === checks.length) {
            const plan = prepareSummary(domain, role, id, checks, facts);
            if (!plan.summary || !plan.items.length) throw new Error([domain, role, id, JSON.stringify(facts)].join(' '));
            if (!plan.incomplete) plans.add(JSON.stringify(plan.items));
            return;
          }
          const check = checks[index];
          for (const answer of Array.from(new Set([...check.options, '잘 모르겠어요']))) {
            facts[check.id] = answer === '잘 모르겠어요' ? '모름' : answer;
            visit(index + 1);
          }
        };
        visit(0);
        expect(plans.size, role + ' / ' + id).toBeGreaterThan(1);
      }
    }
  });
});

describe('진단 진행과 답변 수정', () => {
  const counts = (name: string) => track.mock.calls.filter(row => row[1] === name);
  const path = ['근로자 또는 유족입니다', '유족급여', '불승인', '일부만 있음'];

  it('보류한 자료는 미확인으로 남고 재선택해도 첫 응답과 결과는 한 번만 센다', () => {
    start('industrial-accident2');
    path.forEach(choose);
    choose('자료 선택은 나중에 할게요');
    const text = () => document.querySelector('.chat-report')?.textContent;
    expect(text()).toContain('자료 선택을 보류했어요');
    expect(text()).not.toContain('추가로 준비하면 좋은 자료');
    expect(screen.getByRole('button', { name: /유족급여 청구서/ }).textContent).toContain('미확인');
    choose('이전 질문');
    expect(text()).toBeUndefined();
    const opt = screen.getByRole('checkbox', { name: '유족급여 청구서' });
    fireEvent.click(opt);
    choose('무료 진단 결과 보기');
    expect(text()).not.toContain('자료 선택을 보류했어요');
    expect(screen.getByRole('button', { name: /유족급여 청구서/ }).getAttribute('aria-pressed')).toBe('true');
    for (const event of ['chat_first_answer', 'chat_complete', 'diagnosis_evidence_view', 'diagnosis_evidence_skip']) {
      expect(counts(event)).toHaveLength(1);
    }
    expect(counts('diagnosis_evidence_submit')).toHaveLength(0);
    for (const event of ['diagnosis_question_view', 'diagnosis_question_answer']) {
      expect(counts(event).map(row => row[2])).toEqual([1, 2, 3, 4].map(step_index => ({ entry_surface: 'chat_route', step_index })));
    }
    expect(JSON.stringify(track.mock.calls)).not.toMatch(/유족|불승인|일부만|청구서/);
  });

  it('결과에서 유형을 바꾸면 후속 질문과 이전 자료 선택이 사라진다', () => {
    start('industrial-accident2');
    path.forEach(choose);
    fireEvent.click(screen.getByRole('checkbox', { name: '유족급여 청구서' }));
    choose('무료 진단 결과 보기');
    choose('이전 질문');
    expect((screen.getByRole('checkbox', { name: '유족급여 청구서' }) as HTMLInputElement).checked).toBe(true);
    for (let i = 0; i < 3; i++) choose('이전 질문');
    choose('잘 모르겠어요');
    expect(screen.queryByText('불승인')).toBeNull();
    expect(screen.queryByText('일부만 있음')).toBeNull();
    expect(screen.queryByText('유족급여 청구서')).toBeNull();
    expect(document.querySelector('.chat-report')).toBeNull();
    expect(counts('chat_first_answer')).toHaveLength(1);
  });

  it('답변 직후 이전 질문을 눌러도 대기 중이던 문항이 끼어들지 않는다', () => {
    start('fraud');
    fireEvent.click(screen.getByRole('button', { name: '피해를 입었습니다' }));
    choose('이전 질문');
    expect(screen.getByRole('button', { name: '피해를 입었습니다' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '보이스피싱' })).toBeNull();
    choose('잘 모르겠어요');
    expect(counts('chat_first_answer')).toHaveLength(1);
    expect(counts('diagnosis_question_view')).toHaveLength(2);
  });

  it('단계형 이혼은 안전 질문부터 문항별 행동을 남기지 않는다', () => {
    render(<DiagnosisFlow {...inputs('divorce')} domain="divorce" domainName="이혼" />);
    choose('이혼을 원합니다');
    choose('답변하지 않고 계속할게요');
    expect(counts('diagnosis_question_view')).toHaveLength(1);
    expect(counts('diagnosis_question_answer')).toHaveLength(1);
    choose('← 이전 질문');
    choose('네, 안전을 위한 안내가 필요합니다');
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(counts('situation_start')).toHaveLength(1);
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
  render(<StrictMode><ChatBot initialDomain={domain} procedureData={PROCEDURE_DATA} subtypesData={configs}
    allDomainData={{ [domain]: inputs(domain) }} /></StrictMode>);
  runTimers();
}
function choose(label: string) {
  fireEvent.click(screen.getByRole('button', { name: label }));
  runTimers();
}
function finish() {
  fireEvent.click(screen.getByRole('checkbox', { name: '없음' }));
  choose('무료 진단 결과 보기');
  expect(track.mock.calls.filter(args => args[1] === 'chat_complete')).toHaveLength(1);
  const node = document.querySelector<HTMLElement>('.chat-report')!;
  expect(node).toBeTruthy();
  return node.textContent!;
}

it.each([
  ['돈을 보내거나 빌려줬는데', '소액사건재판', '사기/재산범죄'],
  ['맞거나 다쳤어요', '폭행', '학교폭력'],
  ['성적인 문제나', '스토킹', '디지털성범죄'],
  ['가족 / 이혼', '양육비', '이혼'],
  ['집 / 전세', '주택임대차', '전세사기 피해'],
  ['회사 / 해고', '임금', '산재·산업재해'],
  ['교통사고 / 음주운전', '교통사고', '음주운전'],
  ['그 외 법률', '개인회생', '개인파산'],
])('분야를 모르는 경우 "%s"에서 임의로 첫 분야를 시작하지 않는다', (group, first, second) => {
  const data = Object.fromEntries(DOMAINS.map(d => [d.id, inputs(d.id)]));
  render(<ChatBot allDomainData={data} subtypesData={configs} />);
  runTimers();
  for (const text of ['분야를 모르겠어요', group, '정확히는 모르겠어요']) {
    fireEvent.click(screen.getByRole('button', { name: new RegExp(text) }));
    runTimers();
  }
  expect(screen.getByText('어떤 분야에 해당하는 것 같으세요?')).toBeTruthy();
  for (const name of [first, second]) expect(screen.getByRole('button', { name: new RegExp(name + '$') })).toBeTruthy();
  expect(track.mock.calls.some(c => c[1] === 'chat_first_answer')).toBe(false);
});

it('대화 진입과 첫 답변을 구분하고 다음 선택과 리렌더는 시작 수에 더하지 않는다', () => {
  start('fraud');
  expect(track.mock.calls.filter(c => c[1] === 'chat_first_answer')).toHaveLength(0);
  choose('피해를 입었습니다');
  choose('중고거래/온라인거래 사기');
  expect(track.mock.calls.filter(c => c[1] === 'chat_first_answer')).toEqual([
    ['event', 'chat_first_answer', { guide_domain: 'fraud', entry_surface: 'chat_route' }],
  ]);
});

describe('상담 준비 자료의 보유 여부', () => {
  const prepared = () => screen.getByText(/이미 준비된 자료/).parentElement!.textContent!;

  it.each([
    ['industrial-accident1', { injury_severity: '사망' }, '사망진단서'],
    ['sangga', { problem_type: '권리금', premium_issue: '권리금문제있음' }, '권리금계약서'],
    ['inheritance', { problem_type: '상속절차', estate_type: '부동산' }, '등기부등본'],
  ] as const)('%s 사건 내용만으로 서류 보유를 추정하지 않는다', (domain, answers, doc) => {
    const result = resolveStepResult(getBranches(domain), getResults(domain), answers);
    render(<ResultCard domain={domain} result={result} answers={answers} />);
    const button = screen.getByRole('button', { name: new RegExp(doc) });
    expect(prepared()).toContain('아직 확인된 항목이 없습니다');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(button);
    expect(prepared()).toContain(doc);
    expect(button.textContent).toContain('준비 완료');
    fireEvent.click(button);
    expect(prepared()).not.toContain(doc);
  });

  it('직접 고른 자료만 띄어쓰기를 무시하고 대조한다', () => {
    const domain = 'inheritance';
    const answers = { problem_type: '상속절차', existing_docs: '가족관계 증명서,등기부등본' };
    const result = resolveStepResult(getBranches(domain), getResults(domain), answers);
    render(<ResultCard domain={domain} result={result} answers={answers} />);
    expect(prepared()).toContain('가족관계증명서');
    expect(prepared()).not.toContain('부동산 등기부등본');
    expect(screen.getByRole('button', { name: /가족관계증명서/ }).getAttribute('aria-pressed')).toBe('true');
  });

  it('대화형에서 자료 선택과 결과에서의 해제를 요약에도 반영한다', () => {
    start('industrial-accident2');
    ['근로자 또는 유족입니다', '유족급여', '불승인', '일부만 있음'].forEach(choose);
    fireEvent.click(screen.getByRole('checkbox', { name: '유족급여 청구서' }));
    choose('무료 진단 결과 보기');
    const button = screen.getByRole('button', { name: /유족급여 청구서/ });
    expect(prepared()).toContain('유족급여 청구서');
    fireEvent.click(button);
    expect(prepared()).not.toContain('유족급여 청구서');
    expect(button.textContent).toContain('필요');
  });
});

describe('대화형 실제 화면', () => {
  it.each([
    ['industrial-accident1', '사망사고 (유족)', '아니오', '비협조적/방해', '장례비 지출 자료', '사업주가 협조하지 않아도'],
    ['industrial-accident2', '유족급여', '불승인', '일부만 있음', '유족급여 청구서', '안 날부터 90일'],
  ])('%s 유족에게 본인의 치료나 장해등급을 묻지 않는다', (domain, sub, first, second, document, expected) => {
    start(domain);
    ['근로자 또는 유족입니다', sub, first, second].forEach(choose);
    expect(screen.getByRole('checkbox', { name: document })).toBeTruthy();
    expect(screen.queryByRole('checkbox', { name: /장해등급|요양급여|재요양/ })).toBeNull();
    const output = finish();
    expect(output).toContain(expected);
    expect(output).toContain('유족급여');
  });

  it('상속채무와 유류분 분쟁을 함께 고르면 네 번째 안내도 표시한다', () => {
    start('inheritance');
    ['상속인입니다', '유류분 청구', '6개월 이상', '예', '빚이 더 많음', '예'].forEach(choose);
    const report = finish();
    expect(report).toMatch(/3개월.*특별한정승인.*유류분.*10년.*생전 증여 자료/);
  });

  it('촬영물 유포와 신고가 겹치면 삭제 지원과 신고 후속 행동을 함께 보여준다', () => {
    start('sex-crime');
    ['피해를 입었습니다', '카메라등이용촬영', '촬영물 유포', '게시 주소와 시각 기록', '유포됨', '경찰 신고 완료'].forEach(choose);
    const report = finish();
    expect(report).toMatch(/복제.*1366에 삭제 지원.*접수번호/);
  });

  it('상가 임차인에게 월세를 반영한 환산보증금을 묻는다', () => {
    start('sangga');
    choose('임차인 (세입자)입니다');
    choose('권리금 회수');
    expect(screen.getByText('월세를 반영한 환산보증금이 지역별 기준 이하인가요?')).toBeTruthy();
  });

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
    expect(report).not.toMatch(/경찰·기관 신고|경찰·검찰 조사|정상 거래 입증|지급명령 신청 절차/);
  });

  it('현금거래 신고 여부가 미정이면 접수 여부를 가정하지 않는다', () => {
    start('fraud');
    ['피해를 입었습니다', '중고거래/온라인거래 사기', '100만원 미만', '현금거래', '연락 가능', '잘 모르겠어요', '오늘~1주일 이내'].forEach(choose);
    const report = finish();
    expect(report).toContain('현금을 건넨 일시와 장소');
    expect(report).not.toContain('접수 일자와 접수번호');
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
  it('유족급여 승인 뒤 장해등급과 직장 복귀 질문을 생략하고 이의 여부는 확인한다', () => {
    const domain = 'industrial-accident2';
    const props = inputs(domain);
    render(<DiagnosisFlow {...props} domain={domain} domainName="산재" />);
    for (const q of props.questions.slice(0, 5)) choose(q.type === 'multiselect' ? '다음' : q.options[0].label);
    choose('유족급여 (사망 시 유족 보상)');
    choose('승인되었습니다');
    expect(screen.getByRole('progressbar').getAttribute('aria-valuemax')).toBe('8');
    choose('아니요 또는 아직 결정 전입니다');
    const output = document.querySelector('.diagnosis-result')?.textContent;
    expect(output).toContain('유족급여');
    expect(output).not.toMatch(/장해 등급|직장 복귀 상황|직업재활/);
  });

  it.each([
    ['neighbor-dispute', {"problem_type": "층간소음", "dispute_type": "반려동물", "severity": "경미", "property_damage": "없음", "physical_harm": "없음", "mediation_interest": "관심있음"}],
    ['industrial-accident', {"problem_type": "산재신청", "accident_type": "과로·스트레스", "injury_severity": "경상", "employer_report": "사업주가신고함", "time_since_accident": "1주이내", "employer_pressure": "없음"}],
    ['industrial-accident1', {"problem_type": "산재신청", "accident_type": "과로·스트레스", "injury_severity": "경상", "employer_report": "사업주가신고함", "time_since_accident": "1주이내", "employer_pressure": "없음"}],
    ['industrial-accident2', {"problem_type": "급여신청", "benefit_type": "요양급여", "claim_status": "미신청", "disability_grade": "8~10급", "objection_interest": "아니요", "return_to_work": "복귀예정"}],
    ['unemployment', {"problem_type": "수급자격확인", "separation_reason_ue": "기타", "employment_period": "180일이상", "application_timing": "퇴직후1개월이내", "age_group": "30세미만", "special_case": "해당없음"}],
  ] as [string, Record<string, string>][])('%s 기존 미분류 경로는 구체적인 행동을 제시하고 초록색 확인 표시를 내지 않는다', (domain, answers) => {
    const props = inputs(domain);
    const result = resolveStepResult(props.branches, props.results, answers);
    expect(result.type_id).not.toMatch(/UNRESOLVED|TYPE_OK/);
    expect(result.first_action!.items.length).toBeGreaterThanOrEqual(2);
    render(<DiagnosisFlow {...props} domain={domain} domainName={domain} />);
    for (const q of props.questions) {
      const option = q.options.find(o => o.value === answers[q.field]) ?? q.options[0];
      choose(q.type === 'multiselect' ? '다음' : option.label);
      if (q.next[String(option.value)] === 'RESULT') break;
    }
    expect(document.querySelector('.diagnosis-result')?.textContent).toContain(result.first_action!.items[0]);
    if (domain === 'unemployment') {
      expect(screen.getByText('피보험 단위기간')).toBeTruthy();
      expect(screen.queryByText('고용보험 가입 기간')).toBeNull();
    }
    expect(screen.queryByText('추가 확인 필요')).toBeNull();
    expect(screen.queryByText('마무리 확인사항')).toBeNull();
  });

  it.each(['neighbor-dispute','industrial-accident','industrial-accident1','industrial-accident2','unemployment'])('%s 빈 답변은 여전히 분류하지 않는다', domain => {
    const { branches, results } = inputs(domain);
    expect(resolveStepResult(branches, results, {}).type_id).toBe('UNRESOLVED');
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
      guide_domain: 'divorce', entry_surface: 'diagnosis_route',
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
    expect(track.mock.calls.find(args => args[1] === 'situation_complete')?.[2]).toEqual({
      guide_domain: 'small-claims', entry_surface: 'diagnosis_route',
    });
    expect(JSON.stringify(track.mock.calls)).not.toMatch(/TYPE_PT_LOAN|risk_level|result_type_id|evidence_level|충분|부족/);
  });
});

describe('운영 화면에서 재현한 13개 고위험 안내', () => {
  it.each([
    { domain: 'school-violence', form: 'chat', path: ["혐의를 받고 있습니다 (학부모)", "물리적 폭력 혐의", "폭행", "신고 접수됨", "인정함", "매우 걱정"],
      forbidden: /17일.{0,6}행정심판/, required: [/90일/, /180일/] },
    { domain: 'sex-crime', form: 'chat', path: ["피해를 입었습니다", "강제추행", "모르는 사람", "CCTV 확인", "진료 완료", "신고 완료"],
      forbidden: /강제추행.{0,5}7년/, required: [/10년/] },
    { domain: 'defamation', form: 'step', path: ["명예훼손·모욕 피해를 입었습니다", "게시글·댓글", "아직 신고·고소 전입니다", "며칠 전부터", "연락이 가능합니다", "다음", "구체적 사실 없이 모욕적 표현입니다", "소규모로 제한적입니다", "누구인지 알고 있습니다", "목격자가 있습니다", "증거를 확보했습니다", "신고 또는 고소를 했습니다"],
      forbidden: /피해 사실을 안 날.{0,6}6개월/, required: [/범인|작성자.{0,10}특정/] },
    { domain: 'rehabilitation', form: 'step', path: ["채무가 너무 많아 갚기 어렵습니다", "아직 아무 조치도 하지 않았습니다", "며칠 전부터", "연락 가능", "다음", "10억원 이하", "정기적인 소득이 있습니다", "15억원 이하", "카드·대출", "채권추심을 받고 있습니다"],
      forbidden: /무담보.{0,7}\s5억/, required: [/15억/] },
    { domain: 'wage', form: 'chat', path: ["근로자입니다", "월급 미지급", "예", "1개월 이내", "5인 미만", "급여명세서 있음"],
      forbidden: /퇴직 후 3년 이내/, required: [/지급일|지급기일/] },
    { domain: 'fraud', form: 'chat', path: ["피해를 입었습니다", "보이스피싱", "100만원 미만", "계좌이체", "연락 두절", "아직 안 함", "오늘~1주일 이내"],
      forbidden: /(?!)/, required: [/지급정지/, /112/] },
    { domain: 'divorce', form: 'chat', path: ["이혼을 원합니다", "가정폭력", "20년 이상", "3명 이상", "특별한 재산 없음", "대화 불가 상태", "없음"],
      forbidden: /부부 공동 출석|협의이혼/, required: [/112/, /1366/] },
    { domain: 'child-sex-crime', form: 'step', path: ["피해를 입었습니다", "아직 아무 조치도 하지 않은 상태입니다", "며칠 전부터", "누구인지 알고 있습니다", "다음", "13세 이상 ~ 18세 이하", "불법 촬영물 또는 아동·청소년성착취물 관련입니다", "이미 신고 또는 고소를 했습니다", "상담 기록이 있습니다", "신고를 했습니다"],
      forbidden: /화면 캡처를 확보/, required: [/복제하지|저장하지|내려받지|다운로드하지/] },
    { domain: 'digital-sex-crime', form: 'step', path: ["피해를 입었습니다", "딥페이크(합성물)", "문제를 인식한 단계입니다", "며칠 전부터", "연락이 가능합니다", "다음", "게시 주소 등 단서를 기록했습니다", "신고를 했습니다", "아직 퍼지지 않았습니다", "계속 퍼지고 있습니다", "증거를 확보했습니다"],
      forbidden: /원본과 합성물 모두 캡처|합성된 허위영상물.{0,40}캡처/, required: [/게시 주소|URL|인터넷 주소/] },
    { domain: 'stalking', form: 'chat', path: ["피해를 입었습니다", "따라다님/감시", "매일", "심각한 위협/공포", "경고한 적 없음", "아직 안 함", "아직 안 함"],
      forbidden: /사이버범죄 신고 처리 4단계/, required: [/안전한 곳|안전한 장소/] },
    { domain: 'assault', form: 'chat', path: ["피해를 입었습니다", "일방적 폭행", "외상 없음", "진료 완료", "있음", "있음", "아직 안 함"],
      forbidden: /폭행은 처벌 면제/, required: [/처벌불원|처벌을 원하지/] },
    { domain: 'inheritance', form: 'step', path: ["상속인 간 분쟁이 있습니다", "아직 아무 조치도 하지 않았습니다", "며칠 전부터", "연락 가능", "다음", "6개월 이상", "2~3명", "예, 유언장이 있습니다", "부동산", "채무가 없습니다", "아니요, 해당 없습니다"],
      forbidden: /상속 개시를 안 날로부터 1년/, required: [/증여.{0,18}유증/] },
    { domain: 'real-estate-auction', form: 'step', path: ["낙찰 후 절차를 진행 중입니다", "경매에서 낙찰이 이루어졌습니다", "며칠 전", "연락이 됩니다", "다음", "낙찰 후 단계", "아파트", "채권자 (채권 회수를 위한 경매입니다)"],
      forbidden: /낙찰 후 1개월/, required: [/배당기일|배당표/] },
  ])('$domain / $form', ({ domain, form, path, forbidden, required }) => {
    if (form === 'chat') start(domain);
    else render(<DiagnosisFlow {...inputs(domain)} domain={domain} domainName={domain} />);
    path.forEach(choose);
    const result = form === 'chat' ? finish() : document.querySelector('.diagnosis-result')!.textContent!;
    expect(result).not.toMatch(forbidden);
    for (const pattern of required) expect(result).toMatch(pattern);
  });
});

function planFor(domain: string, role: string, subtype: string, facts: Record<string, string>) {
  return prepareSummary(domain, role, subtype, resolveFactChecks(configs[domain], role, subtype), facts);
}

describe('한도와 이용자 입장에 따른 분기', () => {
  it.each([
    ['10억원 이하', '15억원 이하', 'TYPE_PT_DEBT', '한도 이내'],
    ['10억원 이하', '없음', 'TYPE_PT_DEBT', '한도 이내'],
    ['10억원 초과', '15억원 이하', 'TYPE_HIGH_DEBT', '한도를 넘습니다'],
    ['10억원 이하', '15억원 초과', 'TYPE_HIGH_DEBT', '한도를 넘습니다'],
    ['모름', '15억원 초과', 'TYPE_HIGH_DEBT', '한도를 넘습니다'],
    ['10억원 이하', '모름', 'TYPE_PT_DEBT', '확인되지 않은 잔액'],
    ['모름', '없음', 'TYPE_PT_DEBT', '확인되지 않은 잔액'],
  ])('개인회생 무담보 %s, 담보부 %s', (a, b, type, expected) => {
    const { branches, results } = inputs('rehabilitation');
    const step = resolveStepResult(branches, results, {
      problem_type: '채무과다', debt_scale: a.replace(/ /g, ''), secured_debt: b.replace(/ /g, ''),
    });
    const chat = planFor('rehabilitation', 'debtor', 'application-prep', { 'fc-rh-d1': a, 'secured-balance': b });
    expect(step.type_id).toBe(type);
    expect(step.first_action!.items[0]).toContain(expected);
    expect(chat.items[0]).toEqual(step.first_action!.items[0]);
  });

  it('압류·무소득·한도 초과가 겹치면 세 가지를 모두 유지한다', () => {
    const { branches, results } = inputs('rehabilitation');
    const result = resolveStepResult(branches, results, {
      creditor_pressure: '압류중', income_status: '소득없음', secured_debt: '15억원초과',
    });
    expect(result.type_id).toBe('TYPE_SEIZURE');
    expect(result.first_action?.items.slice(0, 3)).toEqual([
      expect.stringContaining('중지'), expect.stringContaining('한도를 넘습니다'), expect.stringContaining('소득'),
    ]);
  });

  it.each([
    ['채권자', 'TYPE_CREDITOR', '배당표'], ['매수인', 'TYPE_PT_AFTER', '매각허가결정 확정일'],
    ['소유자', 'TYPE_OWNER', '개시결정'], ['임차인', 'TYPE_TENANT', '전입신고일'],
  ])('경매 낙찰 후 %s', (participant_role, type, action) => {
    const { branches, results } = inputs('real-estate-auction');
    const result = resolveStepResult(branches, results, {
      problem_type: '낙찰후처리', rights_analysis: '아직안함', auction_stage: '낙찰후', participant_role,
    });
    expect(result.type_id).toBe(type);
    expect(result.first_action?.items.join(' ')).toContain(action);
    if (participant_role !== '매수인') expect(JSON.stringify(result)).not.toMatch(/잔금 납부|대금지급기한/);
  });

  it.each([['채권자', 'TYPE_DISTRIBUTION'], ['소유자', 'TYPE_PT_DIST']])('배당 단계의 %s에게 명도나 잔금 납부를 안내하지 않는다', (participant_role, type) => {
    const { branches, results } = inputs('real-estate-auction');
    const result = resolveStepResult(branches, results, { auction_stage: '배당·명도', participant_role });
    expect(result.type_id).toBe(type);
    expect(JSON.stringify(result)).not.toMatch(/명도|인도명령|잔금/);
  });

  it('채권자에게 입찰 보증금 질문을 하지 않는다', () => {
    start('real-estate-auction');
    ['채권자입니다', '배당 이의', '배당기일 경과', '예'].forEach(choose);
    const result = finish();
    expect(result).toContain('이의 진술 여부');
    expect(result).not.toMatch(/입찰 보증금|대금지급기한/);
  });

  it.each(['일부합의', '거부', '연락두절'])('이혼 의사가 %s일 때 협의이혼으로 확정하지 않는다', spouse_agreement => {
    expect(resolveResult(getBranches('divorce'), {
      perspective: 'petitioner', divorce_type: '협의이혼', spouse_agreement,
    })).toBe('TYPE_PETITIONER_CONTESTED');
  });
});

describe('긴급 안내, 후속 행동과 절차 선택', () => {
  it.each(['이혼을 원합니다', '이혼을 요구받고 있습니다', '사실과 다른 주장을 받고 있습니다'])('이혼 %s 단계에서 바로 도움을 받을 수 있다', label => {
    start('divorce');
    choose(label);
    const help = within(screen.getByRole('status'));
    expect(help.getByRole('link', { name: '112 긴급 신고' }).getAttribute('href')).toBe('tel:112');
    expect(help.getByRole('link', { name: '1366 상담 전화' }).getAttribute('href')).toBe('tel:1366');
    choose('처음부터 다시 시작');
    expect(screen.queryByRole('link', { name: '112 긴급 신고' })).toBeNull();
  });

  it('피싱 금액을 묻기 전에 지급정지 방법을 표시하고 모름만 선택해도 유지한다', () => {
    start('fraud');
    ['피해를 입었습니다', '보이스피싱'].forEach(choose);
    expect(screen.getByRole('status').textContent).toContain('지급정지');
    for (let i = 0; i < 5; i++) choose('잘 모르겠어요');
    const report = finish();
    expect(report).toContain('지급정지');
    expect(report).toContain('추가 확인 필요');
    expect(report).not.toMatch(/사이버범죄 신고 처리|계좌이체/);
  });

  it('피싱 신고 후에는 접수를 확인하고 물품 거래에는 지급정지를 일괄 권하지 않는다', () => {
    const facts = { 'police-report': '신고 완료' };
    expect(planFor('fraud', 'victim', 'voice-phishing', facts).items[0]).toContain('지급정지 접수 여부');
    expect(planFor('fraud', 'victim', 'online-trade', facts).items.join()).not.toContain('지급정지');
    const { branches, results } = inputs('fraud');
    const high = { perspective: '피해', damage_amount: '5000만원이상' };
    expect(resolveResult(branches, { ...high, fraud_type: '보이스피싱' })).toBe('TYPE_VICTIM_VOICE');
    expect(JSON.stringify(resolveStepResult(branches, results, { ...high, fraud_type: '온라인사기' }))).not.toContain('지급정지');
  });

  it('보호조치 신청 여부만 바꾸면 후속 안내가 바뀐다', () => {
    const next = (value: string) => planFor('stalking', 'victim', 'following', { 'protective-order': value }).items;
    expect(next('신청 완료').join()).toContain('결정 여부');
    expect(next('아직 안 함').join()).toContain('긴급응급조치');
  });

  it.each(['child-sex-crime', 'digital-sex-crime'])('%s 촬영물 수집을 권하지 않는다', d => {
    const all = JSON.stringify([inputs(d), configs[d]]);
    expect(all).not.toMatch(/캡처|영상물.사진 증거 보관|웹 아카이브|원본 사진 비교|관련 파일을 안전한 저장소/);
  });

  it('절차 목록의 첫 항목과 다른 권리금 절차를 고른다', () => {
    const data = configs.sangga;
    start('sangga');
    choose(data.perspectiveLabels!.tenant);
    choose('권리금 회수');
    for (const check of resolveFactChecks(data, 'tenant', 'key-money-recovery')) choose(check.options[0]);
    const report = finish();
    expect(report).toContain('권리금 회수 방해 손해배상 절차');
    expect(report).not.toContain('상가임대차 분쟁조정 신청 5단계');
  });

  it('허용한 절차 ID가 해당 입장과 세부 유형에 존재하며 미정인 경우에는 노출되지 않는다', () => {
    const available = loadChatProcedureData();
    expect(available.fraud).toBeUndefined();
    expect(available.divorce).toBeUndefined();
    for (const [key, expected] of Object.entries(procedureIds)) {
      const [domain, role, subtype] = key.split(':');
      expect(available[domain].all_flows.some(f => f.id === expected)).toBe(true);
      expect(configs[domain].resultTemplates[role][subtype]).toBeDefined();
      expect(planFor(domain, role, subtype, {}).procedureId).toBeUndefined();
      const [first] = resolveFactChecks(configs[domain], role, subtype);
      expect(planFor(domain, role, subtype, { [first.id]: first.options[0] }).procedureId).toBe(expected);
    }
  });
});
