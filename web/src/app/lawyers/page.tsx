import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getLawyerAdCandidates } from '@/lib/lawyer-ads';
import LawyersDirectory from './LawyersDirectory';

/**
 * /lawyers — 변호사 광고 목록 (분야 필터 ?field=slug).
 * - noindex, follow: 사이트 내 탐색용(광고 목록). 색인 전환은 docs/ads/02 §4 조건 충족 시 별도 결정.
 * - 광고주 데이터는 빌드 시 TS 상수. 순서·게재기간 판정은 클라이언트(방문 seed·현재 시각).
 */
export const metadata: Metadata = {
  title: '변호사 광고 — 분야별 변호사 목록 | 로앤가이드',
  description: '로앤가이드에 광고를 게재한 변호사 목록입니다. 분야를 선택해 사무소 정보를 확인하고 전화·카카오톡·홈페이지로 직접 연락할 수 있습니다.',
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  alternates: { canonical: 'https://www.lawnguide.co.kr/lawyers' },
  openGraph: {
    title: '변호사 광고 — 분야별 변호사 목록 | 로앤가이드',
    description: '분야를 선택해 광고 변호사의 사무소 정보를 확인하고 직접 연락할 수 있습니다.',
    url: 'https://www.lawnguide.co.kr/lawyers',
    siteName: '로앤가이드',
    type: 'website',
  },
};

export default function LawyersPage() {
  const candidates = getLawyerAdCandidates();
  return (
    <Suspense fallback={<div className="container-wide py-10 text-sm text-brand-muted">불러오는 중…</div>}>
      <LawyersDirectory candidates={candidates} />
    </Suspense>
  );
}
