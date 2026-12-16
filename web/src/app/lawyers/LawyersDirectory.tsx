'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { useVisibleAds } from '@/components/lawyer/useAdPeriod';
import { measurementPage } from '@/lib/measurement-page';
import type { LawyerAd } from '@/data/lawyer-ads';
import { fieldLabel, fieldsOf, isKnownField } from '@/lib/lawyer-ads';
import LawyerAdList from '@/components/lawyer/LawyerAdList';
import { AdBadge } from '@/components/ui/Primitives';
import './lawyers.css';

export default function LawyersDirectory({ candidates }: { candidates: LawyerAd[] }) {
  const params = useSearchParams();
  const raw = params.get('field');
  const field = raw && isKnownField(raw) ? raw : null;
  useEffect(() => { measurementPage(); }, [field]);
  const visible = useVisibleAds(candidates);
  const fields = fieldsOf(visible);
  const [expanded, setExpanded] = useState(false);
  const filterId = useId();
  const activeChip = useRef<HTMLAnchorElement>(null);
  // 모바일 가로 스크롤 칩 행: 현재 선택한 분야가 화면 밖에 있지 않도록 마운트·변경 시 보이는 위치로
  useEffect(() => {
    activeChip.current?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [field, expanded]);

  return (
    <div className="lawyer-page lawyer-directory">
      <div className="container-wide pb-12 pt-6 md:pb-16 md:pt-10">
        <nav aria-label="현재 위치" className="lawyer-trail">
          <Link href="/" className="hover:text-brand-accent">홈</Link>
          <span aria-hidden="true">›</span>
          <Link href="/lawyers" className="hover:text-brand-accent">변호사 광고</Link>
          {field && (
            <>
              <span aria-hidden="true">›</span>
              <span aria-current="page">{fieldLabel(field)}</span>
            </>
          )}
        </nav>

        <header className="directory-title">
          <h1>
            {field ? fieldLabel(field) + ' 분야 변호사' : '변호사 광고'}
            {field && <AdBadge />}
          </h1>
          <p>분야와 사무소 정보를 보고 직접 선택하세요. 연락은 사무소로 바로 연결됩니다.</p>
          <img src="/lawnguide/art/icon-gavel.webp" alt="" width={84} height={84} />
        </header>

        <div className="directory-notice">
          <AdBadge />
          <div>
            <p>표시 순서는 방문마다 무작위이며 광고비 차등이 없습니다. 로앤가이드는 특정 변호사를 추천하거나 사건을
              소개·알선하지 않고 이용자의 답변·진단 내용을 전달하지 않습니다.</p>
            <p>비용 부담 없이 먼저 상담하려면 대한법률구조공단(국번 없이 132)을 이용할 수 있습니다.</p>
          </div>
        </div>

        {fields.length > 0 && (
          <div className="lawyer-filter" data-expanded={expanded}>
            <div id={filterId} role="group" aria-label="분야 필터">
              <FilterChip href="/lawyers" active={!field} chipRef={!field ? activeChip : undefined}>
                전체
              </FilterChip>
              {fields.map((f) => (
                <FilterChip key={f} href={`/lawyers?field=${f}`} active={field === f} chipRef={field === f ? activeChip : undefined}>
                  {fieldLabel(f)}
                </FilterChip>
              ))}
            </div>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={filterId}
              aria-label={expanded ? '분야 필터 접기' : '분야 필터 모두 보기'}
              onClick={() => setExpanded(value => !value)}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m5 9 7 7 7-7" />
              </svg>
            </button>
          </div>
        )}

        <LawyerAdList
          className="mt-6"
          candidates={visible}
          placement="directory"
          field={field}
          columns={2}
          emptyMode="notice"
          emptyGuideHref={field ? `/guide/${field}` : '/guide'}
          showDisclosure={false}
        />

        {field && (
          <p className="mt-8 border-t border-brand-line pt-6 text-[14px] text-brand-muted">
            {fieldLabel(field)} 분야의 절차·준비 자료는{' '}
            <Link href={`/guide/${field}`} className="font-semibold text-brand-primary hover:underline">
              {fieldLabel(field)} 가이드
            </Link>
            에서 확인할 수 있습니다.
          </p>
        )}
      </div>
    </div>
  );
}

function FilterChip({
  href,
  active,
  children,
  chipRef,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
  chipRef?: React.RefObject<HTMLAnchorElement>;
}) {
  return (
    <Link
      ref={chipRef}
      href={href}
      scroll={false}
      aria-current={active ? 'page' : undefined}
      className={
        active
          ? 'inline-flex h-10 items-center rounded-full bg-brand-primary px-4 text-[14px] font-semibold text-white'
          : 'inline-flex h-10 items-center rounded-full border border-brand-line bg-white px-4 text-[14px] font-medium text-brand-ink transition-colors hover:border-brand-accent hover:text-brand-accent'
      }
    >
      {children}
    </Link>
  );
}
