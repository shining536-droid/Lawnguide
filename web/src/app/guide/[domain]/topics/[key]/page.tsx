import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SeriesPage } from '@/components/GuideSeries';
import { topics, hubUrl } from '@/lib/guide-series';

type Params = { domain: string; key: string };
export const dynamicParams = false;
export function generateStaticParams() {
  return topics.map(({ domain, key }) => ({ domain, key }));
}

function find({domain,key}: Params) {
  const result = topics.find(item => item.domain === domain && item.key === key);
  if (!result) notFound();
  return result;
}

export function generateMetadata({params}: {params: Params}): Metadata {
  const item = find(params);
  const title = item.name + ' | 로앤가이드';
  const description = item.lead;
  const url = 'https://www.lawnguide.co.kr' + hubUrl(item);
  return { title, description, alternates:{canonical:url}, openGraph:{title,description,url,type:'website',siteName:'로앤가이드'} };
}

export default function Page({params}: {params: Params}) {
  const item = find(params);
  return <SeriesPage topic={item} />;
}
