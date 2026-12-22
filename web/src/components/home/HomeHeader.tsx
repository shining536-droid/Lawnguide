'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import GuideFinder from './GuideFinder';
import './finder.css';

export default function HomeHeader({ hasAds, active = '/' }: {
  hasAds: boolean;
  active?: '/' | '/guide' | '/chat' | '/lawyers' | '/lawyer-center';
}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const links = [
    ['/', '홈'],
    ['/guide', '분야별 안내'],
    ['/chat', 'AI 법률진단'],
    ...(hasAds ? [['/lawyers', '분야별 변호사 찾기']] : []),
    [active === '/' ? '#faq' : '/#faq', '자주 묻는 질문'],
  ];

  return (
    <header data-lg-section={active} className="fixed inset-x-0 top-0 z-50 border-b border-slate-100 bg-white text-[#102341]"
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <div className="mx-auto flex h-14 w-[94%] max-w-[1160px] items-center justify-between tracking-tight min-[400px]:w-[90%] md:h-16 lg:w-[94%] xl:w-[89%]">
        <Link href="/" aria-label="로앤가이드 홈" className="flex min-h-11 items-center gap-1 whitespace-nowrap text-base font-extrabold tracking-[-.065em] min-[350px]:text-lg min-[400px]:gap-2 min-[400px]:text-[1.22rem] md:text-[1.45rem]" onClick={() => setOpen(false)}>
          <img alt="" src="/lawnguide/art/mark.svg" width="32" height="32" className="w-6 min-[400px]:w-7 md:w-8" />
          로앤가이드
        </Link>
        <div className="order-last flex shrink-0 items-center min-[375px]:gap-1 lg:gap-2 xl:gap-3">
          <GuideFinder onOpen={() => setOpen(false)} />
          <Link href="/chat" className="hidden min-h-11 items-center rounded-[10px] bg-[#165be0] px-4 text-[15px] font-bold text-white hover:bg-blue-700 sm:inline-flex xl:px-5">무료 진단 시작</Link>
          <Link href="/lawyer-center" prefetch={false} onClick={() => setOpen(false)}
            aria-current={active === '/lawyer-center' ? 'page' : undefined}
            className="group order-first inline-flex min-h-11 items-center rounded-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 lg:order-none">
            <span className="inline-flex min-h-9 items-center gap-2 whitespace-nowrap rounded-[10px] border border-[#a7c5fa] bg-[#e9f1ff] px-1.5 text-[13px] font-bold tracking-[-.04em] text-[#1147a5] group-hover:bg-blue-100 group-aria-[current=page]:border-blue-500 min-[350px]:px-2 min-[350px]:text-sm sm:px-3 lg:min-h-11 lg:text-[15px] xl:px-4">
              <svg aria-hidden="true" className="hidden xl:block" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <rect x="2" y="7" width="20" height="14" rx="2.5" />
                <path d="M2 12q10 4 20 0M12 13v3" />
              </svg>
              변호사이신가요?
            </span>
          </Link>
          <button type="button" className="grid h-11 w-11 place-items-center lg:hidden"
            ref={toggle} aria-expanded={open} aria-controls="home-nav" aria-label={open ? '메뉴 닫기' : '메뉴 열기'} onClick={() => setOpen(!open)}>
            <svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true" strokeWidth="1.9" stroke="currentColor" strokeLinecap="round">
              <path d={open ? 'M5 5l14 14M19 5L5 19' : 'M3 5h18M3 12h18M3 19h18'} />
            </svg>
          </button>
        </div>
        <nav id="home-nav" aria-label="주요 메뉴"
          className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full max-h-[70dvh] flex-col overflow-auto border-y bg-white px-[5%] py-3 shadow-lg lg:static lg:flex lg:whitespace-nowrap lg:flex-row lg:gap-3 lg:border-0 lg:p-0 lg:text-[15px] lg:shadow-none xl:gap-8 xl:text-base`}>
          {links.map(([href, title]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={href === active ? 'page' : undefined}
              className="flex min-h-11 items-center font-semibold text-slate-700 hover:text-blue-700 aria-[current=page]:text-[#165be0]">{title}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
