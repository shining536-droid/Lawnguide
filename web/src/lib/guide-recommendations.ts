import type { SpokePage } from '@/data/spoke-pages';
import { hasProcedure, inSameCluster } from './cluster';

type Guide = Pick<SpokePage, 'domain' | 'slug' | 'type' | 'perspective' | 'keyword' | 'questionKeyword'>;

// 분야 이름만으로는 구별하기 어려운 사고 보상·치료 질문을 구분한다.
// 보상 관련 글에 음주운전 행정처분·형사절차가 섞이지 않도록 같은 분야에서 고른다.
const claimTopics = [
  /후유|장해|추가\s*청구/,
  /합의/,
  /치료|통원|입원|진료|병원/,
  /보상|배상|보험금|위자료|손해액|휴업손해/,
];
function topics(page: Guide) {
  if (page.domain !== 'traffic-accident') return [];
  const title = page.keyword + ' ' + (page.questionKeyword || '');
  return claimTopics.filter((re) => re.test(title));
}

// 이미 합의한 독자에게 추가 치료비, 증상 발현 시점, 장해 판정과 합의서 검토를 나눠 보여 준다.
const afterSettlement = [
  'traffic-accident-aftereffect-treatment-claim',
  'traffic-accident-hospital-discharge-symptom',
  'traffic-accident-permanent-disability-grade-classification-insurance-claim-track',
  'traffic-settlement-agreement-checklist',
  'settlement-vs-lawsuit-comparison',
];

// 기존 순위가 배포 때마다 바뀌지 않도록 동일한 해시를 유지한다.
function tieBreak(a: string, b: string) {
  let h = 2166136261;
  for (const ch of `${a}|${b}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h % 1000) / 2000;
}

export function recommendGuides<T extends Guide>(page: T, sameDomain: readonly T[], all: readonly T[]) {
  const focus = topics(page);
  const same = sameDomain.filter((p) => p.slug !== page.slug);
  const cross = focus.length ? [] : all.filter((p) => inSameCluster(page.domain, p.domain));
  const rank = (pool: T[]) => pool.map((p) => {
    let score = tieBreak(page.slug, p.slug);
    if (p.type === page.type) score += 1;
    if (p.perspective && p.perspective === page.perspective) score += 1;
    if (hasProcedure(p.domain)) score += 0.5;
    if (focus.length) {
      const title = p.keyword + ' ' + (p.questionKeyword || '');
      for (const re of focus) if (re.test(title)) score += 3;
    }
    return { page: p, score };
  }).sort((a, b) => b.score - a.score).map((v) => v.page);

  const ordered = rank(same);
  if (page.domain === 'traffic-accident' && page.slug === 'traffic-accident-post-settlement-additional-claim') {
    const position = (p: T) => {
      const index = afterSettlement.indexOf(p.slug);
      return index < 0 ? afterSettlement.length : index;
    };
    ordered.sort((a, b) => position(a) - position(b));
  }
  const crossDomainTop2 = rank(cross).slice(0, 2);
  const count = 5 - crossDomainTop2.length;
  return {
    sameDomainTop: ordered.slice(0, count),
    crossDomainTop2,
    sameDomainRest: ordered.slice(count),
  };
}
