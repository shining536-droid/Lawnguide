import { describe, expect, it } from 'vitest';
import { SPOKE_PAGES, type SpokePage } from '@/data/spoke-pages';
import decemberRevisions from '@/data/reviewed-dec14.json';
import { rulings, rulingUrl } from '../guide-series';
import evidence from '@/data/guide-evidence.json';
import { checkedEvidence, remainingCases, reviewedText } from '../guide-evidence';

const pages = new Map<string, SpokePage>(SPOKE_PAGES.map(p => [`/guide/${p.domain}/${p.slug}`, p] as const));

describe('법령과 판결 출처 검토', () => {
  it('검토한 모든 주소에 해당 사건과 공식 근거가 연결되어 있다', () => {
    expect(Object.keys(evidence).length).toBeGreaterThanOrEqual(146);
    for (const [path, entry] of Object.entries(evidence)) {
      const page = pages.get(path)!;
      expect(page, path).toBeDefined();
      expect(checkedEvidence(page), path).toEqual(entry);
      expect(new URL(entry.url).origin).toEqual('https://www.law.go.kr');
      expect(entry.note.trim().length).toBeGreaterThan(30);
      expect(entry.label.trim()).toBeTruthy();
      if (entry.summary) expect(entry.label).toContain('대법원');
    }
  });

  it('사건을 교체하거나 여러 사례를 수록한 경우 이전 검토로 덮어쓰지 않는다', () => {
    const page = pages.get(Object.keys(evidence)[0])!;
    const changed: SpokePage = {
      ...page, cases: [{ ...page.cases[0], title: '새 사례', summary: '사실관계', takeaway: '판단' }],
    };
    expect(checkedEvidence(changed)).toBeUndefined();
    expect(checkedEvidence({ ...page, cases: [...page.cases, ...changed.cases] })).toBeUndefined();
    expect(checkedEvidence({ ...page, cases: [] })).toBeUndefined();
  });

  it('부분 정정에서는 검토한 카드만 바꾸고 순서가 달라지면 적용하지 않는다', () => {
    for (const [path, entry] of Object.entries(evidence)) {
      if (!('keepIndex' in entry)) continue;
      const page = pages.get(path)!;
      expect(remainingCases(page)).toEqual([page.cases[1]]);
      const changed = { ...page, cases: [...page.cases].reverse() };
      expect(remainingCases(changed)).toEqual(changed.cases);
    }
  });

  it('시말서 사건에서 대법원이 파기한 원심의 결론을 구분한다', () => {
    const entry = Object.values(evidence).find(e => e.label.includes('94누13053'));
    expect(entry?.summary).toContain('원심판결을 파기');
  });
});

it.each([
  [
    "/guide/unemployment/unemployment-wage-cut-10percent-quit",
    "2022두58193",
    "고용보험법 시행규칙 제101조 제2항 및 별표 2"
  ],
  [
    "/guide/dismissal/dismissal-priority-rehire-after-layoff-discrimination-track",
    "2020다267491",
    "대법원 2020. 11. 26. 선고 2016다13437 판결"
  ],
  [
    "/guide/traffic-accident/traffic-accident-truck-cargo-unload-injury-track",
    "2017다289538",
    "대법원 2009. 4. 9. 선고 2008다93629 판결"
  ],
  [
    "/guide/inheritance/inheritance-family-dispute-mediation",
    "2013다61381",
    "민법 제1013조"
  ],
  [
    "/guide/wage/wage-piece-rate-pay-minimum-wage-floor-track",
    "2018다287287",
    "최저임금법 시행령 제5조"
  ],
  [
    "/guide/fraud/fraud-airbnb-fake-listing-deposit-track",
    "2018도7172",
    "형법 제347조"
  ]
])('정정한 본문과 근거를 함께 유지한다 %s', (href, oldNumber, label) => {
  const original = pages.get(href)!;
  const page = reviewedText(original);
  const changed = { ...original, cases: [] };
  expect(reviewedText(changed)).toBe(changed);
  expect(page.cta).toEqual(original.cta);
  expect(page.internalLinks).toEqual(original.internalLinks);
  expect(page.meta.title).toBe(original.meta.title);
  expect(page.reviewedAt).toBe('2026-12-14');
  expect(checkedEvidence(page)?.label).toBe(label);
  expect(remainingCases(page)).toHaveLength(0);
  const visible = JSON.stringify({ ...page, cases: remainingCases(page) });
  expect(visible).not.toContain(oldNumber);
  expect(visible).not.toMatch(/2016다249190|제101조의2/);
  expect(page.faq.length).toBeGreaterThanOrEqual(5);
  expect(page.sources?.length).toBeGreaterThan(0);
  expect(page.sections.some(s => s.content.includes('href="' + page.cta.link + '"'))).toBe(true);
});

describe('12월 14일 인용 정정과 검색어 보강', () => {
  const revisions = Object.keys(decemberRevisions);
  const caseUrls = new Set(rulings.map(rulingUrl));

  it('기존 주소 20개에만 적용하고 원문이 바뀌면 검토본을 덮어쓰지 않는다', () => {
    expect(revisions).toHaveLength(20);
    for (const href of revisions) {
      const original = pages.get(href)!;
      const page = reviewedText(original);
      expect(page, href).not.toBe(original);
      expect(page.reviewedAt).toBe('2026-12-14');
      expect(page.internalLinks).toEqual(original.internalLinks);
      expect(checkedEvidence(page)).toBeDefined();
      expect(remainingCases(page)).toHaveLength(0);
      expect(page.sources?.length).toBeGreaterThan(0);
      expect(page.sections.length).toBeGreaterThanOrEqual(3);
      expect(page.faq.length).toBeGreaterThanOrEqual(2);
      expect(page.cta.link).toMatch(/^\/(chat\?domain=|diagnosis\/)/);
      for (const section of page.sections) {
        for (const link of section.links ?? []) expect(caseUrls.has(link.href)).toBe(true);
      }
      const changed = { ...original, cases: [] };
      expect(reviewedText(changed)).toBe(changed);
    }
  });

  it('검색 질문 8개에는 새 제목과 후속 질문, 관련 판례에 대한 연결을 둔다', () => {
    const answers = revisions.filter(href => 'keyword' in decemberRevisions[href as keyof typeof decemberRevisions]);
    expect(answers).toHaveLength(8);
    for (const href of answers) {
      const page = reviewedText(pages.get(href)!);
      expect(page.keyword.endsWith('?')).toBe(true);
      expect(page.faq.length).toBeGreaterThanOrEqual(5);
      expect(page.sections.some(s => s.links?.some(link => caseUrls.has(link.href)))).toBe(true);
    }
  });
});
