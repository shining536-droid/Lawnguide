import decemberRevisions from '@/data/reviewed-dec14.json';
import articleRevisions from '@/data/reviewed-six.json';
import wageRevisions from '@/data/reviewed-wages.json';
import type { SpokePage } from '@/data/spoke-pages';
import evidence from '@/data/guide-evidence.json';

const entries = new Map(Object.entries(evidence));

// 원문에 다른 사례가 추가되거나 인용 사건이 바뀌면 이전 검토 결과를 덮어쓰지 않는다.
export function checkedEvidence(page: SpokePage) {
  const reviewed = entries.get(`/guide/${page.domain}/${page.slug}`);
  if (!reviewed) return undefined;
  // 여러 사례를 함께 정정한 글은 개수와 순서, 기존 제목이 모두 일치할 때만 표시한다.
  const original = reviewed.original;
  if (Array.isArray(original)) {
    return original.length > 1 && page.cases.length === original.length &&
      original.every((title, i) => page.cases[i].title === title) ? reviewed : undefined;
  }
  if (page.cases.length !== 1 || !original) return undefined;
  const {title, summary, takeaway} = page.cases[0];
  return [title, summary, takeaway].some(text => text.includes(original)) ? reviewed : undefined;
}

const revisions = new Map<string, Partial<SpokePage>>(Object.entries({ ...articleRevisions, ...decemberRevisions }));
const wages = new Map(Object.entries(wageRevisions));

export function reviewedText(page: SpokePage): SpokePage {
  const href = `/guide/${page.domain}/${page.slug}`;
  const revision = revisions.get(href);
  if (revision && checkedEvidence(page)) return { ...page, ...revision };
  const wage = wages.get(href);
  if (wage) return { ...page, ...wage };
  if (href === '/guide/unemployment/unemployment-maternity-voluntary-quit' && page.sections[1]?.content.includes('2018두47264')) {
    const sections = page.sections.slice();
    sections[1] = {"title": "육아휴직급여 신청 기한과 예외", "content": "<p><a href=\"https://www.law.go.kr/법령/고용보험법/제70조\">고용보험법 제70조</a>에 따르면 육아휴직급여 신청은 원칙적으로 육아휴직이 끝난 날 이후 12개월 이내에 해야 합니다. 대통령령으로 정한 사유로 그 기간에 신청할 수 없었다면 그 사유가 끝난 후 30일 이내에 신청해야 합니다.</p><p>육아휴직 종료일과 이직일은 다를 수 있습니다. 구직급여 수급기간과 육아휴직급여 신청 기한을 따로 확인하세요.</p>"};
    return { ...page, sections };
  }
  return page;
}

// 여러 사례 중 일부만 검토한 경우, 제목과 순서가 일치한 뒤에만 나머지를 표시한다.
export function remainingCases(page: SpokePage, review = checkedEvidence(page)) {
  if (!review) return page.cases;
  if ('keepIndex' in review && typeof review.keepIndex === 'number') {
    return page.cases.filter((_, index) => index === review.keepIndex);
  }
  return [];
}
