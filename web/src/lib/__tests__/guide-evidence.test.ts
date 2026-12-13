import { describe, expect, it } from 'vitest';
import { SPOKE_PAGES, type SpokePage } from '@/data/spoke-pages';
import evidence from '@/data/guide-evidence.json';
import { checkedEvidence, remainingCases } from '../guide-evidence';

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
