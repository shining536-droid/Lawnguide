import { describe, expect, it } from 'vitest';
import { DOMAINS } from '@/lib/domains-client';
import { DOMAINS as serverDomains } from '@/lib/domains';
import { GROUPS, searchGuides } from '@/lib/guide-search';

const find = (q: string) => searchGuides(DOMAINS, q).map(d => d.id);

describe('홈과 가이드의 분야 검색', () => {
  it('서버, 브라우저, 필터의 분야가 일치하고 중복이 없다', () => {
    expect(serverDomains).toEqual(DOMAINS);
    expect(GROUPS.flatMap(g => g.ids).sort()).toEqual(DOMAINS.map(d => d.id).sort());
    expect(GROUPS.find(g => g.id === 'debt')?.ids).toEqual(['small-claims', 'rehabilitation', 'bankruptcy']);
    expect(find('   ')).toHaveLength(DOMAINS.length);
    for (const d of DOMAINS) expect(find(d.name)[0], d.name).toBe(d.id);
  });

  it.each([
    ['사기 당했어요', 'fraud'], ['해고 통보 받았어요', 'dismissal'], ['이혼하고 싶어요', 'divorce'],
    ['월급이 밀려요', 'wage'], ['전세금 못 받겠어요', 'jeonse'], ['교통사고 합의금이 적어요', 'traffic-accident'],
    ['중고거래 사기', 'fraud'], ['중고 거래 사기를 당했어요!', 'fraud'], ['돈을 안 갚아요', 'small-claims'],
    ['친구한테 500만원 빌려줬는데 안 갚아요', 'small-claims'], ['3개월째 월급이 밀리고 있어요', 'wage'],
    ['배우자 외도 증거가 있는데 이혼하고 싶어요', 'divorce'], ['빌려 준 돈', 'small-claims'],
    ['월 급', 'wage'], ['보증금 반환', 'jeonse'], ['전세 사기가 의심돼요', 'jeonse-fraud'],
    ['임금/체불', 'wage'], ['교통사고·합의금', 'traffic-accident'], ['개인회생 신청', 'rehabilitation'],
    ['교통사고 합의금', 'traffic-accident'], ['급여가 밀려요', 'wage'], ['야근수당을 못 받았어요', 'wage'],
    ['디지털 성범죄 피해', 'digital-sex-crime'], ['아동 성범죄 피해', 'child-sex-crime'],
    ['실업급여를 받을 수 있나요?', 'unemployment'], ['전세사기 피해', 'jeonse-fraud'],
    ['성폭행 피해를 입었어요', 'sex-crime'], ['퇴직금을 못 받았어요', 'retirement'],
    ['부동산 매매 계약', 'real-estate-sale'], ['상가 보증금을 못 받았어요', 'sangga'],
    ['음주 운전 면허취소', 'dui'], ['hug', 'jeonse-fraud'], ['ＤＢ', 'retirement'],
  ])('%s → %s', (q, domain) => expect(find(q)[0]).toBe(domain));

  it('짧은 단어가 다른 분야의 용어에 포함될 때 오분류하지 않는다', () => {
    expect(find('실업급여를 신청하려면')).not.toContain('wage');
    expect(find('퇴직급여가 밀렸어요')).not.toContain('wage');
    expect(find('성폭행 피해')).not.toContain('assault');
    expect(find('전세사기가 의심됩니다')).not.toContain('fraud');
    expect(find('성매매 관련')).not.toContain('real-estate-sale');
    expect(find('교통사고 합의금')).not.toContain('assault');
    expect(find('돈을 안 갚아요')).not.toContain('fraud');
    expect(find('해고와 임금체불')).toEqual(expect.arrayContaining(['wage', 'dismissal']));
  });

  it.each(['없는검색어123', '!!!', '·,/', '행정소송', '🙂'])('관련 분야가 없는 %s 검색에 무관한 결과를 만들지 않는다', q => {
    expect(find(q)).toEqual([]);
  });
});
