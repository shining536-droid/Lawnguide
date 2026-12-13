import { topics, rulings, hubUrl, rulingUrl } from '@/lib/guide-series';
import { MetadataRoute } from 'next';
import { DOMAINS } from '@/lib/domains';
import { SPOKE_PAGES } from '@/data/spoke-pages';
import { DOMAIN_LASTMOD, SITE_LASTMOD } from '@/data/sitemap-lastmod-generated';
import { spokeModifiedDate } from '@/lib/spoke-dates';

const baseUrl = 'https://www.lawnguide.co.kr';

// lastmod 정직화: build-time 일괄 날짜 대신 페이지별 실제 발행일(최초 커밋일)을 사용.
// 데이터: web/src/data/sitemap-lastmod-generated.ts (재생성: node scripts/generate-sitemap-lastmod.mjs)
export default function sitemap(): MetadataRoute.Sitemap {
  const home: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: SITE_LASTMOD,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
  ];

  const guide: MetadataRoute.Sitemap = DOMAINS.map((d) => ({
    url: `${baseUrl}/guide/${d.id}`,
    lastModified: DOMAIN_LASTMOD[d.id] ?? SITE_LASTMOD,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const spoke: MetadataRoute.Sitemap = SPOKE_PAGES.map((p) => ({
    url: `${baseUrl}/guide/${p.domain}/${p.slug}`,
    // 실질 수정일 = max(본문 수정 SPOKE_MODIFIED, 공용 절차블록 변경 PROCEDURE_BLOCK_MODIFIED) > 발행일. JSON-LD dateModified 와 같은 함수 (web/src/lib/spoke-dates.ts, 2026-12-01)
    lastModified: spokeModifiedDate(p.slug, p.domain) ?? SITE_LASTMOD,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const seriesPages = [...topics.map(hubUrl), ...rulings.map(rulingUrl)].map(path => ({
    url: baseUrl + path,
    lastModified: '2026-12-13',
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));
  return [...home, ...guide, ...spoke, ...seriesPages];
}
