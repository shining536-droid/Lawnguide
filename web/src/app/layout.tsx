import type { Metadata } from 'next';
import Script from 'next/script';
import Header from '@/components/Header';
import LayoutShell from '@/components/LayoutShell';
import './globals.css';
import './guide-reading.css';

export const metadata: Metadata = {
  title: '로앤가이드 - 변호사 만나기 전에 이것만 챙기세요',
  description:
    '전세보증금, 사기, 해고, 폭행 등 법률 문제 상담 전 준비사항을 1분 안에 정리해드립니다. 주요 법률 분야 무료 진단.',
  openGraph: {
    title: '로앤가이드 - 변호사 만나기 전에 이것만 챙기세요',
    description:
      '전세보증금, 사기, 해고, 폭행 등 법률 문제 상담 전 준비사항을 1분 안에 정리해드립니다. 주요 법률 분야 무료 진단.',
  },
  other: {
    // GA4 placeholder
    'google-analytics': '',
  },
};

// GA4 측정 ID. 환경변수 미설정 = 운영 속성. NEXT_PUBLIC_GA_ID="" (빈 문자열) 이면 gtag 를 로드하지 않는다
// → 로컬·프리뷰 클릭이 운영 통계에 섞이지 않게 하거나 별도 테스트 속성으로 보낼 때 사용 (web/.env.local.example).
const GA_ID = process.env.NEXT_PUBLIC_GA_ID === undefined ? 'G-DVMXWW15NR' : process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <meta name="google-site-verification" content="vL9P2IwiUGewHLUXc8epNWxdLtdZNtkAkim3QyaPiFU" />
        <meta name="naver-site-verification" content="c6424ae4789dfde31cbd8118570b55c09dcb2f24" />
        <meta name="naver-site-verification" content="3370cd24c2b12a5868d3e2bf9b28afb807031f55" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#1e40af" />
        <link rel="manifest" href="/manifest.json" />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="gtag" strategy="beforeInteractive">
              {`window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', location.pathname.indexOf('/diagnosis/') === 0
            ? { page_location: location.origin + location.pathname }
            : {});`}
            </Script>
          </>
        )}
      </head>
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 pt-14 md:pt-16">{children}</main>
        <LayoutShell />
      </body>
    </html>
  );
}
