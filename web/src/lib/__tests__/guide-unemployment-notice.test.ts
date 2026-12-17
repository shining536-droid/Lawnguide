// @vitest-environment node
import { expect, it } from 'vitest';
import { getSpokePage } from '@/data/spoke-pages';
import { checkedEvidence, reviewedText } from '@/lib/guide-evidence';
import { applyCitationReview } from '@/lib/guide-series';

const routes = {
  'recommended-resignation-unemployment-benefit': 'benefit',
  'unemployment-after-childcare-leave-eligibility': 'benefit',
  'unemployment-benefit-rejection-appeal-procedure': 'insurance',
  'unemployment-childcare-leave-benefit-denial-appeal-procedure-track': 'parental',
  'unemployment-disabled-family-care': 'benefit',
  'unemployment-employer-no-closure-report-de-facto-shutdown': 'insurance',
  'unemployment-family-business-eligibility': 'insurance',
  'unemployment-fraudulent-recovery-penalty': 'benefit',
  'unemployment-pension-suspension-law-change-resignation-track': 'benefit',
  'unemployment-recurring-illness-extension-treatment-track': 'benefit',
  'unemployment-self-employed-closure-eligibility': 'benefit',
  'unemployment-self-employed-voluntary-insured-closure': 'benefit',
  'unemployment-separation-code-recommendation-to-voluntary-correction': 'insurance',
  'unemployment-separation-confirmation-dispute': 'insurance',
  'unemployment-wage-unpaid-30percent-quit': 'benefit',
  'unemployment-wrongful-denial-appeal-procedure': 'benefit',
};

function guide(slug: string) {
  return applyCitationReview(reviewedText(getSpokePage('unemployment', slug)!));
}

it.each(Object.entries(routes))('%s에서 심사·재심사의 대상, 청구 기관, 기산일을 구분한다', (slug, route) => {
  const p = guide(slug);
  const body = p.sections.map(s => s.content).join(' ');
  const answers = p.faq.map(entry => entry.answer).join(' ');
  const visible = [p.meta.title, p.meta.description, p.intro, body, answers].join(' ');
  expect(visible).not.toMatch(/(?:처분일|통지일|결정일)(?:로?부터)?\s*90일|90일 시효|90일 연장 신청|14일 신청 절차|이직일로부터 1년/);
  for (const part of [body, answers]) {
    expect(part).toContain('처분이 있음을 안 날부터 90일 이내');
    expect(part).toContain('고용센터를 거쳐 고용보험심사관에게');
    expect(part).toContain('결정이 있음을 안 날부터 90일 이내에 고용보험심사위원회에 재심사');
    if (route === 'insurance') expect(part).toContain('확인이 있음을 안 날부터 90일 이내에 근로복지공단');
    if (route === 'parental') expect(part).toContain('육아휴직급여 부지급 처분');
  }
  expect(p.sources?.map(x => x.label)).toEqual(expect.arrayContaining(['고용보험법 제87조', '고용보험법 제90조']));
  expect(JSON.stringify(p.cases)).not.toMatch(/2018두63235|2023다54914/);
  if (p.cases.length) expect(checkedEvidence(p)).toBeDefined();
});

it('수급기간 연기와 상병급여 청구의 기한을 따로 설명한다', () => {
  const p = guide('unemployment-recurring-illness-extension-treatment-track');
  expect(p.meta.title).not.toContain('90일');
  const s = p.sections.map(x => x.content).join(' ');
  expect(s).toContain('수급기간 연기 신청은 원칙적으로 수급기간 안에');
  expect(s).toMatch(/상병급여 청구서.*14일 이내.*종료 후 30일/);
});

it('육아휴직 기간 전후의 기준기간, 급여 신청일과 이직확인서 발급 기한을 구별한다', () => {
  const text = (slug: string) => JSON.stringify(guide(slug).sections);
  expect(text('unemployment-after-childcare-leave-eligibility')).toMatch(/계속 30일 이상.*최장 3년/);
  expect(text('unemployment-childcare-leave-benefit-denial-appeal-procedure-track')).toContain('휴직이 끝난 날 이후 12개월 이내');
  expect(text('unemployment-separation-confirmation-dispute')).toContain('요청서를 받은 날부터 10일 이내');
  expect(text('unemployment-self-employed-voluntary-insured-closure')).toMatch(/24개월.*1년 이상.*20% 이상 감소/);
});
