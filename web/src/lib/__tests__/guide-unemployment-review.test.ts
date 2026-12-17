// @vitest-environment node
import { expect, it } from 'vitest';
import { getSpokePage } from '@/data/spoke-pages';
import { reviewedText } from '@/lib/guide-evidence';

const correction = 'unemployment-contract-expiry-nonrenewal-just-cause-track';
const renewal = 'unemployment-contract-expiry-renewal-refusal-allowance-track';

it.each([correction, renewal])('%s의 심사와 재심사 기산일을 구분한다', slug => {
  const page = reviewedText(getSpokePage('unemployment', slug)!);
  const sections = page.sections.map(section => section.content).join(' ');
  const answers = page.faq.map(entry => entry.answer).join(' ');
  expect(sections + answers).not.toMatch(/처분일(?:로?부터)?\s*90일/);
  expect(sections).toContain('처분이 있음을 안 날부터 90일 이내');
  expect(answers).toContain('처분이 있음을 안 날부터 90일 이내');
  expect(answers).toMatch(/결정이 있음을 안 날부터 90일 이내에 재심사/);
  expect(answers).toContain('고용보험법 제87조 제2항');
});

it('계약 갱신 거절 안내에서 수급 요건과 구직급여일액의 근거를 구분한다', () => {
  const page = reviewedText(getSpokePage('unemployment', renewal)!);
  expect(page.intro).toContain('제40조는 구직급여 수급요건');
  const sections = page.sections.map(section => section.content).join(' ');
  expect(sections).toMatch(/기초일액[^<]*고용보험법 제45조·제46조/);
});
