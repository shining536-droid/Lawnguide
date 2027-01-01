// @vitest-environment node
import { expect, it } from 'vitest';
import { getSpokePage, getSpokePagesByDomain } from '@/data/spoke-pages';
import { RICH_GUIDES } from '@/data/rich-hub-guides';
import { PROCEDURE_DATA } from '@/data/procedure-data-generated';
import { reviewedText } from '@/lib/guide-evidence';
import { applyCitationReview } from '@/lib/guide-series';

// 사이트가 실제로 고른 최신 본문·표·FAQ를 검사한다. 판례 속 과거 금액과 관련 링크는 제외한다.
function guide(slug: string, domain = 'small-claims') {
  const page = getSpokePage(domain, slug);
  if (!page) throw new Error('Missing guide ' + domain + '/' + slug);
  const { meta, sections, intro, comparison, faq } = applyCitationReview(reviewedText(page));
  return JSON.stringify({ meta, sections, intro, comparison, faq }).replace(/<[^>]*>/g, '');
}

const won = (amount: number) => amount.toLocaleString('en-US') + '원';
// 2027.1.1 e-Post 종이 접수의 당사자 두 명 기준 예시. 접수일에 예납액을 다시 확인한다.
const service = (rounds: number) => 2 * rounds * 5940;

it.each<[string, string, number, number]>([
  ['small-claims', 'small-claims-faq-guide', 50000, 10],
  ['small-claims', 'small-claims-complaint-template', 10000, 10],
  ['small-claims', 'complaint-to-judgment-full-procedure', 95000, 10],
  ['small-claims', 'small-claims-self-filing-guide', 25000, 10],
  ['small-claims', 'can-i-do-it-without-lawyer', 25000, 10],
  ['small-claims', 'complaint-writing-required-documents', 25000, 10],
  ['small-claims', 'full-process-checklist', 15000, 10],
  ['small-claims', 'lending-money-not-returned-lawsuit', 25000, 10],
  ['small-claims', 'payment-order-application-guide', 2500, 6],
  ['small-claims', 'payment-order-application-to-confirmation', 2500, 6],
  ['small-claims', 'small-claims-vs-payment-order-comparison', 2500, 6],
  ['retirement', 'retirement-claim-channel-comparison', 5000, 6],
  ['retirement', 'retirement-pay-labor-report-vs-civil-claim', 25000, 10],
  ['assault', 'assault-criminal-vs-civil-claim', 25000, 10],
  ['defamation', 'defamation-settlement-amount-guide', 50000, 10],
  ['fraud', 'fraud-civil-lawsuit-procedure', 95000, 10],
  ['neighbor-dispute', 'floor-noise-damage-amount-key-cases', 15000, 10],
  ['jeonse', 'jeonse-reverse-gap-tenant-response', 50000, 10],
  ['jeonse', 'deposit-lawsuit-docs', 230000, 15],
  ['sangga', 'commercial-lease-premium-landlord-liability', 230000, 15],
  ['industrial-accident2', 'industrial-accident-civil-damages', 455000, 15],
])('%s / %s 인지액과 송달료 예납액 합산', (domain, slug, stamp, rounds) => {
  const text = guide(slug, domain);
  for (const amount of [stamp, service(rounds), stamp + service(rounds)]) expect(text).toContain(won(amount));
  expect(text).toMatch(/2027년 1월 e-Post/);
});

it('소장과 지급명령의 인지액 감액 기준과 각 예납 횟수를 구분한다', () => {
  const text = guide('small-claims-vs-payment-order');
  expect(text).toContain('최소 1,000원');
  expect(text).toContain(won(25000 + service(10) - 2500 - service(6)));
  for (const [stamp, rounds] of [[25000, 10], [2500, 6]]) {
    expect(text).toContain(won(stamp + service(rounds)));
  }
  expect(guide('used-goods-fraud-small-claims')).toContain('최저액 1,000원');
  expect(guide('small-claims-online-filing-guide')).toContain(won(service(10)));
  expect(guide('small-claims-vs-payment-order-comparison')).not.toContain('12,500원');
  for (const [domain, stamp, rounds] of [
    ['small-claims', 50000, 10], ['jeonse-fraud', 455000, 15], ['traffic-accident', 230000, 15],
  ] as const) {
    expect(JSON.stringify(RICH_GUIDES[domain])).toContain(won(stamp + service(rounds)));
  }
});

it.each([
  'small-claims-faq-guide', 'small-claims-self-filing-guide', 'complaint-to-judgment-full-procedure',
  'unpaid-money-where-to-start', 'can-i-do-it-without-lawyer', 'full-process-checklist',
])('%s에서 제1심 판결서 송달과 항소를 제2심 후의 상고와 구별한다', slug => {
  const text = guide(slug);
  expect(text).toMatch(/판결서.{1,10}송달받은 날부터 2주 이내에 제1심 법원에 항소장/);
  expect(text).toContain('제2심');
});

it('소액사건 절차에서 위험한 기한 및 납부액 안내가 재등장하지 않는다', () => {
  const pages = getSpokePagesByDomain('small-claims');
  expect(pages.length).toBeGreaterThanOrEqual(16);
  for (const { slug } of pages) {
    expect(guide(slug), slug).not.toMatch(/상고만 가능|항소 이유가.{0,10}제한|선고 후 2주 이내에 상고|인지대.{0,12}절반|송달료.{0,15}(?:5,200원|5,640원|52,800원|67,680원|112,800원|5[,~]000~10,000원)|송달 실패 = 지급명령 각하|마지막 독촉일/);
  }
  expect(guide('missing-cause-of-action-leads-to-dismissal')).toContain('고지된 날부터 1주');
  expect(guide('complaint-writing-required-documents')).toContain('부본 3부');
  expect(guide('lending-money-not-returned-lawsuit')).toContain('송달된 다음 날');
  expect(guide('payment-order-application-to-confirmation')).toContain('집행문 없이');
});

it.each([
  ['jeonse', 'landlord-no-contact-after-expiry'],
  ['jeonse', 'lease-registration-order-process'],
  ['traffic-accident', 'traffic-accident-parking-pillar-fault'],
  ['traffic-accident', 'traffic-accident-emergency-vehicle-yield-fail'],
  ['traffic-accident', 'traffic-accident-multi-vehicle-pile-up-fault'],
])('%s / %s에서 3,000만 원을 포함하는 소액사건 기준 확인', (domain, slug) => {
  expect(guide(slug, domain)).toMatch(/3,000만 원 이하.{0,35}소액사건/);
});

it('단순 독촉과 재판상 청구를 구분하고 불법행위 시효의 기산점을 구분한다', () => {
  expect(guide('unpaid-money-where-to-start')).toContain('6개월');
  const assault = JSON.stringify(PROCEDURE_DATA.assault);
  expect(assault).toContain('손해와 가해자를 안 날부터 3년');
  expect(assault).toContain('불법행위를 한 날부터 10년');
  expect(assault).not.toContain('인지·송달료 1/10');
  for (const domain of ['jeonse', 'jeonse-fraud', 'assault', 'small-claims', 'rehabilitation', 'bankruptcy', 'wage', 'dismissal', 'retirement']) {
    const text = JSON.stringify(PROCEDURE_DATA[domain]);
    expect(text, domain).toContain('6개월 내 재판상 청구');
    expect(text, domain).not.toMatch(/시효 중단 효과 놓칠|시효 중단 \+ 협상/);
  }
});

it('보증금 지연손해금은 주택 인도와 실제 소장 송달 시점을 구분한다', () => {
  const text = guide('jeonse-deposit-delay-interest-claim', 'jeonse');
  expect(text).toContain('이행제공');
  expect(text).toContain('송달된 다음 날');
  expect(text).not.toMatch(/자동 5%|5% 자동|3,000만원 이상이면 소송/);
});

it.each([
  ['fraud', 'online-shopping-fraud-refund'],
  ['jeonse', 'deposit-return-notice-template'],
  ['jeonse-fraud', 'jeonse-deposit-not-returned-response'],
])('%s / %s에서 지급명령 이의기간과 심사기간을 구분한다', (domain, slug) => {
  const text = guide(slug, domain);
  expect(text).toContain('송달받은 날부터 2주');
  expect(text).not.toMatch(/피해금액의 0.5%|심리 없이 14일 이내에 결정|2주 내에 발부/);
});
