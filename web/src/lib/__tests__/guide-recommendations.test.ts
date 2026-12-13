import { describe, expect, it } from 'vitest';
import { inSameCluster } from '../cluster';
import { recommendGuides } from '../guide-recommendations';

const accident = 'traffic-accident';
const guide = (domain: string, slug: string, keyword: string = slug) => ({
  domain, slug, keyword, type: 'procedure', perspective: 'victim',
});
const others = [guide('dui', 'license'), guide('dui', 'refusal'), guide('drug-crime', 'investigation')];
const claims = [
  guide(accident, 'fees', '추가 치료비'),
  guide(accident, 'agreement', '합의서'),
  guide(accident, 'injury', '후유장해'),
  guide(accident, 'expenses', '통원치료'),
  guide(accident, 'late-effects', '후유증 추가 청구'),
  guide(accident, 'collision', '신호 위반'),
];

describe('가이드 관련 글', () => {
  it.each([accident, 'dui'])('마약 수사는 %s에서 양방향으로 제외', (domain) => {
    expect(inSameCluster(domain, 'drug-crime')).toBe(false);
    expect(inSameCluster('drug-crime', domain)).toBe(false);
  });

  it('버튼 배치와 무관하게 보상 질문은 같은 분야에서 다섯 편을 고른다', () => {
    const page = { ...guide(accident, 'claim'), questionKeyword: '합의 뒤 후유증으로 치료를 받았어요' };
    const same = [page, ...claims];
    const all = [...same, ...others];
    const rec = recommendGuides(page, same, all);
    expect(rec.crossDomainTop2).toHaveLength(0);
    expect(rec.sameDomainTop).toHaveLength(5);
    expect(rec.sameDomainRest).toEqual([claims[5]]);
    expect(new Set([...rec.sameDomainTop, ...rec.sameDomainRest])).toEqual(new Set(claims));
    expect(recommendGuides(page, same, all)).toEqual(rec);
  });

  it('선별한 글이 없어도 없는 주소를 만들지 않고 실제 글로 채운다', () => {
    const page = guide(accident, 'traffic-accident-post-settlement-additional-claim', '합의 후 후유증');
    const treatment = guide(accident, 'traffic-accident-aftereffect-treatment-claim', '추가 치료비');
    const same = [page, ...claims, treatment];
    const rec = recommendGuides(page, same, [...same, ...others]);
    expect(rec.sameDomainTop[0]).toBe(treatment);
    expect(rec.sameDomainTop).toHaveLength(5);
    expect(new Set([...rec.sameDomainTop, ...rec.sameDomainRest])).toEqual(new Set([...claims, treatment]));
  });

  it('다른 분야의 교차 추천 두 자리와 더보기 목록을 보존한다', () => {
    const page = guide('wage', 'base');
    const same = [page, ...claims.map((p) => guide('wage', p.slug))];
    const cross = [guide('dismissal', 'a'), guide('retirement', 'b')];
    const rec = recommendGuides(page, same, [...same, ...others, ...cross]);
    expect(rec.sameDomainTop).toHaveLength(3);
    expect(rec.sameDomainRest).toHaveLength(3);
    expect(new Set(rec.crossDomainTop2)).toEqual(new Set(cross));
  });
});
