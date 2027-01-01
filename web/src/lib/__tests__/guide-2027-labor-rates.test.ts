// @vitest-environment node
import { expect, it } from 'vitest';
import { RICH_GUIDES } from '@/data/rich-hub-guides';
import { SPOKE_PAGES, getSpokePage, type SpokePage } from '@/data/spoke-pages';
import { reviewedText } from '@/lib/guide-evidence';
import { applyCitationReview } from '@/lib/guide-series';

// 고용노동부 고시 제2026-60호, 고용보험법 제45·46조 및 시행령 제68조.
// 상한은 원 단위 처리 전 산식에서 10원 단위로 반올림한 안내용 근삿값이다.
const hour = 10700;
const won = (amount: number) => amount.toLocaleString('en-US') + '원';
const floor = (hours: number) => won(hour * hours * 0.8);
const ceiling = '약 ' + won(Math.round(hour * 8 * 1.374 * 0.6 / 10) * 10);

function displayed(page: SpokePage) {
  const { meta, intro, sections, faq, timelineSteps } = applyCitationReview(reviewedText(page));
  return JSON.stringify({ meta, intro, sections, faq, timelineSteps }).replace(/<[^>]*>/g, '');
}

function guide(domain: string, slug: string) {
  const page = getSpokePage(domain, slug);
  if (!page) throw new Error('Missing guide ' + slug);
  return displayed(page);
}

it('근로 연도와 이직 연도의 금액이 분야 안내에도 반영된다', () => {
  const wage = JSON.stringify(RICH_GUIDES.wage);
  const ui = JSON.stringify(RICH_GUIDES.unemployment);
  expect(wage).toContain(won(hour));
  expect(wage).toContain(won(hour * 209));
  expect(wage).toContain('각 지급일');
  expect(ui).toContain(ceiling);
  expect(ui).toContain(floor(8));
  expect(ui).toContain('1.374');
  expect(ui).toContain('이직일 다음 날부터 12개월');
  expect(JSON.stringify(RICH_GUIDES.retirement)).toContain('4주 평균');
});

it.each([
  'unpaid-wage-minimum-wage-violation', 'minimum-wage-violation-complaint',
  'wage-minimum-weekly-holiday-included', 'wage-pogual-fixed-vs-ot-difference',
  'wage-night-shift-premium-claim', 'wage-under5-employees-rights',
  'wage-pogual-new-employee-check', 'wage-pogual-restaurant-worker',
  'wage-pogual-supreme-court-void-cases', 'wage-pogual-minimum-wage-test',
  'unpaid-wage-minimum-wage-comprehensive', 'wage-pogual-fixed-salary-illegal',
  'wage-pogual-overtime-difference-claim', 'comprehensive-wage-overtime-response',
  'wage-piece-rate-minimum-violation',
])('%s에서 근로 연도별 최저시급을 구분한다', slug => {
  const text = guide('wage', slug);
  for (const value of ['2027년', won(hour), '2026년', won(10320)]) expect(text).toContain(value);
  if (slug === 'wage-night-shift-premium-claim') expect(text).toContain(won(hour * 1.5 * 4));
  if (slug === 'wage-pogual-restaurant-worker') expect(text).toContain(won(hour * 1.5 * 32));
  if (slug === 'wage-pogual-minimum-wage-test') expect(text).toContain(won((hour - 10000) * 209));
  if (slug === 'unpaid-wage-minimum-wage-violation') expect(text).toContain(won(hour * 209));
});

it.each([
  'unemployment-benefit-requirements', 'unemployment-comprehensive-benefit-amount-guide',
  'unemployment-contract-non-renewal-eligibility', 'application-to-payment-full-procedure',
  'contract-expiry-benefit-eligibility', 'unemployment-50plus-extended-period',
  'voluntary-quit-unemployment-eligibility', 'benefit-duration-and-daily-amount',
  'first-application-employment-center-checklist', 'unemployment-early-reemployment-bonus',
  'unemployment-60-retirement-benefit', 'unemployment-part-time-dual-job-combined-benefit',
  'pregnancy-childbirth-extension', 'unemployment-construction-daily-apply',
  'unemployment-small-biz-closure-daily', 'unemployment-gig-platform-worker',
  'unemployment-voluntary-quit-benefits',
  'unemployment-pension-simultaneous', 'unemployment-repeat-claim-limit',
  'unemployment-part-time-multiple-jobs',
])('%s에서 이직자별 상한과 근로시간별 하한을 대조한다', slug => {
  const text = guide('unemployment', slug);
  expect(text).toContain('2027년');
  expect(text).toContain(ceiling);
  if (slug.includes('gig-platform')) {
    expect(text).toContain('제104조의15');
    expect(text).not.toContain(floor(8));
  } else {
    expect(text).toContain(floor(slug.includes('part-time') ? 4 : 8));
  }
  if (slug === 'benefit-duration-and-daily-amount') expect(text).toContain(won(hour * 8 * 0.8 * 28));
  if (slug === 'unemployment-early-reemployment-bonus') expect(text).toContain(won(hour * 8 * 0.8 * 50));
});

it('근로자와 산재 직업훈련수당의 계산 단위를 구분한다', () => {
  for (const slug of ['workers-comp-leave-benefit', 'workers-comp-rehabilitation']) {
    const text = guide('industrial-accident1', slug);
    expect(text).toContain(won(hour * 8));
    expect(text).not.toMatch(/월 약 215만 원|209시간/);
  }
});

it('연장급여 신청과 재취업수당 청구, 불복기간을 구분한다', () => {
  for (const slug of ['unemployment-individual-extended-benefit', 'unemployment-disabled-extension-special']) {
    expect(guide('unemployment', slug)).toContain('구직급여일수 종료일까지');
  }
  for (const slug of ['unemployment-early-reemployment-bonus','reemployment-during-benefits-remaining']) {
    const text = guide('unemployment', slug);
    expect(text).toContain('12개월이 지난 다음 날부터 3년 이내');
    expect(text).not.toContain('14개월 이내');
  }
  for (const slug of ['unemployment-individual-extended-benefit','unemployment-benefit-reduction-penalty','unemployment-spouse-relocation-just-cause']) {
    expect(guide('unemployment', slug)).toContain('안 날부터 90일 이내');
  }
});

it('임금체불 공소시효와 민사시효, 퇴직금 미지급 신구 벌칙을 구분한다', () => {
  const wage = guide('wage', 'unpaid-wage-criminal-complaint-procedure');
  expect(wage).toContain('7년');
  expect(wage).toContain('각 지급일부터 3년');
  for (const slug of ['retirement-pay-deadline-extension-agreement-unpaid-criminal-track','retirement-unpaid-criminal-trial-omitted-victim-charge-addition-track']) {
    expect(guide('retirement', slug)).toContain('제43조 제1호');
  }
});

it('원문과 검토본 모두에서 잘못된 연도와 금액의 조합을 찾는다', () => {
  const errors: string[] = [];
  for (const page of SPOKE_PAGES) {
    if (!['wage','retirement','unemployment','dismissal','industrial-accident1'].includes(page.domain)) continue;
    const raw = JSON.stringify(page).replace(/<[^>]*>/g, '');
    for (const text of [raw, displayed(page)]) {
      if (/2026년(?:\s*(?:일반\s*)?최저(?:임금|시급))?[은의인 (]*\s*(?:시급|시간당|시간급)?\s*10,?030원|2026년\s*최저임금은\s*시간당\s*10,?330원|2027년\s*최저(?:임금|시급)[은의인 (]*\s*(?:시급|시간당|시간급)?\s*10,?(?:320|030)원|2027년\s*이직[자근로의\s]{0,8}(?:하루\s*)?상한액?은?\s*68,?100원/.test(text)) {
        errors.push(page.slug);
      }
    }
  }
  expect(errors).toEqual([]);
});

// 임금채권보장법 시행령 제9조와 고용노동부 대지급금 상한액 고시.
it.each([
  ['wage', 'wage-bankrupt-employer-how-to-claim'],
  ['wage', 'unpaid-wage-guarantee-fund-application'],
  ['wage', 'wage-unpaid-bankrupt-deposit'],
  ['retirement', 'retirement-business-closure-substitute-payment'],
  ['unemployment', 'unemployment-company-bankrupt-double-claim'],
])('%s/%s 가이드에서 대지급금 종류별 상한·기한이 구분된다', (domain, slug) => {
  const text = guide(domain, slug);
  expect(text).toContain('각 700만 원, 합계 1,000만 원');
  expect(text).toContain('50~59세 330만 원, 60세 이상 230만 원');
  expect(text).toContain('최초 발급일부터 6개월 이내');
  expect(text).toContain('판결 등 확정일부터 1년 이내');
  expect(text).toContain('파산선고·회생절차개시결정·도산등사실인정일부터 2년 이내');
});

it('재직자 간이대지급금은 퇴직자 합산 한도와 다르다', () => {
  const text = guide('wage', 'wage-arrears-complaint-simple-deposit-claim-track');
  expect(text).toContain('최저임금의 110% 미만');
  expect(text).toContain('임금 등 최대 700만 원');
  expect(text).toContain('마지막 체불 발생일 다음 날부터');
});

// 근로기준법 제37조 및 법률 제20520호 부칙, 시행령 제17·18조와 별표 1.
it.each([
  'unpaid-wage-delay-interest-calculation',
  'unpaid-wage-settlement-delayed-interest',
  'wage-delay-interest-calculation-guide',
  'wage-late-payment-interest-claim',
])('%s에서 재직·퇴직·상시 5인 미만 지연이자 적용 기준이 일치한다', (slug) => {
  const text = guide('wage', slug);
  expect(text).toContain('연 20%');
  expect(text).toContain('2025년 10월 23일 이후');
  expect(text).toContain('정기 지급일 다음 날부터');
  expect(text).toContain('14일이 지난 다음 날부터');
  expect(text).toContain('상시 5인 미만 사업장에도 근로기준법 제37조가 적용');
  expect(text).not.toMatch(/재직 중 체불.{0,15}지연이자가 적용되지|재직자 임금.{0,60}민사 5%/);
});

it('지연이자 계산 예시와 원문·연결글·검토본의 이율을 다시 대조한다', () => {
  const text = guide('wage', 'unpaid-wage-delay-interest-calculation');
  expect(text).toContain(won(Math.round(5000000 * 0.2 * 90 / 365)));
  expect(text).toContain(won(Math.round(10000000 * 0.2 * 180 / 365)));
  const errors = SPOKE_PAGES.filter((page) => {
    if (!['wage', 'retirement', 'dismissal'].includes(page.domain)) return false;
    return /14\.6%|0\.146|재직 중 체불 → 연 5%|재직자 청구\(민법 연 5%\)/.test(
      JSON.stringify(page) + displayed(page)
    );
  }).map((page) => page.slug);
  expect(errors).toEqual([]);
});
