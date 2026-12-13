import type { SpokePage } from '@/data/spoke-pages';
import evidence from '@/data/guide-evidence.json';

const entries = new Map(Object.entries(evidence));

// 원문에 다른 사례가 추가되거나 인용 사건이 바뀌면 이전 검토 결과를 덮어쓰지 않는다.
export function checkedEvidence(page: SpokePage) {
  const reviewed = entries.get(`/guide/${page.domain}/${page.slug}`);
  if (!reviewed || page.cases.length !== 1) return undefined;
  const {title, summary, takeaway} = page.cases[0];
  return [title, summary, takeaway].some(text => text.includes(reviewed.original)) ? reviewed : undefined;
}
