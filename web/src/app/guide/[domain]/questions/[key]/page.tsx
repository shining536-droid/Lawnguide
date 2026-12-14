import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { questionPages } from '@/lib/guide-questions';
import { QuestionGuide, guideMetadata } from '@/components/QuestionGuide';

type Props = { params: { domain: string; key: string } };
export const dynamicParams = false;

export function generateStaticParams() {
  return questionPages.map(({group, question}) => ({domain: group.domain, key: question.key}));
}

function lookup({domain, key}: Props['params']) {
  return questionPages.find(p => p.group.domain === domain && p.question.key === key) ?? notFound();
}

export function generateMetadata({params}: Props): Metadata {
  const {group, question} = lookup(params);
  return guideMetadata(group, question);
}

export default function Page({params}: Props) {
  return <QuestionGuide {...lookup(params)} />;
}
