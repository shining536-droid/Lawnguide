// @vitest-environment node
import { expect, it } from 'vitest';
import { RICH_GUIDES } from '@/data/rich-hub-guides';
import { getSpokePage } from '@/data/spoke-pages';
import { reviewedText } from '@/lib/guide-evidence';
import { applyCitationReview } from '@/lib/guide-series';

it.each(['wage', 'unemployment'])('%s 분야 안내도 개별 글과 같은 2026년 기준을 사용한다', domain => {
  const text = JSON.stringify(RICH_GUIDES[domain]);
  expect(text).toContain('2026년');
  expect(text).not.toMatch(/10,?030원|66,?000원/);
  if (domain === 'wage') {
    expect(text).toContain('10,320원');
    expect(text).toContain('단순노무');
  } else {
    expect(text).toContain('68,100원');
    expect(text).toContain('66,048원');
  }
});

function article(domain: string, slug: string) {
  const page = getSpokePage(domain, slug);
  if (!page) throw new Error('Missing guide ' + slug);
  const { intro, sections, faq, meta } = applyCitationReview(reviewedText(page));
  return JSON.stringify({ intro, sections, faq, meta });
}

// 고용노동부 고시 제2025-47호. 2025년 금액을 설명하는 다른 글은 검사 대상에서 제외한다.
it.each([
  'unpaid-wage-minimum-wage-violation',
  'wage-minimum-weekly-holiday-included',
  'wage-pogual-fixed-vs-ot-difference',
  'wage-night-shift-premium-claim',
  'wage-under5-employees-rights',
  'wage-pogual-new-employee-check',
  'wage-pogual-restaurant-worker',
])('%s의 2026년 최저임금과 환산 예시를 확인한다', slug => {
  const text = article('wage', slug);
  expect(text).toContain('10,320원');
  expect(text).not.toMatch(/10,?030원|60,?180원|2,?096,?270원/);
  if (slug === 'wage-night-shift-premium-claim') expect(text).toContain('61,920원');
  if (['unpaid-wage-minimum-wage-violation', 'wage-pogual-restaurant-worker'].includes(slug)) {
    expect(text).toContain('2,156,880원');
  }
});

it.each([
  'unemployment-comprehensive-benefit-amount-guide',
  'unemployment-contract-non-renewal-eligibility',
  'application-to-payment-full-procedure',
  'contract-expiry-benefit-eligibility',
  'unemployment-50plus-extended-period',
])('%s에서 2026년 이직자 상한과 8시간 근로자 하한을 구분한다', slug => {
  const text = article('unemployment', slug);
  expect(text).toContain('68,100원');
  expect(text).toContain('66,048원');
  expect(text).toContain('8시간');
  expect(text).not.toMatch(/10,?030원|64,?192원|63,?104원|66,?000원/);
});

it.each([
  'unemployment-benefit-requirements',
  'voluntary-quit-unemployment-eligibility',
  'benefit-duration-and-daily-amount',
  'first-application-employment-center-checklist',
  'unemployment-early-reemployment-bonus',
  'unemployment-60-retirement-benefit',
  'unemployment-part-time-dual-job-combined-benefit',
  'pregnancy-childbirth-extension',
  'unemployment-construction-daily-apply',
  'unemployment-small-biz-closure-daily',
  'unemployment-gig-platform-worker',
])('%s에서 이직 연도와 상한을 표시하고 계산 예시를 대조한다', slug => {
  const text = article('unemployment', slug);
  expect(text).toContain('2026년');
  expect(text).toContain('68,100원');
  expect(text).not.toMatch(/66,?000원|63,?104원/);
  if (slug.includes('daily-apply') || slug.endsWith('closure-daily')) {
    expect(text).toContain('66,048원');
    expect(text).toContain('3분의 1 미만');
  }
  if (slug.includes('dual-job')) expect(text).toContain('33,024원');
  if (slug.includes('reemployment-bonus')) expect(text).toContain('3,405,000원');
  if (slug === 'benefit-duration-and-daily-amount') {
    for (const n of [120, 150, 180, 210, 240, 270]) {
      expect(text).toContain((68100 * n).toLocaleString('en-US') + '원');
    }
    expect(text).toContain('1,849,344원');
  }
});

it('폐업 자영업자에게 근로자 상한을 일괄 적용하지 않는다', () => {
  const text = article('unemployment', 'unemployment-self-employed-closure');
  expect(text).toContain('기준보수 합계');
  expect(text).not.toMatch(/66,?000원|68,?100원/);
});

it('근로자 수급 중 알바 소득을 일률 차감하거나 수급기간 연장을 보장하지 않는다', () => {
  const text = article('unemployment', 'part-time-work-while-receiving-benefit');
  expect(text).toContain('자동 연장되지 않');
  expect(text).not.toMatch(/26,000원만|안전선|차액만큼 감액/);
});

it.each(['wage-minimum-2026-10320-explained', 'wage-minimum-2026-monthly-calculation'])(
  '%s에서 적용 시간과 2026년 월 환산액을 함께 표시한다', slug => {
    const text = article('wage', slug);
    expect(text).toContain('209시간');
    expect(text).toContain('2,156,880원');
    expect(text).not.toMatch(/90% 감액|일부 산입 영역|매년 단계/);
  },
);

it('2025년 도급 임금 차액 사례에는 해당 연도 시급을 적용한다', () => {
  const text = article('wage', 'wage-piece-rate-minimum-violation');
  expect(text).toContain('10,030원 × 174시간');
  expect(text).toContain((10030 * 174 - 1200000).toLocaleString('en-US') + '원');
  expect(text).not.toContain('551,022원');
});
