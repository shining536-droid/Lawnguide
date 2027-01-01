import { topics, rulings, hubUrl, rulingUrl } from '@/lib/guide-series';
import { groupPath, questionDate, questionGroups, questionPages, questionPath } from '@/lib/guide-questions';
import decemberCases from '@/data/guide-series/cases-20261214.json';
import { MetadataRoute } from 'next';
import { DOMAINS } from '@/lib/domains';
import { SPOKE_PAGES } from '@/data/spoke-pages';
import { DOMAIN_LASTMOD, SITE_LASTMOD } from '@/data/sitemap-lastmod-generated';
import { spokeModifiedDate } from '@/lib/spoke-dates';

const baseUrl = 'https://www.lawnguide.co.kr';

// 2026-12-17 질문·관련 글 연결을 수정한 분야 목록에만 적용한다. 개별 글 발행일은 유지한다.
const updatedGuideLinks = new Set([
  'assault', 'bankruptcy', 'child-sex-crime', 'child-support', 'defamation',
  'digital-sex-crime', 'dismissal', 'drug-crime', 'dui', 'industrial-accident1',
  'industrial-accident2', 'jeonse', 'jeonse-fraud', 'neighbor-dispute', 'prostitution',
  'real-estate-auction', 'real-estate-sale', 'rehabilitation', 'retirement', 'sangga',
  'school-violence', 'sex-crime', 'sexual-harassment', 'small-claims', 'unemployment',
]);

// lastmod 정직화: build-time 일괄 날짜 대신 페이지별 실제 발행일(최초 커밋일)을 사용.
// 데이터: web/src/data/sitemap-lastmod-generated.ts (재생성: node scripts/generate-sitemap-lastmod.mjs)
export default function sitemap(): MetadataRoute.Sitemap {
  const home: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      // 홈의 진단 선택지와 대여금 예시를 개편한 날짜. 가이드 수정일과 분리한다.
      lastModified: SITE_LASTMOD > '2026-12-18' ? SITE_LASTMOD : '2026-12-18',
      changeFrequency: 'weekly',
      priority: 1.0,
    },
  ];

  const guide: MetadataRoute.Sitemap = DOMAINS.map((d) => ({
    url: `${baseUrl}/guide/${d.id}`,
    lastModified: [
      DOMAIN_LASTMOD[d.id] ?? SITE_LASTMOD,
      questionGroups.some(g => g.domain === d.id) ? questionDate : '',
      updatedGuideLinks.has(d.id) ? '2026-12-17' : '',
      ['jeonse-fraud', 'retirement', 'small-claims', 'traffic-accident', 'unemployment', 'wage'].includes(d.id) ? '2027-01-01' : '',
    ].sort().pop(),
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

  // 새 해설과 그 목록을 확장한 주제 페이지에만 이번 검토일을 반영한다.
  const updatedTopics = new Set(decemberCases.map(r => r.topic));
  const reviewedPaths = new Set([
    ...decemberCases.map(rulingUrl),
    ...topics.filter(t => updatedTopics.has(t.key)).map(hubUrl),
  ]);
  const seriesPages = [...topics.map(hubUrl), ...rulings.map(rulingUrl)].map(path => ({
    url: baseUrl + path,
    lastModified: reviewedPaths.has(path) ? '2026-12-14' : '2026-12-13',
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));
  const questions = [
    ...questionGroups.map(groupPath),
    ...questionPages.map(({group, question}) => questionPath(group, question)),
  ].map(path => ({
    url: baseUrl + path,
    lastModified: questionDate,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));
  return [...home, ...guide, ...spoke, ...seriesPages, ...questions];
}
