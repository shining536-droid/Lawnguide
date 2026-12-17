// @vitest-environment node
import { expect, it } from 'vitest';
import { SPOKE_PAGES } from '@/data/spoke-pages';
import { reviewedText } from '@/lib/guide-evidence';

it('각 가이드의 검색 제목이 다른 글과 겹치지 않는다', () => {
  const titles = new Map<string, string[]>();
  for (const page of SPOKE_PAGES) {
    const title = reviewedText(page).meta.title.trim().replace(/\s+/g, ' ');
    const path = `/guide/${page.domain}/${page.slug}`;
    const paths = titles.get(title) ?? [];
    paths.push(path);
    titles.set(title, paths);
  }

  const duplicates = Array.from(titles).filter(([, paths]) => paths.length > 1);
  expect(duplicates).toEqual([]);
});
