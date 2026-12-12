import type { ReactNode } from 'react';

/** 분야 칩 등 작은 라벨 */
export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={['chip', className].filter(Boolean).join(' ')}>{children}</span>;
}

/** "광고" 표시. 카드·상세 화면에서 알아볼 수 있게 항상 같은 모양 */
export function AdBadge({ children = '광고', className }: { children?: ReactNode; className?: string }) {
  return (
    <span className={['ad-badge', className].filter(Boolean).join(' ')} aria-label="광고 표시">
      {children}
    </span>
  );
}

/** 가상 프로필(프리뷰) 표시 — fixture 데이터에만 붙는다 */
export function FixtureBadge({ className }: { className?: string }) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-amber-800',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      가상 프로필
    </span>
  );
}

/** 섹션 제목 + 설명 (위계: 제목 20~24px, 설명 15px) */
export function SectionTitle({
  as: Tag = 'h2',
  id,
  children,
  desc,
  right,
  className,
}: {
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  children: ReactNode;
  desc?: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={['flex flex-wrap items-end justify-between gap-x-4 gap-y-2', className].filter(Boolean).join(' ')}>
      <div className="min-w-0">
        <Tag id={id} className={Tag === 'h1' ? 'break-keep text-2xl font-bold leading-snug text-brand-ink md:text-3xl' : 'section-title'}>
          {children}
        </Tag>
        {desc && <p className="section-desc">{desc}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}
