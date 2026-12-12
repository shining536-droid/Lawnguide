'use client';

import '@/components/lawyer/lawyer-ads.css';
import '../lawyers.css';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { LawyerAd } from '@/data/lawyer-ads';
import { fieldLabel, filterPublishable } from '@/lib/lawyer-ads';
import { useProfileView } from '@/lib/lawyer-ad-analytics';
import LawyerAvatar from '@/components/lawyer/LawyerAvatar';
import LawyerContactButtons from '@/components/lawyer/LawyerContactButtons';
import { AdBadge, FixtureBadge } from '@/components/ui/Primitives';

/**
 * 상세 프로필(2026-12-12 확장): 사진 자리 · 성명·직책 · 소속·지역 · 분야 · 한 줄 소개 · 상세 소개 · 주요 경력 · 학력 및 자격 ·
 * 사무소 주소 · 연락(전화·카카오톡·홈페이지). 카드에는 한 줄 소개(intro)만, 상세에는 경력·업무 내용까지.
 * - 값이 없는 항목(description/career/education/address, 연락 수단)은 섹션·버튼 자체를 그리지 않는다(추정 생성 금지).
 * - 사진: 변호사가 제공·사용 승인한 파일만 photo 에 넣는다. 없으면 같은 자리에 이니셜(레이아웃 유지).
 * - 게재기간 판정은 클라이언트 시각으로(빌드 시각 고정 방지). 기간 밖이면 연락 버튼 없이 안내만.
 * - lawyer_profile_view 는 실제로 공개 상태일 때만 1회.
 */
export default function LawyerProfile({ ad }: { ad: LawyerAd }) {
  const [live, setLive] = useState<boolean | null>(null);
  useEffect(() => {
    setLive(filterPublishable([ad], new Date()).length === 1);
  }, [ad]);
  useProfileView(ad.id, live === true);

  const description = (ad.description ?? []).filter((p) => p.trim());
  const career = (ad.career ?? []).filter((p) => p.trim());
  const education = (ad.education ?? []).filter((p) => p.trim());
  const address = (ad.address ?? []).filter((p) => p.trim());

  return (
    <div className="lawyer-page lawyer-profile">
      <div className="container-wide pb-12 pt-6 md:pb-16 md:pt-10">
        <nav aria-label="현재 위치" className="lawyer-trail">
          <Link href="/" className="hover:text-brand-accent">홈</Link>
          <span aria-hidden="true">›</span>
          <Link href="/lawyers" className="hover:text-brand-accent">변호사 광고</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">프로필</span>
        </nav>

        <article className="profile-layout" aria-busy={live === null}>
          <div className="profile-summary">
            {/* 사진 자리 + 성명·직책 + 소속·지역 */}
            <header className="flex items-start gap-4 md:gap-5" data-profile-header>
              <LawyerAvatar name={ad.name} photo={ad.photo} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <AdBadge />
                  {ad.isFixture && <FixtureBadge />}
                </div>
                <h1 className="mt-1.5 flex flex-wrap items-baseline gap-x-2 break-keep text-2xl font-bold leading-snug text-brand-ink md:text-3xl">
                  <span>{ad.name}</span>
                  {ad.title && (
                    <span className="text-[15px] font-semibold text-brand-muted md:text-base" data-profile-title>
                      {ad.title}
                    </span>
                  )}
                </h1>
                <p className="mt-1 break-keep text-[15px] text-brand-muted">
                  {ad.firm} · {ad.region}
                </p>
              </div>
            </header>

            {/* 주요 분야 */}
            <ul className="profile-tags" aria-label="주요 분야">
              {ad.fields.slice(0, 3).map((f) => (
                <li key={f}>
                  <Link href={`/lawyers?field=${f}`} className="chip hover:text-brand-accent">
                    {fieldLabel(f)}
                  </Link>
                </li>
              ))}
            </ul>

            {/* 한 줄 소개 */}
            <p className="mt-5 break-keep text-[17px] font-semibold leading-relaxed text-brand-ink" data-profile-intro>
              {ad.intro}
            </p>
          </div>

          {/* 연락 */}
          <section className="profile-contact" aria-labelledby="profile-contact">
            <h2 id="profile-contact" className="text-lg font-bold text-brand-ink">연락하기</h2>
            {live === false ? (
              <p className="card-sky mt-3 px-4 py-3 text-[14px] text-brand-muted">
                이 프로필은 현재 게재 기간이 아닙니다. 다른 변호사는{' '}
                <Link href="/lawyers" className="font-semibold text-brand-primary hover:underline">
                  변호사 광고 목록
                </Link>
                에서 확인할 수 있습니다.
              </p>
            ) : (
              <LawyerContactButtons ad={ad} placement="profile" showNumber allowCopy layout="flow" className="mt-3" />
            )}
            <p className="mt-3 break-keep text-[13px] leading-relaxed text-brand-muted">
              광고 · 사무소·지역·분야·경력·연락처는 변호사가 확인한 정보만 표시합니다. 연락은 사무소로 직접 연결되며 버튼 클릭은
              상담 신청이나 수임을 뜻하지 않습니다. 로앤가이드는 이용자의 답변·진단 내용을 전달하지 않습니다.
            </p>
          </section>

          {(description.length > 0 || career.length > 0 || education.length > 0 || address.length > 0) && (
            <div className="profile-details">
              {/* 상세 소개 */}
              {description.length > 0 && (
                <section className="mt-6 border-t border-brand-line pt-5" aria-labelledby="profile-description">
                  <h2 id="profile-description" className="text-lg font-bold text-brand-ink">소개</h2>
                  <div className="mt-2 space-y-3">
                    {description.map((p, i) => (
                      <p key={i} className="break-keep text-[16px] leading-relaxed text-brand-text">
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              )}

              {/* 주요 경력 / 학력 및 자격 */}
              {(career.length > 0 || education.length > 0) && (
                <div className="mt-6 grid gap-6 border-t border-brand-line pt-5 md:grid-cols-2">
                  {career.length > 0 && (
                    <section aria-labelledby="profile-career">
                      <h2 id="profile-career" className="text-lg font-bold text-brand-ink">주요 경력</h2>
                      <ul className="mt-2 space-y-1.5" data-profile-career>
                        {career.map((c, i) => (
                          <li key={i} className="flex gap-2 break-keep text-[15px] leading-relaxed text-brand-text">
                            <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-primary/60" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {education.length > 0 && (
                    <section aria-labelledby="profile-education">
                      <h2 id="profile-education" className="text-lg font-bold text-brand-ink">학력 및 자격</h2>
                      <ul className="mt-2 space-y-1.5" data-profile-education>
                        {education.map((c, i) => (
                          <li key={i} className="flex gap-2 break-keep text-[15px] leading-relaxed text-brand-text">
                            <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-primary/60" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              )}

              {/* 사무소 주소 */}
              {address.length > 0 && (
                <section className="mt-6 border-t border-brand-line pt-5" aria-labelledby="profile-address">
                  <h2 id="profile-address" className="text-lg font-bold text-brand-ink">사무소</h2>
                  <address className="mt-2 not-italic" data-profile-address>
                    {address.map((line, i) => (
                      <p key={i} className="break-keep text-[15px] leading-relaxed text-brand-text">
                        {line}
                      </p>
                    ))}
                  </address>
                </section>
              )}
            </div>
          )}

          {/* 게재 기간은 공개 프로필에 표시하지 않는다(계약 정보). 기간 밖이면 위 "게재 기간이 아닙니다" 안내만. */}
        </article>

        <div className="profile-return mt-6 flex flex-col gap-2 sm:flex-row">
          <Link href="/lawyers" className="btn-secondary">
            목록으로
          </Link>
          {ad.fields[0] && (
            <Link href={`/guide/${ad.fields[0]}`} className="btn-ghost">
              {fieldLabel(ad.fields[0])} 가이드 보기
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
