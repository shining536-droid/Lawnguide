// @vitest-environment node
import { expect, it } from 'vitest';
import { getSpokePage } from '@/data/spoke-pages';
import { reviewedText } from '@/lib/guide-evidence';
import { applyCitationReview } from '@/lib/guide-series';

// 기존 주소는 주제와 일치하지 않는 경우가 있어 경로 문자열로 처분 종류를 추론하지 않는다.
const grant = 'unemployment-spouse-relocation-cohabit-track';
const appointment = 'unemployment-fixed-term-public-official-insurance-enrollment-period-track';
const qualification = [
  'unemployment-foreign-employer-quit-eligibility',
  'unemployment-company-bankruptcy-closure-job-seeking-allowance-track',
];
const benefit = [
  'unemployment-business-suspension-self-leave',
  'unemployment-job-search-violation-cancel',
  'unemployment-startup-failed-quit-rescue',
  'unemployment-cohabit-spouse-resignation-rescue',
  'unemployment-public-interest-report-quit-eligible',
  'unemployment-base-daily-wage-calc-difficulty-track',
  'unemployment-workplace-harassment-resign-track',
  'unemployment-resignation-chronic-illness-eligibility-track',
  'unemployment-wage-arrears-voluntary-quit-eligibility-track',
  'unemployment-workplace-harassment-resignation-eligibility-track',
  'unemployment-workplace-relocation-commute-eligibility-track',
  'unemployment-wage-arrears-resignation-eligibility-track',
  'unemployment-workplace-bullying-resignation-eligibility-track',
  'unemployment-worksite-relocation-commute-resignation-eligibility-track',
  'unemployment-taxi-driver-payment-deduction-benefit-base-track',
  'unemployment-benefit-daily-base-amount-calculation-standard-track',
  'unemployment-benefit-recipient-ceo-appointment-employment-report-track',
  'unemployment-long-distance-transfer-resignation-just-cause-track',
  'unemployment-contract-non-renewal-involuntary-separation-track',
  'unemployment-workplace-harassment-resignation-just-cause-track',
  'unemployment-wage-arrears-resignation-just-cause-track',
  'unemployment-workplace-relocation-commute-difficulty-just-cause-track',
  'unemployment-reduced-working-hours-income-drop-just-cause-track',
  'unemployment-workplace-bullying-resignation-just-cause-track',
  'unemployment-company-move-long-commute-resignation-just-cause-track',
  'unemployment-pregnancy-childcare-resignation-just-cause-track',
  'unemployment-shift-night-work-conversion-resignation-just-cause-track',
  'unemployment-illness-treatment-resignation-just-cause-track',
  'unemployment-family-care-resignation-just-cause-track',
  'unemployment-labor-condition-violation-resignation-just-cause-track',
  'unemployment-contract-condition-breach-resignation-just-cause-track',
  'unemployment-parent-nursing-care-resignation-just-cause-track',
  'unemployment-employer-closure-recommended-resignation-just-cause-track',
  'unemployment-workplace-sexual-harassment-resignation-just-cause-track',
  'unemployment-illness-treatment-medical-resignation-just-cause-track',
  'unemployment-mandatory-retirement-age-reaching-just-cause-track',
  'unemployment-spouse-relocation-cohabitation-just-cause-track',
  'unemployment-contract-expiry-termination-just-cause-track',
  'unemployment-care-worker-recipient-refusal-contract-end-just-cause-track',
  'unemployment-honorary-retirement-before-wage-peak-just-cause-track',
];

function content(slug: string) {
  const page = applyCitationReview(reviewedText(getSpokePage('unemployment', slug)!));
  const text = [page.intro, ...page.sections.map(section => section.content)].join(' ');
  const answers = page.faq.map(entry => entry.answer).join(' ');
  const refs = page.sources?.map(s => s.label) ?? [];
  return { text, answers, refs, description: page.meta.description };
}

it.each([...benefit, ...qualification, appointment, grant])('%s의 처분별 불복 기한과 근거를 확인한다', slug => {
  const { text, answers, refs, description } = content(slug);
  expect(text + answers + description).not.toMatch(/처분일(?:로?부터)?\s*90일|12개월 신청 기한|14일 시한/);
  if (slug === grant || slug === appointment) {
    expect(text).toContain('처분이 있었던 날부터 180일');
    expect(text).toContain('처분이 있은 날부터 1년');
    expect(refs).toContain('행정심판법 제27조');
    expect(refs).toContain('행정소송법 제20조');
  }
  if (slug === grant) {
    expect(text + answers).not.toContain('고용보험심사위원회');
    expect(refs).toContain('고용보험법 제35조');
    expect(refs).not.toContain('고용보험법 제45조');
    expect(refs).not.toContain('고용보험법 제87조');
    return;
  }
  if (qualification.includes(slug) || slug === appointment) {
    expect(text).toContain('확인이 있음을 안 날부터 90일 이내에 근로복지공단');
    expect(refs).toContain('고용보험법 제17조');
  }
  for (const part of slug === appointment ? [text] : [text, answers]) {
    expect(part).toContain('처분이 있음을 안 날부터 90일 이내');
    expect(part).toContain('결정이 있음을 안 날부터 90일 이내에 고용보험심사위원회');
  }
  expect(refs).toContain('고용보험법 제87조');
});

it('공무원 가입 신청의 3개월과 사유를 안 날의 구법 예외를 구분한다', () => {
  const { text, answers } = content(appointment);
  expect(text).toContain('임용일부터 3개월 이내');
  expect(answers).toContain('그 사유를 안 날부터 다시 3개월');
  expect(answers).toContain('구법');
});

it('초과운송수입금의 평균임금 산정 판결은 대법원 심급으로 연결한다', () => {
  for (const slug of ['unemployment-workplace-relocation-commute-eligibility-track', 'unemployment-taxi-driver-payment-deduction-benefit-base-track']) {
    const page = getSpokePage('unemployment', slug)!;
    const link = page.sources?.find(s => s.label.includes('2016두42289'));
    expect(link?.url).toBe('https://www.law.go.kr/LSW/precInfoP.do?precSeq=208789');
  }
});

it('치료 중 수급기간 연기 신고 특례와 조기재취업수당 청구 특례를 구분한다', () => {
  for (const slug of ['unemployment-illness-treatment-resignation-just-cause-track', 'unemployment-illness-treatment-medical-resignation-just-cause-track']) {
    expect(content(slug).text).toMatch(/3개월 이상 요양.*주치의.*사업주.*최초 요양일/);
  }
  for (const slug of ['unemployment-workplace-harassment-resign-track', 'unemployment-benefit-recipient-ceo-appointment-employment-report-track']) {
    const { text, refs } = content(slug);
    expect(text).toMatch(/12개월 이후에 제출.*65세 이상.*피보험자격.*사업 시작일부터 청구/);
    expect(refs).toContain('고용보험법 시행령 제86조');
  }
});

it('휴업 중 지급 기준 및 수급기간과 조기재취업수당의 14일을 구분한다', () => {
  const { text, description } = content('unemployment-business-suspension-self-leave');
  expect(text).toContain('휴업 전 평균임금의 70% 미만');
  expect(text).toContain('이직 전 1년 안에 2개월 이상');
  expect(description).not.toContain('20%');
  expect(content('unemployment-workplace-harassment-resign-track').text).toContain('실업 신고일부터 14일이 지난 후');
  for (const slug of ['unemployment-wage-arrears-voluntary-quit-eligibility-track', 'unemployment-workplace-sexual-harassment-resignation-just-cause-track']) {
    expect(content(slug).text).toContain('이직일 다음 날부터 12개월');
    expect(content(slug).refs).toContain('고용보험법 제48조');
  }
});

it('추가징수 한도, 간호 기간, 통근 시간과 자영업자 피보험 단위기간을 구별한다', () => {
  expect(content('unemployment-job-search-violation-cancel').text).toMatch(/2배.*사업주와 공모.*5배/);
  expect(content('unemployment-startup-failed-quit-rescue').text).toMatch(/24개월.*1년 이상/);
  expect(content('unemployment-spouse-relocation-cohabitation-just-cause-track').text).toContain('왕복 3시간 이상');
  for (const slug of ['unemployment-family-care-resignation-just-cause-track', 'unemployment-parent-nursing-care-resignation-just-cause-track']) {
    expect(content(slug).text).toContain('본인이 30일 이상 간호');
  }
});
