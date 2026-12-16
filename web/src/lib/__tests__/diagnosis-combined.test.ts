import { describe, expect, it } from 'vitest';
import { DOMAINS, getBranches, getQuestions, getResults } from '@/lib/domains';
import { nextStepId, resolveStepResult } from '@/lib/diagnosis-routing';
import { chatGuidance } from '@/lib/diagnosis-guidance';

type Facts = Record<string, string>;
type Scenario = [string, Facts, RegExp[], RegExp?];

// 조건에 적은 답을 실제로 선택할 수 있는지, 그 답이 결과의 첫 행동에 함께 남는지 확인한다.
const cases: Scenario[] = [
  ['jeonse', { problem_type:'보증금 미반환', auction_notice:'예', fraud_suspicion:'예', deposit_insurance:'예' }, [/배당요구 종기/, /등기.*완료/, /보증기관/, /전세피해지원센터/]],
  ['jeonse-fraud', { auction_status:'경매진행중', housing_need:'긴급주거필요', victim_recognition:'신청함' }, [/배당요구 종기/, /긴급 주거지원/, /접수번호/]],
  ['sangga', { problem_type:'권리금', issue_type:'차임증감', premium_issue:'권리금문제있음' }, [/종료일부터 3년/, /환산보증금/]],
  ['wage', { problem_type:'기타', wage_issue_type:'기타', progress_stage:'진정제기', contract_type:'특수형태' }, [/접수번호/, /근로자 여부/, /공제 후/]],
  ['retirement', { problem_type:'퇴직연금', pension_type:'DC', service_period:'1~3년' }, [/15시간/, /부담금/]],
  ['dismissal', { company_size:'5인 미만', protection_status:'산재요양', advance_notice:'아니요', service_period:'3개월 미만' }, [/5명 미만/, /휴업.*그 후 30일/, /3개월 미만/], /지방노동위원회에 구제신청/],
  ['small-claims', { claim_type:'대여금', claim_amount:'3000만원초과', evidence_level:'부족' }, [/일반 민사소송/, /이체 기록/]],
  ['rehabilitation', { creditor_pressure:'압류중', income_status:'소득없음', secured_debt:'15억원초과' }, [/중지/, /한도를 넘/, /소득/]],
  ['bankruptcy', { creditor_action:'압류중', debt_cause:'보증' }, [/자동으로 멈추지는/, /양육비/]],
  ['inheritance', { problem_type:'상속분쟁', death_timing:'6개월이상', debt_status:'채무있음', renunciation_interest:'한정승인검토' }, [/상속인이 된 사실.*3개월/, /특별한정승인/, /유류분.*1년.*10년/, /처분/]],
  ['divorce', { perspective:'petitioner', domestic_violence:'보류', spouse_agreement:'일부합의', children:'있음', progress_stage:'소송중' }, [/112/, /양육비/, /기일/, /면접교섭/]],
  ['child-support', { problem_type:'판결있으나미지급', support_status:'지급중단', has_execution_title:'모름' }, [/집행권원/], /직접지급명령을 가정법원에 문의/],
  ['neighbor-dispute', { dispute_type:'반려동물', physical_harm:'있음', property_damage:'있음' }, [/진료|병원/]],
  ['defamation', { perspective:'피해', defamation_type:'모욕', poster_identity:'전혀모름' }, [/6개월/, /범인/]],
  ['real-estate-sale', { problem_type:'하자', issue_type:'하자', sale_stage:'등기후' }, [/하자를 안 날부터 6개월/, /특약/]],
  ['real-estate-auction', { participant_role:'채권자', auction_stage:'배당·명도', problem_type:'낙찰후처리' }, [/배당표/, /1주/], /잔금 납부|인도명령/],
  ['industrial-accident', { accident_type:'과로·스트레스', employer_report:'거부함', employer_pressure:'압박있음' }, [/동의 없이/, /업무량/]],
  ['industrial-accident1', { injury_severity:'사망', employer_report:'거부함', employer_pressure:'압박있음' }, [/유족급여/, /장례비/], /본인의 요양/],
  ['industrial-accident2', { benefit_type:'유족급여', claim_status:'불승인' }, [/90일/, /유족급여/, /재심사/], /직장복귀/],
  ['unemployment', { special_case:'예술인·특고', employment_period:'180일미만', separation_reason_ue:'계약만료' }, [/노무제공자/, /가입 이력/], /180일/],
  ['digital-sex-crime', { perspective:'피해', crime_subtype:'유포', spread_ongoing:'계속유포', report_status:'신고함' }, [/복제/, /삭제 지원/]],
  ['sex-crime', { perspective:'피해', crime_subtype:'강제추행', urgency:'긴급' }, [/112/, /진료/, /시효/]],
  ['sexual-harassment', { perspective:'피해', harassment_type:'직장내', workplace_action:'불이익', employer_response:'은폐' }, [/불리한 처우/, /불이익.*기록/]],
  ['stalking', { perspective:'피해', protection_order:'있음', stalking_type:'혼합' }, [/112/, /보호조치/]],
  ['assault', { perspective:'피해', assault_type:'상해', injury_level:'중상', medical_treatment:'안받음' }, [/119/, /상해/]],
  ['child-sex-crime', { perspective:'피해', victim_age_group:'13세미만', crime_subtype:'촬영물' }, [/112/, /복제/]],
  ['school-violence', { perspective:'피해', severity:'심각', progress_stage:'결과통보' }, [/90일/, /180일/, /보호/]],
  ['fraud', { perspective:'피해', fraud_type:'보이스피싱', report_filed:'신고함' }, [/접수번호/, /지급정지/]],
  ['dui', { perspective:'혐의', progress_stage:'신고전', accident_involved:'인적사고', bac_level:'측정거부', prior_offense:'2회이상', license_status:'취소' }, [/^사고 직후.*119/, /측정 요구/, /10년/, /행정심판/]],
  ['traffic-accident', { perspective:'피해', injury_level:'사망', progress_stage:'사고직후' }, [/119/, /사망진단서|유족/], /부상이 있다면 병원/],
  ['drug-crime', { perspective:'혐의', detention_status:'구속', investigation_stage:'기소됨' }, [/피의자.*적부심사/, /피고인.*보석/]],
  ['prostitution', { perspective:'피해', coercion_status:'강요있음', support_connected:'안됨' }, [/112/, /다시 만나지/, /피해자/]],
];

describe('여러 사실이 겹치는 진단', () => {
  it('전체 진단마다 대표 상황이 있다', () => {
    expect(cases.map(x => x[0]).sort()).toEqual(DOMAINS.map(d => d.id).sort());
  });
  it.each(cases)('%s %j', (domain, scenario, required, excluded) => {
    const { questions } = getQuestions(domain);
    const answers: Facts = {};
    let id = questions[0].id;
    for (let n = 0; n < questions.length && id !== 'RESULT'; n++) {
      const q = questions.find(x => x.id === id)!;
      const value = scenario[q.field] ?? String(q.options[0].value);
      expect(q.options.some(x => String(x.value) === value), q.field).toBe(true);
      answers[q.field] = value;
      id = nextStepId(q, value, answers)!;
    }
    expect(id).toBe('RESULT');
    expect(answers).toMatchObject(scenario);
    const plan = resolveStepResult(getBranches(domain), getResults(domain), answers);
    const actions = plan.first_action?.items.join(' ') ?? '';
    for (const re of required) expect(actions).toMatch(re);
    if (excluded) expect(actions).not.toMatch(excluded);
  });
  it.each([['불승인', ''], ['승인', '불복검토']])('유족급여 %s 후 불복 절차에서 심사청구 기한을 한 번만 표시한다', (claim_status, objection_interest) => {
    const domain = 'industrial-accident2';
    const result = resolveStepResult(getBranches(domain), getResults(domain), {
      benefit_type: '유족급여', claim_status, objection_interest,
    });
    const steps = result.first_action?.items.join(' ') ?? '';
    expect(steps.match(/90일/g)).toHaveLength(1);
    expect(steps).toMatch(/90일.*유족급여.*재심사.*행정소송/);
  });
  it('유류분과 채무초과를 동시에 상담하면 두 기한을 구분한다', () => {
    const items = chatGuidance('inheritance','heir','forced-share',{'fc-i-h3':'빚이 더 많음'}).join(' ');
    expect(items).toMatch(/3개월/);
    expect(items).toMatch(/유류분.*1년.*10년/);
  });
  it('상속세 신고 기산점을 사망일로 안내하지 않는다', () => {
    const text = JSON.stringify(getResults('inheritance'));
    expect(text).not.toMatch(/사망일로부터 [16]/);
    expect(text).toContain('속하는 달의 말일부터 6개월');
  });
  it('이미 등기한 임차인에게 배당요구를 일률적으로 요구하지 않는다', () => {
    const r = resolveStepResult(getBranches('jeonse'),getResults('jeonse'),{auction_notice:'예'});
    expect(JSON.stringify(r)).toContain('첫 경매개시결정등기');
    expect(JSON.stringify(r)).not.toContain('배당요구 신청이 필요합니다');
  });
  it('사업장 규모 미정과 육아휴직이 겹치면 적용 범위와 보호 사유를 확인한다', () => {
    const r = resolveStepResult(getBranches('dismissal'),getResults('dismissal'),{company_size:'모름',protection_status:'육아휴직'});
    expect(r.first_action?.items.join(' ')).toMatch(/육아휴직.*해고/);
    expect(JSON.stringify(r)).not.toContain('3개월 이내에 구제신청을 해야 합니다');
  });
});
