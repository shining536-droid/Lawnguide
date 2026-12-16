import { checkedEvidence, remainingCases, reviewedText } from '@/lib/guide-evidence';
import { discovery, applyCitationReview } from '@/lib/guide-series';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { isValidDomain, getDomainMeta } from '@/lib/domains';
import { getSpokePage, getSpokePagesByDomain, SPOKE_PAGES } from '@/data/spoke-pages';
import { spokePublishedDate, spokeModifiedDate } from '@/lib/spoke-dates';
import { loadProcedureForDomain } from '@/lib/procedure-data';
import SpokeProcedureBlock from '@/components/SpokeProcedureBlock';
import { recommendGuides } from '@/lib/guide-recommendations';
import CtaButton from '@/components/CtaButton';
import GuideAction from '@/components/GuideAction';
import GuideArticleTracker from '@/components/GuideArticleTracker';
import GuideLawyerAds from '@/components/lawyer/GuideLawyerAds';
import ScrollDepthTracker from '@/components/ScrollDepthTracker';

interface PageProps {
  params: { domain: string; slug: string };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return SPOKE_PAGES.map((p) => ({
    domain: p.domain,
    slug: p.slug,
  }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const source = getSpokePage(params.domain, params.slug);
  if (!source) return {};
  const page = reviewedText(source);
  const domainMeta = getDomainMeta(params.domain);
  return {
    title: page.meta.title,
    description: page.meta.description,
    alternates: {
      canonical: `https://www.lawnguide.co.kr/guide/${params.domain}/${params.slug}`,
    },
    openGraph: {
      title: page.meta.title,
      description: page.meta.description,
      url: `https://www.lawnguide.co.kr/guide/${params.domain}/${params.slug}`,
      siteName: '로앤가이드',
      type: 'article',
    },
  };
}

export default function GuideSpokePage({ params }: PageProps) {
  if (!isValidDomain(params.domain)) notFound();
  const source = getSpokePage(params.domain, params.slug);
  if (!source) notFound();
  const page = applyCitationReview(reviewedText(source));
  const { links, answer } = discovery(`/guide/${params.domain}/${params.slug}`);
  const evidence = checkedEvidence(page);
  const otherCases = remainingCases(page, evidence);
  const split = page.cta.layout === 'split';
  const domainMeta = getDomainMeta(params.domain);
  const { sameDomainTop, crossDomainTop2, sameDomainRest } = recommendGuides(
    page, getSpokePagesByDomain(params.domain), SPOKE_PAGES
  );

  // Structured Data: Article
  // 날짜 정직화 (2026-09-16): 이전에는 전 페이지가 '2026-04-01'/'2026-04-17' 로 하드코딩돼 있었다.
  //   datePublished = 해당 스포크 소스파일의 최초 커밋일(= 발행일). sitemap lastmod 와 같은 정본을 쓴다.
  //   dateModified  = max(본문 수정일 SPOKE_MODIFIED, 도메인 공용 절차블록 변경일 PROCEDURE_BLOCK_MODIFIED), 없으면 발행일과 동일.
  //                   sitemap lastmod 와 같은 함수(web/src/lib/spoke-dates.ts)를 써서 두 값이 항상 일치한다 (2026-12-01).
  //   근거 데이터가 없으면(신규 미커밋 파일 등) 두 필드를 아예 넣지 않는다 — 허위 날짜를 쓰지 않는다.
  const publishedDate = spokePublishedDate(params.slug, params.domain);
  const modifiedDate = spokeModifiedDate(params.slug, params.domain);
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.meta.title.replace(' | 로앤가이드', ''),
    description: page.meta.description,
    url: `https://www.lawnguide.co.kr/guide/${params.domain}/${params.slug}`,
    ...(publishedDate ? { datePublished: publishedDate } : {}),
    ...(modifiedDate ? { dateModified: modifiedDate } : {}),
    author: {
      '@type': 'Organization',
      name: '로앤가이드',
      url: 'https://www.lawnguide.co.kr',
    },
    publisher: {
      '@type': 'Organization',
      name: '로앤가이드',
      url: 'https://www.lawnguide.co.kr',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.lawnguide.co.kr/logo.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://www.lawnguide.co.kr/guide/${params.domain}/${params.slug}`,
    },
    about: {
      '@type': 'Thing',
      name: domainMeta?.name || params.domain,
    },
    inLanguage: 'ko',
  };

  // Structured Data: BreadcrumbList
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: '홈',
        item: 'https://www.lawnguide.co.kr',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: `${domainMeta?.name || params.domain} 안내`,
        item: `https://www.lawnguide.co.kr/guide/${params.domain}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: page.keyword,
        item: `https://www.lawnguide.co.kr/guide/${params.domain}/${params.slug}`,
      },
    ],
  };

  // Structured Data: FAQPage
  const faqJsonLd = page.faq.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faq.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer.replace(/<[^>]*>/g, ''),
      },
    })),
  } : null;

  return (
    <main className="min-h-screen bg-gray-50">
      <GuideArticleTracker domain={page.domain} slug={page.slug} />
      <ScrollDepthTracker pageSlug={page.slug} pageDomain={page.domain} trackGuideLinks={split || links.length > 0} />
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Link href={`/guide/${params.domain}`} className="text-sm text-blue-600 hover:underline mb-2 inline-block">
            ← {domainMeta?.name} 안내
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">{page.keyword}</h1>
          <p className="text-sm text-gray-500 mt-2">{page.type}</p>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-10">
        {answer && (
          <section className="rounded-xl border-l-4 border-teal-600 bg-white p-5 shadow-sm" data-quick-answer>
            <h2 className="break-keep text-xl font-bold leading-snug text-slate-900">{answer.question}</h2>
            <p className="mt-3 leading-7 text-slate-800">{answer.answer}</p>
            <a className="mt-3 inline-block py-2 text-sm font-semibold text-blue-800 underline underline-offset-4"
              href={answer.url} target="_blank" rel="noopener noreferrer">{answer.source} ↗</a>
          </section>
        )}
        {/* Intro */}
        <section className="bg-blue-50 rounded-xl p-5 text-gray-800 leading-relaxed">
          <div dangerouslySetInnerHTML={{ __html: page.intro }} />
        </section>

        {/* Timeline Box - 해결 순서 한눈에 보기 */}
        {page.timelineSteps && page.timelineSteps.length > 0 && (
          <section className="bg-gray-100 rounded-xl p-5">
            <p className="text-sm font-semibold text-gray-600 mb-2">해결 순서 한눈에 보기</p>
            <div className="flex flex-wrap items-center gap-1 text-sm text-gray-800">
              {page.timelineSteps.map((step, i) => (
                <span key={i} className="flex items-center gap-1">
                  <span className="bg-white px-3 py-1 rounded-full border border-gray-200 font-medium">{step}</span>
                  {i < page.timelineSteps!.length - 1 && <span className="text-gray-400">→</span>}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Sections with Mid-CTA after 2nd section */}
        {page.sections.map((original, i) => {
          const section = i === 0 && links.length
            ? { ...original, links: [...(original.links ?? []), ...links] as typeof original.links }
            : original;
          return (
          <div key={i}>
            <section className="bg-white rounded-xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-start gap-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex-shrink-0">
                  {i + 1}
                </span>
                {section.title}
              </h2>
              <div
                className="text-gray-700 leading-relaxed spoke-content [&_a]:text-blue-600 [&_a]:underline [&_a]:underline-offset-2 [&_a]:font-medium [&_a:hover]:text-blue-800 [&_a:focus-visible]:outline [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-blue-300"
                dangerouslySetInnerHTML={{ __html: section.content }}
              />
              {section.links && section.links.length > 0 && (
                <div data-guide-zone={split || links.length ? 'context' : undefined} className="mt-5 pt-4 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 mb-3 tracking-wide">관련 가이드</p>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {section.links.map((lnk, j) => (
                      <li key={j}>
                        <a
                          href={lnk.href}
                          className="group flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50/50 px-3 py-2.5 min-h-[44px] hover:bg-blue-50 hover:border-blue-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-300 transition-colors"
                        >
                          <span aria-hidden className="mt-0.5 text-blue-500 group-hover:text-blue-700 flex-shrink-0">▸</span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-blue-700 group-hover:text-blue-800 break-words">
                              {lnk.label}
                            </span>
                            {lnk.description && (
                              <span className="block text-xs text-gray-500 mt-0.5 break-words">{lnk.description}</span>
                            )}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* Mid CTA - after 2nd section (index 1) */}
            {i === 1 && (split ? (
              <GuideAction page={page} position="mid" />
            ) : (
              <section className="bg-blue-50 border border-blue-200 rounded-xl p-5 mt-10 text-center">
                <p className="text-gray-800 font-medium mb-2">
                  <strong style={{ color: '#D97706' }}>3분 AI 진단</strong>으로{' '}
                  <strong style={{ color: '#D97706' }}>{page.ctaKeyword}</strong> 확인하기
                </p>
                <p className="text-gray-500 text-sm mb-3">
                  <strong style={{ color: '#D97706' }}>무료 법률기관</strong>과{' '}
                  <strong style={{ color: '#D97706' }}>전문가</strong>도 함께{' '}
                  <strong style={{ color: '#D97706' }}>안내</strong>해드립니다.
                </p>
                <CtaButton
                  href={`/diagnosis/${page.domain}`}
                  ctaType="mid_diagnosis"
                  pageSlug={page.slug}
                  pageDomain={page.domain}
                  ctaLocation="guide_mid"
                  className="inline-block bg-blue-600 text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  AI 무료 상담 시작 →
                </CtaButton>
              </section>
            ))}
          </div>
          );
        })}

        {/* Comparison Table */}
        {page.comparison && (
          <section className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">{page.comparison.title}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    {page.comparison.headers.map((h, i) => (
                      <th key={i} className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {page.comparison.rows.map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="border border-gray-200 px-3 py-2 font-medium text-gray-800">{row.label}</td>
                      {row.values.map((v, j) => (
                        <td key={j} className="border border-gray-200 px-3 py-2 text-gray-700">{v}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Cases */}
        {evidence && (
          <section data-reviewed-citation className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-gray-900">{evidence.summary ? '관련 판례와 적용 범위' : '법령으로 확인할 점'}</h2>
            {evidence.summary && <p className="mb-3 leading-7 text-gray-800">{evidence.summary}</p>}
            <p className="mb-3 leading-7 text-gray-700">{evidence.note}</p>
            <a className="inline-block py-2 text-sm font-semibold text-blue-800 underline underline-offset-4"
              href={evidence.url} target="_blank" rel="noopener noreferrer">{evidence.label} ↗</a>
          </section>
        )}
        {otherCases.length > 0 && (
          <section className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">관련 판례 참고</h2>
            <div className="space-y-4">
              {otherCases.map((c, i) => (
                <div key={i} className="border-l-4 border-blue-300 pl-4">
                  <p className="font-medium text-gray-800 text-sm">{c.title}</p>
                  <p className="text-gray-600 mt-1 text-sm leading-relaxed">{c.summary}</p>
                  <p className="text-blue-700 mt-2 text-sm">{c.takeaway}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 공식 출처·최종 검토일 — sources/reviewedAt 가 있는 페이지만 (2026-11-30 체질개선) */}
        {((page.sources && page.sources.length > 0) || page.reviewedAt) && (
          <section className="bg-gray-50 rounded-xl p-5 border border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">공식 출처 및 검토 정보</h2>
            {page.sources && page.sources.length > 0 && (
              <ul className="space-y-1">
                {page.sources.map((s, i) => (
                  <li key={i} className="text-sm">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 hover:underline break-all"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {page.reviewedAt && (
              <p className="text-xs text-gray-500 mt-2">
                최종 검토일 {page.reviewedAt} · 법령·기관 안내는 개정될 수 있으니 출처 원문도 함께 확인하세요.
              </p>
            )}
          </section>
        )}

        {/* Procedure block — auto-injected when kb/{domain}/*_procedure.json exists.
            톤 안전장치: 단정형 금지, "검토해볼 수 있습니다" 톤 유지.
            (CLAUDE.md "기관 절차 데이터 연동 규칙" + "결과화면 톤" 참조) */}
        {(() => {
          const procedure = loadProcedureForDomain(params.domain);
          return procedure ? <SpokeProcedureBlock procedure={procedure} /> : null;
        })()}

        {/* FAQ - first 2 open by default */}
        <section className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">자주 묻는 질문</h2>
          <div className="divide-y divide-gray-100">
            {page.faq.map((item, i) => (
              <details key={i} className="group py-3" {...(i < 2 ? { open: true } : {})}>
                <summary className="flex items-start gap-2 cursor-pointer list-none text-gray-800 font-medium text-sm hover:text-blue-700">
                  <span className="text-blue-500 font-bold mt-0.5">Q.</span>
                  {item.question}
                </summary>
                <div
                  className="mt-2 ml-6 text-gray-600 text-sm leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: item.answer }}
                />
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        {split ? (
          <GuideAction page={page} position="bottom" />
        ) : (
        <section className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-center">
          <p className="text-white text-lg font-semibold mb-2">
            <strong style={{ color: '#D97706' }}>3분 AI 진단</strong>으로{' '}
            <strong style={{ color: '#D97706' }}>{page.ctaKeyword}</strong> 확인하기
          </p>
          <p className="text-blue-100 text-sm mb-3">
            <strong style={{ color: '#D97706' }}>무료 법률기관</strong>과{' '}
            <strong style={{ color: '#D97706' }}>전문가</strong>도 함께{' '}
            <strong style={{ color: '#D97706' }}>안내</strong>해드립니다.
          </p>
          <CtaButton
            href={page.cta.link}
            ctaType="bottom_diagnosis"
            pageSlug={page.slug}
            pageDomain={page.domain}
            ctaLocation="guide_bottom"
            className="inline-block bg-white text-blue-700 font-semibold px-6 py-3 rounded-lg hover:bg-blue-50 transition-colors"
          >
            AI 무료 상담 시작 →
          </CtaButton>
        </section>
        )}

        <GuideLawyerAds domain={page.domain} />

        {(sameDomainTop.length > 0 || crossDomainTop2.length > 0) && (
          <section className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">{split ? '함께 읽으면 좋은 글' : '📌 이 글을 읽은 분이 함께 본 글'}</h2>
            {sameDomainTop.length > 0 && (
              <ul className="space-y-3">
                {sameDomainTop.map((s) => (
                  <li key={`${s.domain}/${s.slug}`}>
                    <Link
                      href={`/guide/${s.domain}/${s.slug}`}
                      className="flex items-start gap-2 text-blue-600 hover:text-blue-800 hover:underline text-sm"
                    >
                      <span className="text-blue-400 mt-0.5">▸</span>
                      <span>{s.questionKeyword || s.keyword}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {crossDomainTop2.length > 0 && (
              <>
                <h3 className="mt-5 mb-3 text-sm font-semibold text-gray-700">🔗 함께 검토하면 좋은 다른 분야 글</h3>
                <ul className="space-y-3">
                  {crossDomainTop2.map((s) => {
                    const otherDomainMeta = getDomainMeta(s.domain);
                    return (
                      <li key={`${s.domain}/${s.slug}`}>
                        <Link
                          href={`/guide/${s.domain}/${s.slug}`}
                          className="flex items-start gap-2 text-blue-600 hover:text-blue-800 hover:underline text-sm"
                        >
                          <span className="text-blue-400 mt-0.5">▸</span>
                          <span>
                            <span className="inline-block px-1.5 py-0.5 mr-1.5 text-xs rounded bg-gray-100 text-gray-600">
                              {otherDomainMeta?.name || s.domain}
                            </span>
                            {s.questionKeyword || s.keyword}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            {sameDomainRest.length > 0 && (
              <details className="mt-4">
                <summary className="text-sm text-gray-500 cursor-pointer hover:text-gray-700">
                  {domainMeta?.name} 관련 글 {sameDomainRest.length}개 더보기
                </summary>
                <ul className="mt-2 space-y-2">
                  {sameDomainRest.map((s) => (
                    <li key={`${s.domain}/${s.slug}`}>
                      <Link
                        href={`/guide/${s.domain}/${s.slug}`}
                        className="text-blue-600 hover:underline text-sm"
                      >
                        {s.questionKeyword || s.keyword}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        )}

        {/* Internal Links */}
        <nav data-guide-zone={split ? 'footer' : undefined} className="border-t border-gray-200 pt-6">
          <h3 className="text-sm font-semibold text-gray-500 mb-3">관련 페이지</h3>
          <ul className="flex flex-wrap gap-3">
            {page.internalLinks.map((link, i) => (
              <li key={i}>
                <Link
                  href={link.href}
                  className="inline-block text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Disclaimer */}
        <footer className="text-xs text-gray-400 text-center py-4 border-t border-gray-100">
          이 페이지는 법률 정보 안내 목적으로 작성되었으며, 법률 자문이 아닙니다. 구체적인 사안은 반드시 전문가와 상담하세요.
        </footer>
      </div>
    </main>
  );
}
