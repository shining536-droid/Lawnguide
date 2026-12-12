import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { findLawyerAd, getLawyerAdCandidates } from '@/lib/lawyer-ads';
import LawyerProfile from './LawyerProfile';

interface PageProps {
  params: { id: string };
}

/** 공개 후보(active+verified)만 정적 생성. 그 밖의 id 는 404 (dynamicParams=false) */
export function generateStaticParams() {
  return getLawyerAdCandidates().map((a) => ({ id: a.id }));
}
export const dynamicParams = false;

export function generateMetadata({ params }: PageProps): Metadata {
  const ad = findLawyerAd(getLawyerAdCandidates(), params.id);
  if (!ad) return {};
  return {
    title: `${ad.name} 광고 프로필 | 로앤가이드`,
    description: `${ad.firm} · ${ad.region}. 광고 프로필입니다. 전화·카카오톡·홈페이지로 사무소에 직접 연락할 수 있습니다.`,
    robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
    alternates: { canonical: `https://www.lawnguide.co.kr/lawyers/${ad.id}` },
  };
}

export default function LawyerProfilePage({ params }: PageProps) {
  const ad = findLawyerAd(getLawyerAdCandidates(), params.id);
  if (!ad) notFound();
  return <LawyerProfile ad={ad} />;
}
