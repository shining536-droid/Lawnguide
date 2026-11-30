/**
 * 스포크 날짜 정본 (sitemap lastmod 와 JSON-LD datePublished/dateModified 가 같은 함수를 쓴다) — 2026-12-01
 *
 *  datePublished = SPOKE_LASTMOD[slug] (소스파일 최초 커밋일) ?? DOMAIN_LASTMOD[domain]
 *  dateModified  = max(
 *                    SPOKE_MODIFIED[slug]            — 그 문서의 본문이 실제로 고쳐진 날(명시적 기록),
 *                    PROCEDURE_BLOCK_MODIFIED[domain] — 그 도메인 모든 스포크에 렌더되는 공용 절차블록 데이터가 실제로 바뀐 날
 *                  ) ?? datePublished
 *
 *  공용 블록 날짜는 그 도메인에 절차 데이터가 있어 블록이 실제 렌더되는 경우에만 적용한다.
 *  어느 쪽도 없으면 undefined (허위 날짜를 쓰지 않는다).
 */
import { SPOKE_LASTMOD, DOMAIN_LASTMOD } from '@/data/sitemap-lastmod-generated';
import { SPOKE_MODIFIED } from '@/data/spoke-modified-generated';
import { PROCEDURE_BLOCK_MODIFIED } from '@/data/procedure-lastmod-generated';
import { PROCEDURE_DATA } from '@/data/procedure-data-generated';

export function spokePublishedDate(slug: string, domain: string): string | undefined {
  return SPOKE_LASTMOD[slug] ?? DOMAIN_LASTMOD[domain];
}

export function spokeModifiedDate(slug: string, domain: string): string | undefined {
  const own = SPOKE_MODIFIED[slug];
  const rendersBlock = !!PROCEDURE_DATA[domain];
  const shared = rendersBlock ? PROCEDURE_BLOCK_MODIFIED[domain] : undefined;
  const latest = [own, shared].filter((d): d is string => !!d).sort().pop();
  return latest ?? spokePublishedDate(slug, domain);
}
