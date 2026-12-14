import { describe, it, expect } from 'vitest';
import { articles, topics, rulings, shortAnswers, discovery, hubUrl, rulingUrl, applyCitationReview } from '../guide-series';
import decemberCases from '@/data/guide-series/cases-20261214.json';
import additions from '@/data/guide-series/part-3.json';
import corrections from '@/data/guide-series/citations.json';
import { SPOKE_PAGES } from '@/data/spoke-pages';

const paths = new Map(SPOKE_PAGES.map(p => ['/guide/'+p.domain+'/'+p.slug, p] as const));

describe('주제별 안내와 판결 해설', () => {
  it('기존 URL을 보존하고 새 허브와 해설을 중복 없이 구분한다', () => {
    const added = [...topics.map(hubUrl), ...rulings.map(rulingUrl)];
    expect(new Set(added).size).toBe(added.length);
    expect(added.every(path => !paths.has(path))).toBe(true);
    expect(topics.length).toBeGreaterThanOrEqual(10);
    expect(rulings.length).toBeGreaterThanOrEqual(10);
  });

  it('각 허브에서 열 편의 실재하는 글로 가고, 각 글에서 같은 주제의 다른 글과 허브로 돌아온다', () => {
    expect(articles.size).toBe(topics.length * 10);
    for (const t of topics) {
      const cluster = t.sections.flatMap(s => s.links.map(l => l.href));
      expect(new Set(cluster).size).toBe(10);
      for (const href of cluster) {
        const page = paths.get(href);
        expect(page?.domain).toBe(t.domain);
        expect(page?.sections.length).toBeGreaterThanOrEqual(2);
        const {links} = discovery(href);
        expect(links[0].href).not.toBe(href);
        expect(cluster).toContain(links[0].href);
        expect(links[1].href).toBe(hubUrl(t));
      }
    }
  });

  it('질문은 실제 글마다 하나이고 공식 근거와 짧은 답변이 있다', () => {
    expect(new Set(shortAnswers.map(a=>a.href)).size).toBe(shortAnswers.length);
    expect(shortAnswers.length).toBeGreaterThanOrEqual(30);
    for (const a of shortAnswers) {
      expect(paths.has(a.href)).toBe(true);
      expect(a.question.endsWith('?')).toBe(true);
      expect(a.answer.length).toBeGreaterThan(65);
      expect(['www.law.go.kr','accident.knia.or.kr']).toContain(new URL(a.url).hostname);
    }
  });

  it('각 판례는 원문과 증거 목록을 포함하고 같은 분야의 두 글에 연결된다', () => {
    expect(new Set(rulings.map(r=>r.ref)).size).toBe(rulings.length);
    for (const r of rulings) {
      expect(r.ref).toMatch(/^https:\/\/www\.law\.go\.kr\/LSW\/precInfoP\.do\?precSeq=\d+$/);
      expect(topics.some(t=>t.key===r.topic && t.domain===r.domain)).toBe(true);
      expect(r.evidence.length).toBeGreaterThanOrEqual(3);
      expect(new Set(r.links).size).toBe(2);
      for (const href of r.links) expect(articles.get(href)?.topic.domain).toBe(r.domain);
      for (const text of [r.story,r.decision,r.caution]) expect(text.length).toBeGreaterThan(60);
    }
  });

  it('3차 해설은 각 세부 주제와 일대일로 연결하고 질문과 추천도 같은 주제 안에 둔다', () => {
    expect(additions.groups).toHaveLength(20);
    expect(additions.answers).toHaveLength(50);
    expect(additions.cases).toHaveLength(20);
    expect(new Set(topics.map(t => t.key)).size).toBe(topics.length);
    for (const t of additions.groups) {
      const selected = additions.cases.filter(r => r.topic === t.key);
      expect(selected).toHaveLength(1);
      expect(selected[0].links.every(u => articles.get(u)?.topic.key === t.key)).toBe(true);
      for (const section of t.sections) {
        const local = section.links.map(l => l.href);
        expect(section.links.every(l => local.includes(l.peer))).toBe(true);
      }
    }
    for (const a of additions.answers) {
      expect(discovery(a.href).answer).toEqual(a);
      expect(additions.groups.some(t => articles.get(a.href)?.topic.key === t.key)).toBe(true);
    }
    for (const r of additions.cases) {
      expect(r.kind).toBe(/[스으]/.test(r.number) ? '결정' : '판결');
    }
  });

  it('12월 14일 판례 30편은 서로 다른 사건을 다루고 각각 같은 주제의 글 두 편을 연결한다', () => {
    expect(decemberCases).toHaveLength(30);
    expect(rulings).toEqual(expect.arrayContaining(decemberCases));
    for (const field of ['number', 'key', 'title'] as const) {
      expect(new Set(rulings.map(r => r[field])).size).toBe(rulings.length);
    }
    for (const r of decemberCases) {
      expect(r.kind).toBe(/[마그스]/.test(r.number) ? '결정' : '판결');
      expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(r.title.endsWith('?')).toBe(true);
      expect(r.links.every(u => articles.get(u)?.topic.key === r.topic)).toBe(true);
      expect(r.answer.length).toBeGreaterThan(45);
    }
  });

  it('잘못 인용된 사례를 보호 목록에 따라 제외하거나 공식 판결로 교체하고 원본을 변경하지 않는다', () => {
    for (const [url,c] of Object.entries(corrections)) {
      const page = paths.get(url)!;
      const edited = applyCitationReview(page);
      expect(page.cases[0].title).toBe(c.originalTitle);
      if (!c.ruling) expect(edited.cases).toEqual([]);
      else {
        const ruling = rulings.find(r=>r.key===c.ruling)!;
        expect(edited.cases[0].title).toContain(ruling.number);
        expect(edited.sources?.some(s=>s.url===ruling.ref)).toBe(true);
      }
      const changed = {...page, cases:[{...page.cases[0],title:'새 사건'}]};
      expect(applyCitationReview(changed)).toBe(changed);
    }
  });
});
