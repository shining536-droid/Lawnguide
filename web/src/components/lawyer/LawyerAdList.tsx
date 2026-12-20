'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import type { LawyerAd } from '@/data/lawyer-ads';
import type { CardPlacement } from '@/lib/measurement-page';
import { fieldLabel, getLawyerAdCandidates } from '@/lib/lawyer-ads';
import { AdBadge } from '@/components/ui/Primitives';
import LawyerAdCard from './LawyerAdCard';
import { AdNotice, AdReportLink } from './AdNotice';
import { useOrderedAds } from './useOrderedAds';
import './lawyer-ads.css';

export type AdColumns = 1 | 2 | 3;

const GRID: Record<AdColumns, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
};

/** 방문 순서와 6인 상한은 다른 지면과 동일하게 적용한 뒤 분야로 거른다. */
export function GuideAdList({ field }: { field: string }) {
  return (
    <LawyerAdList
      className="guide-lawyer-ads print:hidden"
      candidates={getLawyerAdCandidates()}
      placement="guide"
      field={field}
      title={fieldLabel(field) + ' 분야 변호사'}
    />
  );
}

/**
 * 광고 목록 블록(홈·분야별·결과 공용).
 * - candidates: 서버가 넘긴 active+verified 목록(날짜 필터 전). 날짜·순서·분야 필터는 useOrderedAds 가 클라이언트에서.
 * - emptyMode 'hide': 광고주 0명이면 블록 자체를 숨긴다(홈·허브). 'notice': 안내 + 기존 가이드 동선(목록·결과).
 * - 전원 노출: 처음 N명만 보여주고 나머지를 숨기는 방식은 쓰지 않는다.
 */
export default function LawyerAdList({
  candidates,
  placement,
  field,
  sendCategory = true,
  columns = 2,
  title,
  emptyMode = 'hide',
  emptyGuideHref,
  moreHref,
  headingLevel = 'h2',
  className,
  id,
}: {
  candidates: LawyerAd[];
  placement: CardPlacement;
  /** 분야 slug 로 필터. 없으면 전체 */
  field?: string | null;
  /** GA4 category 매개변수 전송 여부. 결과 화면은 false(이용자 진단 분류 비전송) */
  sendCategory?: boolean;
  columns?: AdColumns;
  title?: ReactNode;
  emptyMode?: 'hide' | 'notice';
  /** 비었을 때 안내할 기존 가이드 링크 */
  emptyGuideHref?: string;
  /** "이 분야 광고 전체 보기" 링크 */
  moreHref?: string;
  headingLevel?: 'h2' | 'h3';
  className?: string;
  id?: string;
}) {
  const [sort, setSort] = useState<'visit' | 'name'>('visit');
  const visitOrder = useOrderedAds(candidates, field);
  // 같은 후보 안에서만 순서를 변경한다. 선택한 정렬이나 사건 정보는 저장하지 않는다.
  const ordered = sort === 'name' && visitOrder
    ? [...visitOrder].sort((a, b) => a.name.localeCompare(b.name, 'ko'))
    : visitOrder;
  // 개별 글에서는 게재 시각이 확인되기 전 제목과 빈 카드를 노출하지 않는다.
  if (placement === 'guide' && ordered === null) return null;
  const serverCount = field ? candidates.filter((c) => c.fields.includes(field)).length : candidates.length;

  // 서버·클라이언트 동일 판단: 후보 자체가 없으면 hide 모드에선 아무것도 그리지 않는다.
  if (emptyMode === 'hide' && (serverCount === 0 || ordered?.length === 0)) return null;

  const Heading = headingLevel;
  const category = sendCategory && field ? field : undefined;
  const label = field ? `${fieldLabel(field)} 분야 변호사` : '변호사 광고';

  return (
    <section className={['lawyer-ad-list', className].filter(Boolean).join(' ')} id={id} aria-label={typeof title === 'string' ? title : label} aria-busy={ordered === null}>
      {title && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Heading className="break-keep text-lg font-bold leading-snug text-brand-ink md:text-xl">{title}</Heading>
          <AdBadge />
        </div>
      )}

      {(placement === 'category' || placement === 'directory') && !title && (
        <p className="lawyer-count" role="status">
          {field ? fieldLabel(field) + ' 분야' : '전체 분야'}
          {ordered && <span>{ordered.length}명</span>}
        </p>
      )}

      {ordered && ordered.length > 0 && (
        <AdNotice>
          <label className="lawyer-sort">
            <span className="sr-only">표시 순서</span>
            <select value={sort} onChange={e => setSort(e.target.value === 'name' ? 'name' : 'visit')}>
              <option value="visit">무작위순</option>
              <option value="name">이름순</option>
            </select>
          </label>
        </AdNotice>
      )}

      {ordered === null ? (
        <SkeletonGrid count={Math.min(serverCount, 6)} columns={columns} />
      ) : ordered.length === 0 ? (
        emptyMode === 'hide' ? null : (
          <EmptyNotice field={field} guideHref={emptyGuideHref} />
        )
      ) : (
        <ul className={`grid gap-3 md:gap-4 ${GRID[placement === 'guide' && ordered.length === 1 ? 1 : columns]}`} role="list">
          {ordered.map((ad, i) => (
            <li key={ad.id} className="lawyer-card-slot min-w-0">
              <LawyerAdCard ad={ad} placement={placement} position={i + 1} category={category} headingLevel={headingLevel === 'h2' ? 'h3' : 'h4'} />
            </li>
          ))}
        </ul>
      )}

      {ordered && ordered.length > 0 && (
        <div className="lawyer-list-foot">
          {moreHref && (
            <Link href={moreHref} className="btn-secondary">
              {field ? '이 분야 광고 전체 보기' : '분야별 변호사 찾기'}
            </Link>
          )}
          <AdReportLink />
        </div>
      )}
    </section>
  );
}

function SkeletonGrid({ count, columns }: { count: number; columns: AdColumns }) {
  return (
    <ul className={`grid gap-3 md:gap-4 ${GRID[columns]}`} aria-hidden="true">
      {Array.from({ length: Math.max(count, 1) }).map((_, i) => (
        <li key={i} className="card min-h-[260px] animate-pulse p-4 md:p-5">
          <div className="h-5 w-1/2 rounded bg-brand-sky" />
          <div className="mt-2 h-4 w-2/3 rounded bg-brand-sky" />
          <div className="mt-4 flex gap-1.5">
            <div className="h-6 w-14 rounded-full bg-brand-sky" />
            <div className="h-6 w-14 rounded-full bg-brand-sky" />
            <div className="h-6 w-14 rounded-full bg-brand-sky" />
          </div>
          <div className="mt-5 h-11 w-full rounded-xl bg-brand-sky" />
          <div className="mt-2 h-11 w-full rounded-xl bg-brand-sky" />
        </li>
      ))}
    </ul>
  );
}

function EmptyNotice({ field, guideHref }: { field?: string | null; guideHref?: string }) {
  return (
    <div className="lawyer-empty card-sky p-5 text-center">
      <p className="break-keep text-[15px] font-semibold text-brand-ink">
        {field ? `현재 ${fieldLabel(field)} 분야에 등록된 광고 변호사가 없습니다.` : '현재 등록된 광고 변호사가 없습니다.'}
      </p>
      <p className="mt-1 break-keep text-[14px] text-brand-muted">
        다른 분야 변호사를 임의로 보여드리지 않습니다. 아래 가이드에서 절차와 준비 자료를 먼저 확인해 보세요.
      </p>
      <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
        {guideHref && (
          <Link href={guideHref} className="btn-secondary">
            {field ? `${fieldLabel(field)} 가이드 보기` : '분야별 가이드 보기'}
          </Link>
        )}
        <Link href={field ? `/chat?domain=${field}` : '/chat'} className="btn-primary">
          상황 정리 시작하기
        </Link>
      </div>
    </div>
  );
}
