import groups from '@/data/guide-series/questions-20261214.json';
import { rulings, rulingUrl } from './guide-series';

export const questionDate = '2026-12-14';
export const questionGroups = groups;
export type Group = typeof groups[number];
export type Question = Group['questions'][number];
export const groupPath = (group: Group) => `/guide/${group.domain}/topics/${group.key}`;
export const questionPath = (group: Group, q: Question) => `/guide/${group.domain}/questions/${q.key}`;
export const questionPages = groups.flatMap(group => group.questions.map(question => ({group, question})));

export function findGroup(domain: string, key: string) {
  return groups.find(g => g.domain === domain && g.key === key);
}

// 기존 추천 풀을 건드리지 않고 같은 원문을 검토한 해설만 연결한다.
export function caseLinks(group: Group) {
  return rulings.filter(r => r.domain === group.domain && group.judgments.some(j => j.ref === r.ref))
    .map(r => ({href: rulingUrl(r), title: r.title}));
}
