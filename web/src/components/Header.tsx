'use client';

import HomeHeader from './home/HomeHeader';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useVisibleAds } from './lawyer/useAdPeriod';
import { getLawyerAdCandidates } from '@/lib/lawyer-ads';

export default function Header() {
  const pathname = usePathname();
  const hasAds = useVisibleAds(getLawyerAdCandidates()).length > 0;
  if (pathname === '/') return <HomeHeader hasAds={hasAds} />;
  if (pathname === '/lawyer-center') return <HomeHeader hasAds={hasAds} active="/lawyer-center" />;

  if (pathname === '/guide' || pathname.startsWith('/guide/')) {
    return <HomeHeader hasAds={hasAds} active="/guide" />;
  }
  if (pathname === '/chat' || pathname.startsWith('/diagnosis/')) {
    return <HomeHeader hasAds={hasAds} active="/chat" />;
  }

  if (pathname === '/lawyers' || pathname.startsWith('/lawyers/')) {
    return <HomeHeader hasAds={hasAds} active="/lawyers" />;
  }

  const showSolid = true;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        showSolid
          ? 'border-b border-gray-200 bg-white/95 backdrop-blur-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="container-wide flex h-14 items-center justify-between md:h-16">
        <Link href="/" className="flex items-center gap-2" aria-label="로앤가이드 홈">
          {/* Scales of Justice icon */}
          <svg
            className={`h-6 w-6 transition-colors md:h-7 md:w-7 ${showSolid ? 'text-navy-700' : 'text-white'}`}
            viewBox="0 0 32 32"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="16" y1="4" x2="16" y2="28" />
            <line x1="6" y1="8" x2="26" y2="8" />
            <path d="M6 8 L3 18 Q3 22 6 22 Q9 22 9 18 Z" />
            <path d="M26 8 L23 18 Q23 22 26 22 Q29 22 29 18 Z" />
            <line x1="12" y1="28" x2="20" y2="28" />
          </svg>
          <span className={`text-[17px] font-bold tracking-tight transition-colors md:text-xl ${showSolid ? 'text-navy-700' : 'text-white'}`}>
            로앤가이드
          </span>
        </Link>
        <nav className="hidden gap-7 sm:flex" aria-label="주요 메뉴">
          <Link
            href="/"
            className={`text-sm font-medium transition-colors ${
              showSolid ? 'text-gray-600 hover:text-primary-600' : 'text-white/80 hover:text-white'
            }`}
          >
            홈
          </Link>
          {/* 2026-12-11: /guide/jeonse → /guide(분야별 안내 랜딩). 전 페이지 공통 링크라 SEO 가드 KEY_LINKS_LOST(WARN) 가
              키 페이지 321곳에서 뜬다 → approvals lawyer-ads-design-20261211 로 승인. 배포 후 accept 로 기준선 갱신 필요 */}
          <Link
            href="/guide"
            className={`text-sm font-medium transition-colors ${
              showSolid ? 'text-gray-600 hover:text-primary-600' : 'text-white/80 hover:text-white'
            }`}
          >
            분야별 안내
          </Link>
          <Link
            href="/chat"
            className={`text-sm font-medium transition-colors ${
              showSolid ? 'text-gray-600 hover:text-primary-600' : 'text-white/80 hover:text-white'
            }`}
          >
            AI 법률진단
          </Link>
          {hasAds && (
            <Link
              href="/lawyers"
              className={`text-sm font-medium transition-colors ${
                showSolid ? 'text-gray-600 hover:text-primary-600' : 'text-white/80 hover:text-white'
              }`}
            >
              분야별 변호사 찾기
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
