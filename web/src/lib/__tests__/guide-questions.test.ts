import { describe, expect, it } from 'vitest';
import { topics, hubUrl } from '../guide-series';
import { caseLinks, findGroup, groupPath, questionGroups, questionPages, questionPath } from '../guide-questions';
import { getDomainMeta } from '../domains';

describe('상황별 질문과 세부 주제', () => {
  it('20개 주제를 기존 주제와 분리하고 서로 다른 질문을 다섯 개씩 연결한다', () => {
    const paths = new Set(topics.map(hubUrl));
    const titles = new Set<string>();
    expect(questionGroups).toHaveLength(20);
    expect(questionPages).toHaveLength(100);
    for (const g of questionGroups) {
      expect(getDomainMeta(g.domain)).toBeTruthy();
      expect(findGroup(g.domain,g.key)).toBe(g);
      expect(findGroup('nonexistent',g.key)).toBeUndefined();
      expect(g.questions).toHaveLength(5);
      for (const item of [g, ...g.questions]) {
        const path = 'questions' in item ? groupPath(g) : questionPath(g,item);
        expect(path).toMatch(/^\/guide\/[a-z0-9-]+\/(questions|topics)\/[a-z0-9-]+$/);
        expect(paths.has(path)).toBe(false);
        paths.add(path);
        const norm = item.title.replace(/[^가-힣0-9a-z]/gi,'');
        expect(titles.has(norm)).toBe(false);
        titles.add(norm);
      }
    }
  });

  it('조문과 판결 원문만 인용하고 같은 사건의 기존 해설과 연결한다', () => {
    const seen = new Set<string>();
    for (const g of questionGroups) {
      expect(g.laws.length).toBeGreaterThan(0);
      expect(g.judgments.length).toBeGreaterThan(0);
      for (const ref of g.laws) expect(ref.ref).toMatch(/^https:\/\/www\.law\.go\.kr\/법령\/[^/]+\/제\d+조(의\d+)?$/);
      for (const ref of g.judgments) {
        expect(ref.ref).toMatch(/^https:\/\/www\.law\.go\.kr\/LSW\/precInfoP\.do\?precSeq=\d+$/);
        seen.add(ref.ref);
      }
      if (g.domain !== 'assault') expect(caseLinks(g).length).toBeGreaterThan(0);
      for (const c of caseLinks(g)) expect(c.href.startsWith('/guide/'+g.domain+'/cases/')).toBe(true);
    }
    expect(seen.size).toBe(21);
  });

  it('각 질문에 서로 다른 답변, 예시, 확인 자료를 둔다', () => {
    for (const key of ['answer','example','action','intent'] as const) {
      const values = questionPages.map(({question})=>question[key].trim());
      expect(new Set(values).size).toBe(values.length);
      expect(values.every(Boolean)).toBe(true);
    }
  });
});
