import type { SpokePage } from '@/data/spoke-pages';
import decemberCases from '@/data/guide-series/cases-20261214.json';
import reviews from '@/data/guide-series/citations.json';
import partThree from '@/data/guide-series/part-3.json';
import partTwo from '@/data/guide-series/part-2.json';
import partOne from '@/data/guide-series/part-1.json';

export const series = [partOne, partTwo, partThree];
export const topics = series.flatMap((p) => p.groups);
export const rulings = [...series.flatMap((p) => p.cases), ...decemberCases];
export const shortAnswers = series.flatMap((p) => p.answers);
export type Topic = typeof topics[number];
export type Ruling = typeof rulings[number];
export const hubUrl = (t: Topic) => `/guide/${t.domain}/topics/${t.key}`;
export const rulingUrl = (r: Ruling) => `/guide/${r.domain}/cases/${r.key}`;
const peers = topics.flatMap(topic => topic.sections.flatMap(s => s.links.map(item => ({...item, topic}))));
export const articles = new Map(peers.map(article => [article.href, article]));
const answers = new Map(shortAnswers.map(answer => [answer.href, answer]));

export function discovery(href: string) {
  const a = articles.get(href);
  const peer = a && articles.get(a.peer);
  const links = a && peer ? [
    {href: peer.href, label: peer.title},
    {href: hubUrl(a.topic), label: a.topic.name + ' 전체 보기'},
  ] : [];
  return { links, answer: answers.get(href) };
}

// 원본은 보존한다. 검토한 특정 인용에만 정정을 적용한다.
const corrections = new Map(Object.entries(reviews));
export function applyCitationReview(page: SpokePage): SpokePage {
  const record = corrections.get(`/guide/${page.domain}/${page.slug}`);
  if (!record || page.cases.length !== 1 || page.cases[0].title !== record.originalTitle) return page;
  if (!record.ruling) return { ...page, cases: [] };
  const r = rulings.find(entry => entry.key === record.ruling);
  if (!r) throw new Error('Missing verified ruling ' + record.ruling);
  const sources = (page.sources || []).filter(s => s.url !== r.ref);
  return {
    ...page,
    cases: [{ title: `대법원 ${r.date.replace(/-/g,'. ')}. 선고 ${r.number}`, summary: r.decision, takeaway: r.caution }],
    sources: [...sources, {label: `대법원 ${r.number} 판결문`, url: r.ref}],
  };
}
