'use client';

import { useRef } from 'react';
import Link from 'next/link';
import type { LawyerAd } from '@/data/lawyer-ads';
import { fieldLabel } from '@/lib/lawyer-ads';
import { trackProfileClick, useAdImpression } from '@/lib/lawyer-ad-analytics';
import type { CardPlacement } from '@/lib/measurement-page';
import { AdBadge, Chip, FixtureBadge } from '@/components/ui/Primitives';
import LawyerAvatar from './LawyerAvatar';
import LawyerContactButtons from './LawyerContactButtons';

/**
 * 공통 변호사 광고 카드: 사진·성명·사무소·지역·분야(≤3)·선택 소개·프로필 보기·연락 버튼.
 * - 카드 자체에는 클릭 핸들러를 두지 않는다(연락 클릭 이벤트 버블링 중복 방지).
 * - 모바일: 연락 버튼을 별도 행으로. 데스크톱에서도 같은 순서를 유지한다.
 * - 노출 계측: useAdImpression (50%·1초·탭 활성·페이지뷰당 1회).
 */
export default function LawyerAdCard({
  ad,
  placement,
  position,
  category,
  headingLevel = 'h3',
}: {
  ad: LawyerAd;
  placement: CardPlacement;
  /** 목록 안 표시 순서(1부터). 노출 이벤트 position */
  position: number;
  /** 공개 목록의 분야 slug. 결과 화면은 전달하지 않는다 */
  category?: string;
  headingLevel?: 'h3' | 'h4';
}) {
  const ref = useRef<HTMLElement>(null);
  useAdImpression(ref, { lawyerId: ad.id, placement, position, category });
  const Heading = headingLevel;
  const profileHref = `/lawyers/${ad.id}`;
  const profileClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 && event.button !== 1) return;
    const sameTab = event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
    trackProfileClick({ lawyer_id: ad.id, placement, position, category }, sameTab);
  };

  return (
    <article
      ref={ref}
      className="lawyer-card"
      data-lawyer-id={ad.id}
      data-position={position}
      aria-label={`${ad.name} 광고`}
    >
      <div className="lawyer-identity">
        <LawyerAvatar name={ad.name} photo={ad.photo} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Heading className="break-keep text-[17px] font-bold leading-snug text-brand-ink">
              <Link href={profileHref} onClick={profileClick} onAuxClick={profileClick} className="hover:text-brand-accent focus-visible:outline-none focus-visible:underline">
                {ad.name}
              </Link>
            </Heading>
            <AdBadge />
            {ad.isFixture && <FixtureBadge />}
          </div>
          <p className="lawyer-firm">
            {ad.firm} · {ad.region}
          </p>
        </div>
      </div>

      {placement !== 'guide' && (
        <ul className="lawyer-tags" aria-label="변호사가 선택한 광고 분야">
          {ad.fields.slice(0, 3).map((f) => (
            <li key={f}>
              <Chip>{fieldLabel(f, ad)}</Chip>
            </li>
          ))}
        </ul>
      )}

      {placement !== 'guide' && ad.intro?.trim() && <p className="lawyer-intro">{ad.intro}</p>}

      <div className="lawyer-actions">
        <Link href={profileHref} onClick={profileClick} onAuxClick={profileClick} className="btn-primary" aria-label={ad.name + ' 프로필 보기'}>
          프로필 보기
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12h16m-6-6 6 6-6 6" />
          </svg>
        </Link>
        <LawyerContactButtons ad={ad} placement={placement} position={position} category={category} layout="grid" />
      </div>
    </article>
  );
}
