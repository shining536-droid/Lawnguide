'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { measurementPage } from '@/lib/measurement-page';
import SiteFooter from './SiteFooter';
import MobileBottomNav from './MobileBottomNav';
import FloatingChatButton from './FloatingChatButton';

export default function LayoutShell() {
  const pathname = usePathname();
  // 광고가 없는 화면을 거쳐 돌아와도 새 페이지뷰로 구분한다.
  useEffect(() => { measurementPage(pathname); }, [pathname]);
  const isChatPage = pathname === '/chat';

  return (
    <>
      {!isChatPage && <SiteFooter />}
      {!isChatPage && <MobileBottomNav />}
      {pathname !== '/lawyer-center' && <FloatingChatButton />}
    </>
  );
}
