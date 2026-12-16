import { createElement } from 'react';
import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ResultCard from '@/components/ResultCard';
import type { ResultEntry } from '@/lib/domains';
import { DOMAINS, getBranches, getQuestions, getResults } from '@/lib/domains';
import { nextStepId, resolveStepResult } from '@/lib/diagnosis-routing';
import { chatGuidance } from '@/lib/diagnosis-guidance';
import { loadChatProcedureData } from '@/lib/procedure-data';

type Answers = Record<string, string>;
vi.mock('@/components/lawyer/ResultLawyerAds', () => ({ default: () => null }));

// 도달 가능한 결과만 검사한다. 같은 유형에 속하는 분기는 문항 검사에서 계속 확인한다.
function checkReport(domain: string, answers: Answers, result: ResultEntry) {
  const view = render(createElement(ResultCard, { domain, answers, result }));
  const root = view.container;
  const context = domain + '/' + result.type_id;
  try {
    expect(result.legal_basis.length, context).toBeGreaterThan(0);
    const checks = root.querySelectorAll<HTMLButtonElement>('#checklist button[aria-pressed]');
    expect(checks.length, context).toBeGreaterThan(0);
    const contacts = root.querySelector('#institutions')!;
    expect(contacts, context).toBeTruthy();
    const endpoints = result.connections.public.map(c => c.phone || c.url);
    expect(endpoints.length, context).toBeGreaterThan(0);
    expect(new Set(endpoints).size, context).toBe(endpoints.length);
    for (const agency of result.connections.public) {
      const key = context + ' ' + agency.name;
      expect(agency.phone || agency.url, key).toBeTruthy();
      if (agency.phone) {
        expect(agency.phone, key).toMatch(/^\d[\d-]+$/);
        expect(contacts.querySelector(`a[href="tel:${agency.phone}"]`), key).toBeTruthy();
      }
      if (agency.url) {
        expect(new URL(agency.url).protocol, key).toBe('https:');
        expect(contacts.querySelector<HTMLAnchorElement>(`a[href="${agency.url}"]`)?.rel, key).toContain('noreferrer');
      }
    }
    expect(root.querySelectorAll('button[aria-controls]').length, context).toBe(2);
    for (const target of ['checklist', 'institutions']) {
      const section = root.querySelector<HTMLElement>('#' + target);
      expect(section, context).toBeTruthy();
      section!.scrollIntoView = vi.fn();
      const button = root.querySelector(`button[aria-controls="${target}"]`);
      expect(button, context).toBeTruthy();
      fireEvent.click(button!);
      expect(section!.scrollIntoView, context).toHaveBeenCalledOnce();
      expect(document.activeElement, context).toBe(section);
    }
  } finally {
    view.unmount();
    root.remove();
  }
}
const resolve = (domain: string, a: Answers) => resolveStepResult(getBranches(domain), getResults(domain), a);
const actions = (domain: string, a: Answers) => resolve(domain, a).first_action!.items.join(' ');
const chat = (domain: string, role: string, subtype: string, a: Answers) =>
  chatGuidance(domain, role, subtype, a).join(' ');

// #15에서 결과가 없었던 분기 조건의 곱을 고정한다. 새 문답에서 생략되는 종전 답변도 포함한다.
const previous: [string, Answers, string][] = [];
for (const problem_type of ['층간소음','반려동물','경계분쟁','일조권','하자·누수','악취·연기']) {
  for (const [dispute_type, kind] of Object.entries({ 반려동물:'PET', 일조권:'SUNLIGHT', '하자·누수':'LEAK', '악취·연기':'ODOR', 기타:'MEDIATION' })) {
    previous.push(['neighbor-dispute', { problem_type, dispute_type, property_damage:'없음', physical_harm:'없음' }, kind]);
  }
}
for (const domain of ['industrial-accident','industrial-accident1']) {
  for (const problem_type of ['산재신청','사업주거부','직업병의심','사업주압박']) {
    for (const employer_report of ['사업주가신고함','모름']) {
      previous.push([domain, { problem_type, accident_type:'과로·스트레스', employer_report, employer_pressure:'없음' }, 'STRESS']);
    }
  }
}
for (const problem_type of ['급여신청','불승인대응','장해등급','복귀준비']) {
  for (const [claim_status,kind] of Object.entries({ 미신청:'PREPARE', 심사중:'PENDING', 승인:'APPROVED' })) {
    for (const disability_grade of ['8~10급','11~14급','미확정','해당없음']) {
      for (const return_to_work of ['복귀예정','미정']) {
        previous.push(['industrial-accident2', { problem_type, claim_status, disability_grade, objection_interest:'아니요', return_to_work }, kind]);
      }
    }
  }
}
for (const problem_type of ['수급자격확인','자발적퇴사','신청절차','특수고용']) {
  for (const employment_period of ['180일~1년','1~3년','3~5년','5년이상']) {
    previous.push(['unemployment', { problem_type, employment_period, separation_reason_ue:'기타', special_case:'해당없음' }, 'REASON']);
  }
}

describe('기존 미분류 분기의 회귀 검사', () => {
  it('서로 다른 158개 경로를 검증한다', () => {
    expect(new Set(previous.map(row => JSON.stringify(row.slice(0, 2)))).size).toBe(158);
  });
  it.each(previous)('%s %j → %s', (domain, answers, kind) => {
    const r = resolve(domain, answers);
    expect(r.type_id).toBe('TYPE_' + kind);
    expect(r.first_action!.items.length).toBeGreaterThanOrEqual(2);
    expect(r.legal_basis.length).toBeGreaterThan(0);
    expect(r.connections.public.length).toBeGreaterThan(0);
    expect(r.checklist_priority!.length).toBeGreaterThan(0);
  });

  it.each(DOMAINS.map(d => d.id))('%s 현재 문항을 끝까지 따라가면 모든 경로가 구체적 결과에 도달한다', d => {
    const { questions } = getQuestions(d);
    const b = getBranches(d), r = getResults(d);
    // 같은 다음 문항으로 이동하고 결과 조건에 쓰이지 않는 선택지만 대표값으로 묶는다.
    const fields = new Set(['perspective', ...b.types.flatMap(t => [t.conditions, ...(t.alternative_conditions ?? [])].flatMap(Object.keys))]);
    for (const q of questions) for (const rule of q.next_if ?? []) fields.add(rule.field);
    const checked = new Set<string>();
    const walk = (id: string, a: Answers, depth: number) => {
      if (id === 'RESULT') {
        const result = resolveStepResult(b, r, a);
        expect(result.type_id).not.toMatch(/TYPE_OK|UNRESOLVED/);
        if (!checked.has(result.type_id)) {
          checkReport(d, a, result);
          checked.add(result.type_id);
        }
        return;
      }
      if (depth >= questions.length) throw Error('질문 순환 ' + id);
      const q = questions.find(x => x.id === id)!;
      const unique = new Set<string>();
      for (const o of q.options) {
        const v = String(o.value);
        const next = nextStepId(q, v, a);
        if (!next) throw Error('연결되지 않은 응답 ' + id + ' ' + v);
        const key = next + '|' + (fields.has(q.field) ? v : '');
        if (unique.has(key)) continue;
        unique.add(key);
        walk(next, { ...a, [q.field]: v }, depth + 1);
      }
    };
    walk(questions[0].id, {}, 0);
  });
});

describe('기본 확인으로 끝나던 34개 분기', () => {
  const rows: [string, Answers, string][] = [
    ['wage', { problem_type: '기타', wage_issue_type: '기타' }, 'PAY_REVIEW'],
  ];
  for (const [debt_scale, secured_debt] of [
    ['10억원이하', '없음'], ['10억원이하', '15억원이하'], ['10억원이하', '모름'],
    ['모름', '없음'], ['모름', '15억원이하'],
  ]) {
    for (const creditor_pressure of ['추심중', '아직없음']) {
      for (const income_status of ['정기소득있음', '불규칙소득']) {
        rows.push(['rehabilitation', { problem_type: '기타', debt_scale, secured_debt, creditor_pressure, income_status },
          (creditor_pressure === '추심중' ? 'COLLECTION_' : 'BUDGET_') + (income_status === '불규칙소득' ? 'VARIABLE' : 'REGULAR')]);
      }
    }
  }
  for (const debt_status of ['채무없음', '모름']) {
    for (const has_will of ['없음', '모름']) {
      rows.push(['inheritance', { problem_type: '기타', heir_count: '1명', debt_status, has_will, renunciation_interest: '아니요' },
        (debt_status === '모름' ? 'ESTATE_DEBT' : 'ESTATE_HEIR') + (has_will === '모름' ? '_WILL' : '_RECORDS')]);
    }
  }
  for (const domestic_violence of ['없음', '모름', '보류']) {
    for (const [divorce_type, kind] of Object.entries({ 재판이혼: 'COURT', 조정이혼: 'MEDIATION', 모름: 'OPTIONS' })) {
      rows.push(['divorce', { perspective: 'petitioner', domestic_violence, divorce_type, spouse_agreement: '합의됨', children: '없음' }, 'AGREED_' + kind]);
    }
  }
  it('중복되지 않는 기존 34개 조합을 검사한다', () => {
    expect(new Set(rows.map(r => JSON.stringify(r.slice(0, 2)))).size).toBe(34);
  });
  it.each(rows)('%s %j → %s', (domain, a, kind) => {
    const r = resolve(domain, a);
    expect(r.type_id).toBe('TYPE_' + kind);
    const items = r.first_action!.items;
    expect(items.length).toBeGreaterThanOrEqual(2);
    expect(r.checklist_priority!.length).toBeGreaterThanOrEqual(2);
    expect(r.legal_basis.length).toBeGreaterThan(0);
    expect(r.connections.public.some(x => x.phone)).toBe(true);
    const text = items.join(' ');
    if (domain === 'wage') expect(text).toMatch(/지급일.*3년.*공제.*입금액/);
    if (domain === 'rehabilitation') {
      expect(text.includes('추심 연락')).toBe(a.creditor_pressure === '추심중');
      expect(text.includes('반복해 받을')).toBe(a.income_status === '불규칙소득');
      expect(text.includes('한도 이내')).toBe(!Object.values(a).includes('모름'));
      if (a.debt_scale === '모름') expect(text).toContain('무담보 채무의 부채증명서');
      if (a.secured_debt === '모름') expect(text).toContain('담보부 채무의 부채증명서');
    }
    if (domain === 'inheritance') {
      expect(text).toMatch(/상속인이 된 사실.*3개월/);
      expect(text.includes('미확인으로')).toBe(a.debt_status === '모름');
      expect(text.includes('검인')).toBe(a.has_will === '모름');
    }
    if (domain === 'divorce') {
      if (a.domestic_violence !== '없음') expect(items[0]).toMatch(/112.*1366/);
      expect(text).toContain(a.divorce_type === '재판이혼' ? '조정을 먼저' : a.divorce_type === '조정이혼' ? '조정조서' : '이혼신고');
    }
  });
  it.each(['wage', 'rehabilitation', 'inheritance', 'divorce'])('%s 답변이 없으면 구체적인 결과를 추측하지 않는다', d => {
    expect(resolve(d, {}).type_id).toBe('UNRESOLVED');
  });
  it('기한 경과가 의심돼도 상속포기 불가로 단정하지 않고 유언 확인을 유지한다', () => {
    expect(actions('inheritance', { problem_type:'기타', heir_count:'1명', has_will:'모름', debt_status:'모름',
      death_timing:'6개월이상', renunciation_interest:'아니요' })).toMatch(/132.*미확인.*검인/);
  });
  it('이혼 안전과 재산분할이 겹쳐도 조정 안내가 남는다', () => {
    expect(actions('divorce', { perspective:'petitioner', domestic_violence:'보류', children:'없음', spouse_agreement:'합의됨',
      divorce_type:'조정이혼', property_status:'재산분할필요' })).toMatch(/112.*재산분할.*조정조서/);
  });
  it('진정 후 증빙이 없는 경우 요청 확인과 자료 복원을 함께 안내한다', () => {
    expect(actions('wage', { problem_type:'기타', wage_issue_type:'기타', progress_stage:'진정제기', evidence_status:'없음' }))
      .toMatch(/접수번호.*복원.*입금액/);
  });
});

describe('기한·금액·입장·확인되지 않은 사실의 경계', () => {
  it.each([
    ['jeonse-fraud', { fraud_type:'모름', police_report:'아니요', auction_status:'모름', housing_need:'현재거주중' }, 'TYPE_TENANCY_CHECK'],
    ['sangga', { issue_type:'권리금', premium_issue:'없음' }, 'TYPE_PT_PREMIUM'],
    ['sangga', { issue_type:'계약해지', premium_issue:'없음' }, 'TYPE_PT_TERMINATE'],
    ['real-estate-sale', { issue_type:'등기' }, 'TYPE_PT_REGISTER'],
    ['real-estate-sale', { issue_type:'세금' }, 'TYPE_PT_TAX'],
    ['retirement', { counterparty_contact:'연락 가능' }, 'TYPE_SERVICE_CHECK'],
    ['dismissal', { company_size:'5인 이상', protection_status:'없음', advance_notice:'예' }, 'TYPE_END_REASON'],
    ['child-support', { support_status:'합의했으나미지급', has_execution_title:'모름' }, 'TYPE_CHECK_TITLE'],
  ] as [string, Answers, string][])('%s 기타로 시작한 뒤에도 세부 사정을 반영한다 %j', (d,a,id) => {
    expect(resolve(d, {problem_type:'기타', ...a}).type_id).toBe(id);
  });
  it('주택 인도와 전입, 임차권등기 완료를 구별한다', () => {
    const advice = actions('jeonse', { problem_type:'보증금 미반환', move_in_report:'아니요' });
    expect(advice).toMatch(/등기.*완료/);
    expect(advice).toContain('주택 인도와 주민등록');
    expect(JSON.stringify(getResults('jeonse'))).not.toContain('2000만원');
  });
  it('전세사기 경매와 주거 위기가 겹칠 때 두 가지를 모두 보인다', () => {
    const text = actions('jeonse-fraud', { auction_status:'경매진행중', housing_need:'긴급주거필요' });
    expect(text).toContain('배당요구 종기');
    expect(text).toContain('긴급 주거지원');
  });
  it('권리금은 신규계약의 확정적 거절 예외와 회수 방해 시효를 알린다', () => {
    expect(chat('sangga','tenant','key-money-recovery',{})).toContain('종료일부터 3년');
    expect(JSON.stringify(loadChatProcedureData().sangga)).toContain('확정적으로 거절');
    expect(chat('sangga','landlord','rent-arrears',{})).toContain('3기');
    expect(chat('jeonse','landlord','rent-arrears',{})).toContain('2기');
  });
  it('법정 퇴직급여의 두 기준과 지급기일 연장을 안내한다', () => {
    expect(actions('retirement', { problem_type:'퇴직금 미지급' })).toMatch(/1년.*15시간.*14일.*연장/);
  });
  it('상시 5인 미만에 통상적인 부당해고 신청 경로를 붙이지 않는다', () => {
    const r = resolve('dismissal', { company_size:'5인 미만', problem_type:'부당해고', advance_notice:'아니요' });
    expect(r.type_id).toBe('TYPE_SMALL_FIRM');
    expect(JSON.stringify(r)).not.toContain('지방노동위원회에 구제신청');
    expect(actions('dismissal', { company_size:'5인 이상', problem_type:'부당해고' })).toContain('3개월 이내');
  });
  it('3,000만원 경계와 지급명령을 구별한다', () => {
    expect(resolve('small-claims',{ problem_type:'대여금', claim_amount:'3000만원초과' }).type_id).toBe('TYPE_CIVIL_SUIT');
    expect(resolve('small-claims',{ problem_type:'대여금', claim_amount:'3000만원이하' }).type_id).toBe('TYPE_PT_LOAN');
    expect(chat('small-claims','plaintiff','payment-order',{'fc-sc-p1':'3,000만원 초과','fc-sc-p3':'예'})).toMatch(/일반 민사소송.*상한이 없.*2주/);
  });
  it('파산 신청만으로 압류가 멈추거나 양육비가 면책된다고 하지 않는다', () => {
    expect(actions('bankruptcy', { creditor_action:'압류중' })).toMatch(/자동으로 멈추지는.*양육비/);
  });
  it('양육비는 법원 문서와 구두 합의를 구분한다', () => {
    expect(chat('child-support','victim','non-payment',{'agreement-type':'법원 판결/조정'})).toContain('2회 이상');
    expect(chat('child-support','victim','non-payment',{'agreement-type':'구두 합의만'})).not.toContain('직접지급명령');
    expect(resolve('child-support', { problem_type:'판결있으나미지급',has_execution_title:'없음',support_status:'지급중단' }).type_id).toBe('TYPE_NO_TITLE');
  });
  it('건강 피해가 있으면 반려동물 분쟁보다 진료를 우선한다', () => {
    expect(resolve('neighbor-dispute',{ physical_harm:'있음',dispute_type:'반려동물' }).type_id).toBe('TYPE_HEALTH');
  });
  it('매매의 하자와 해약금을 분리한다', () => {
    expect(actions('real-estate-sale',{problem_type:'하자'})).toMatch(/안 날부터 6개월/);
    expect(chat('real-estate-sale','seller','deposit-return',{})).toContain('이행에 착수');
  });
  it.each(['industrial-accident','industrial-accident1'])('%s 사망과 사업주 거절이 겹쳐도 유족에게 본인의 요양을 안내하지 않는다', d => {
    const r = resolve(d,{ injury_severity:'사망', employer_report:'거부함',accident_type:'과로·스트레스' });
    expect(r.type_id).toBe('TYPE_SURVIVOR');
    expect(r.first_action!.items.join()).toContain('유족급여');
  });
  it('산재 심사 중에는 불복 단계를 강제하지 않고 불승인 시 기산점을 표시한다', () => {
    expect(resolve('industrial-accident2',{claim_status:'심사중',objection_interest:'불복검토'}).type_id).toBe('TYPE_PENDING');
    expect(actions('industrial-accident2',{claim_status:'불승인'})).toContain('안 날부터 90일');
    expect(chat('industrial-accident2','victim','medical-benefit',{'fc-ia2-v1':'불승인'})).toContain('90일');
    expect(actions('industrial-accident2',{claim_status:'승인',benefit_type:'유족급여',return_to_work:'복귀어려움'})).not.toContain('직업재활');
  });
  it('일반 근로자와 특수 근무 형태에 동일한 180일 요건을 적용하지 않는다', () => {
    expect(actions('unemployment',{special_case:'해당없음',separation_reason_ue:'기타'})).toMatch(/12개월.*보수 지급.*180일/);
    expect(actions('unemployment',{special_case:'예술인·특고',employment_period:'180일미만'})).not.toContain('180일');
  });
  it('직장 내 성희롱 신고자 보호와 소명 안내를 분리한다', () => {
    expect(chat('sexual-harassment','victim','boss',{})).toContain('불리한 처우');
    expect(chat('sexual-harassment','falsely_accused','other',{'company-investigation':'징계위원회 예정'})).toContain('소명 기한');
    expect(chat('sexual-harassment','falsely_accused','other',{})).not.toContain('징계 사유');
  });
  it('음주 측정 거부와 재범, 면허 처분을 구분한다', () => {
    expect(resolve('dui',{ perspective:'혐의',bac_level:'측정거부' }).type_id).toBe('TYPE_REFUSAL');
    expect(actions('dui',{ perspective:'혐의',license_status:'취소',prior_offense:'2회이상' })).toMatch(/확정된 날부터 10년.*행정심판/);
  });
  it('교통 사망사고에 본인 진료를 요구하지 않는다', () => {
    expect(resolve('traffic-accident',{perspective:'피해',injury_level:'사망'}).type_id).toBe('TYPE_BEREAVED');
    expect(chat('traffic-accident','offender','car-vs-car',{})).toContain('중상해');
  });
  it('구속 피의자와 기소 후 피고인의 절차를 구분한다', () => {
    expect(chat('drug-crime','offender','use',{'investigation-stage':'긴급체포/구속'})).toMatch(/피의자.*적부심사.*피고인.*보석/);
  });
  it('성매매 피해의 급박한 위험을 안전 확보로 연결한다', () => {
    expect(chat('prostitution','victim','forced',{'current-safety':'위험한 상태'})).toMatch(/112.*보호/);
    expect(chat('prostitution','offender','caught',{})).not.toContain('성매매피해자');
  });
});
