import { describe, expect, it } from 'vitest';
import { SPOKE_PAGES } from '@/data/spoke-pages';
import evidence from '@/data/guide-evidence.json';
import { checkedEvidence, reviewedText } from '../guide-evidence';
import { applyCitationReview } from '../guide-series';

const pages = new Map<string, typeof SPOKE_PAGES[number]>(
  SPOKE_PAGES.map(p => [`/guide/${p.domain}/${p.slug}`, applyCitationReview(reviewedText(p))]),
);

describe('검토한 판결과 조문을 해당 글에만 표시한다', () => {
  it('복수 사례에 대한 정정은 순서와 제목, 개수가 같을 때만 적용한다', () => {
    const groups = Object.entries(evidence).filter(([, e]) => Array.isArray(e.original));
    expect(groups.length).toBeGreaterThanOrEqual(4);
    for (const [path, e] of groups) {
      const p = pages.get(path)!;
      expect(checkedEvidence(p), path).toEqual(e);
      const changed = p.cases.map((c, i) => i ? { ...c, title: '다른 사건' } : c);
      for (const cases of [changed, [...p.cases].reverse(), p.cases.slice(1), [...p.cases, ...p.cases]]) {
        expect(checkedEvidence({ ...p, cases }), path).toBeUndefined();
      }
    }
  });

  it('공무원 가입신청 판결을 일반 구직급여의 근거로 사용하지 않는다', () => {
    for (const p of Array.from(pages.values())) {
      const e = checkedEvidence(p);
      const display = JSON.stringify([p.intro, p.sections, p.faq, e ? [e.label, e.summary, e.note] : p.cases]);
      if (display.includes('2018두63235')) {
        expect(p.slug).toBe('unemployment-fixed-term-public-official-insurance-enrollment-period-track');
        expect(e?.url).toContain('precSeq=233061');
      }
    }
  });

  it('계약 만료와 기간제법 적용 기준, 구직급여 수급기간을 구분한다', () => {
    for (const slug of ['unemployment-contract-end-no-renewal', 'contract-expiry-unemployment-benefit']) {
      const p = pages.get('/guide/unemployment/' + slug)!;
      const text = JSON.stringify([p.sections, p.faq]);
      expect(text).toContain('2년을 초과');
      expect(text).toContain('정확히 2년');
      expect(text).toContain('예외');
      expect(text).toContain('피보험 단위기간');
      expect(text).toContain('이직일 다음 날부터 12개월');
      expect(text).toContain('/chat?domain=unemployment');
      expect(p.sources?.some(s => s.label === '기간제법 제4조')).toBe(true);
    }
  });

  it('구법상 파견 판결과 현행 직접고용 의무를 구분한다', () => {
    const p = pages.get('/guide/retirement/retirement-dispatch-worker-employer')!;
    expect(checkedEvidence(p)?.url).toContain('precSeq=241219');
    expect(checkedEvidence(p)?.note).toContain('구법');
    expect(p.sections[1].content).toContain('직접 고용할 의무');
  });
});
