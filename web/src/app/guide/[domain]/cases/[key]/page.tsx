import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { SeriesPage } from '@/components/GuideSeries';
import { topics, rulings, rulingUrl } from '@/lib/guide-series';

type Params = { domain: string; key: string };
export const dynamicParams = false;
export function generateStaticParams() {
  return rulings.map(({ domain, key }) => ({ domain, key }));
}

function find({domain,key}: Params) {
  const result = rulings.find(item => item.domain === domain && item.key === key);
  if (!result) notFound();
  return result;
}

export function generateMetadata({params}: {params: Params}): Metadata {
  const item = find(params);
  const title = item.title + ' | 로앤가이드';
  const description = item.answer;
  const url = 'https://www.lawnguide.co.kr' + rulingUrl(item);
  return { title, description, alternates:{canonical:url}, openGraph:{title,description,url,type:'article',siteName:'로앤가이드'} };
}

export default function Page({params}: {params: Params}) {
  const item = find(params);
  const parent = topics.find(t => t.domain === item.domain && t.key === item.topic);
  if (!parent) notFound();
  return <SeriesPage topic={parent} ruling={item} />;
}
