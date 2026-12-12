'use client';

import { useState } from 'react';
import type { LawyerAd } from '@/data/lawyer-ads';
import { AD_EVENTS, sendAdEvent, type AdPlacement } from '@/lib/lawyer-ad-analytics';

/**
 * 전화·카카오톡·홈페이지 연락 버튼.
 * - 실제 anchor href 유지: 분석 스크립트가 없거나 실패해도 링크는 동작한다. preventDefault·전송 대기 없음.
 * - 1클릭 = 1이벤트: anchor 의 onClick 하나만 등록한다(onPointerDown 병행 금지, 카드 레벨 핸들러 없음).
 * - 연락처가 없는 수단은 렌더하지 않는다(추정 생성 금지).
 * - 외부 링크: 새 창 + noopener noreferrer, 광고 링크라 sponsored·nofollow.
 * - 번호 복사(PC 보조)는 전화 클릭과 별개 이벤트(lawyer_phone_copy) 로 구분한다.
 */
export default function LawyerContactButtons({
  ad,
  placement,
  position,
  category,
  showNumber = false,
  allowCopy = false,
  size = 'md',
  layout = 'grid',
  className,
}: {
  ad: LawyerAd;
  placement: AdPlacement;
  position?: number;
  category?: string;
  /** PC 에서 번호를 읽을 수 있게 버튼 옆에 번호 표시 */
  showNumber?: boolean;
  allowCopy?: boolean;
  size?: 'sm' | 'md';
  /** grid: 모바일에서 버튼 수만큼 등분한 한 줄(1~3열), 데스크톱은 가로 나열. flow: 항상 가로 나열·줄바꿈(프로필) */
  layout?: 'grid' | 'flow';
  className?: string;
}) {
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null);
  const { phone, kakao, website } = ad.contacts ?? {};
  if (!phone && !kakao && !website) return null;

  const count = [phone, kakao, website].filter(Boolean).length;
  const cols = count === 1 ? 'grid-cols-1' : count === 2 ? 'grid-cols-2' : 'grid-cols-3';
  const wrap =
    layout === 'grid'
      ? `grid ${cols} gap-2 md:flex md:flex-wrap md:items-center`
      : 'flex flex-wrap items-center gap-2';
  const base = (size === 'sm' ? 'btn-secondary btn-sm' : 'btn-secondary') + (layout === 'grid' ? ' whitespace-nowrap gap-1 px-1.5 text-[13px] md:gap-1.5 md:px-4 md:text-[15px]' : '');
  const common = { lawyer_id: ad.id, placement, position, category } as const;

  const copyPhone = async () => {
    if (!phone) return;
    try {
      await navigator.clipboard.writeText(phone);
      setCopied('ok');
      sendAdEvent(AD_EVENTS.phoneCopy, common);
    } catch {
      setCopied('fail');
    }
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className={[wrap, className].filter(Boolean).join(' ')} data-ad-contacts data-contact-count={count}>
      {phone && (
        <a
          href={`tel:${phone.replace(/[^0-9+]/g, '')}`}
          className={base}
          aria-label={`${ad.name}에게 전화 ${phone}`}
          data-contact="phone"
          onClick={() => sendAdEvent(AD_EVENTS.contactClick, { ...common, contact_type: 'phone' })}
        >
          <PhoneIcon />
          전화
          {showNumber && <span className="font-normal text-brand-muted">{phone}</span>}
        </a>
      )}
      {phone && allowCopy && (
        <button type="button" className="btn-ghost btn-sm" onClick={copyPhone} aria-live="polite">
          {copied === 'ok' ? '복사됨' : copied === 'fail' ? '복사 실패' : '번호 복사'}
        </button>
      )}
      {kakao && (
        <a
          href={kakao}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className={base}
          aria-label={`${ad.name} 카카오톡 채널 (새 창)`}
          data-contact="kakao"
          onClick={() => sendAdEvent(AD_EVENTS.contactClick, { ...common, contact_type: 'kakao' })}
        >
          <ChatIcon />
          카카오톡
        </a>
      )}
      {website && (
        <a
          href={website}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className={base}
          aria-label={`${ad.name} 홈페이지 (새 창)`}
          data-contact="website"
          onClick={() => sendAdEvent(AD_EVENTS.contactClick, { ...common, contact_type: 'website' })}
        >
          <GlobeIcon />
          홈페이지
        </a>
      )}
    </div>
  );
}

function PhoneIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
function ChatIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.4-.6L3 21l1.7-4.5A8.4 8.4 0 1 1 21 11.5z" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
