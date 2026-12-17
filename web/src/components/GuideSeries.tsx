import Link from 'next/link';
import { getDomainMeta } from '@/lib/domains';
import { groupPath, questionGroups } from '@/lib/guide-questions';
import { articles, topics, rulings, hubUrl, rulingUrl, type Topic, type Ruling } from '@/lib/guide-series';
import ScrollDepthTracker from './ScrollDepthTracker';
import CtaButton from './CtaButton';
import GuideLawyerAds from './lawyer/GuideLawyerAds';

const row = 'flex min-h-12 items-center justify-between gap-3 py-3 text-sm font-semibold leading-6 text-blue-800 hover:underline focus-visible:outline-blue-700 sm:text-base';
const heading = 'text-xl font-bold tracking-tight text-slate-900';
const box = 'rounded-2xl border border-slate-200 bg-white p-5 sm:p-7';
const origin = 'https://www.lawnguide.co.kr';

export function TopicDirectory({domain}: {domain: string}) {
  const matches = topics.filter(t => t.domain === domain);
  const extra = questionGroups.filter(g => g.domain === domain);
  if (!matches.length && !extra.length) return null;
  return (
    <nav className={box + ' mb-8'} aria-label="세부 주제">
      <h2 className={heading}>내 상황에 맞는 주제 찾기</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {matches.map(t => <Link href={hubUrl(t)} key={t.key} className="rounded-xl bg-blue-50 px-4 py-4 hover:bg-blue-100">
          <span className="font-bold text-blue-800">{t.name} →</span>
          <span className="mt-1 block text-sm leading-6 text-slate-700">{t.question}</span>
        </Link>)}
        {extra.map(g => <Link href={groupPath(g)} key={g.key} className="rounded-xl bg-blue-50 px-4 py-4 hover:bg-blue-100">
          <span className="font-bold text-blue-800">{g.title} →</span>
          <span className="mt-1 block text-sm leading-6 text-slate-700">{g.lead}</span>
        </Link>)}
      </div>
    </nav>
  );
}

export function SeriesPage({topic, ruling}: {topic: Topic; ruling?: Ruling}) {
  const { domain } = topic;
  const name = getDomainMeta(domain)!.name;
  const title = ruling?.title ?? topic.name;
  const path = ruling ? rulingUrl(ruling) : hubUrl(topic);
  const isOrder = ruling && 'kind' in ruling && ruling.kind === '결정';
  const slug = ruling?.key ?? topic.key;
  const crumbs = [{label:'홈', href:'/'}, {label:name, href:'/guide/'+domain}, {label:topic.name, href:hubUrl(topic)}];
  if (ruling) crumbs.push({label:title, href:path});
  const json = {
    '@context':'https://schema.org',
    '@graph': [
      { '@type':'BreadcrumbList', itemListElement: crumbs.map(({label,href},i) =>
        ({ '@type':'ListItem', position:i+1, name:label, item:origin+href })) },
      ruling ? { '@type':'Article', headline:title, url:origin+path, citation:ruling.ref,
        author:{'@type':'Organization',name:'로앤가이드'}, description:ruling.answer }
        : { '@type':'CollectionPage', name:title, url:origin+path, description:topic.lead,
          mainEntity:{'@type':'ItemList',itemListElement:topic.sections.flatMap(s => s.links).map((v,i) =>
            ({'@type':'ListItem',position:i+1,name:v.title,url:origin+v.href}))} },
    ],
  };
  const related = rulings.filter(r => r.topic === topic.key && r !== ruling);
  const hasOrder = related.some(r => 'kind' in r && r.kind === '결정');
  const hasJudgment = related.some(r => !('kind' in r) || r.kind !== '결정');
  const relatedHeading = hasOrder && hasJudgment
    ? '관련 판례 해설'
    : hasOrder ? '결정문으로 읽는 사례' : '판결문으로 읽는 사례';
  const cta = {pageDomain:domain,pageSlug:slug};
  return <article className="min-h-screen bg-slate-50 pb-24 text-slate-800">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g,'\\u003c') }} />
    <ScrollDepthTracker {...cta} trackGuideLinks />
    <header className="bg-[#112e53] text-white">
      <div className="mx-auto max-w-3xl px-5 pb-10 pt-7 sm:px-8 sm:pb-12">
        <nav aria-label="현재 위치" className="mb-7 flex flex-wrap gap-2 text-sm text-blue-100">
          {crumbs.slice(0,-1).map(v => <span key={v.href}><Link href={v.href} className="underline underline-offset-4">{v.label}</Link>  /</span>)}
          <span>{ruling ? '판례 해설' : '주제별 안내'}</span>
        </nav>
        <p className="text-sm font-semibold text-teal-200">{ruling ? `대법원 · ${ruling.date.replace(/-/g,'. ')}. ${isOrder ? '자' : '선고'} · ${ruling.number}` : `${name} · 상황별 질문 10개`}</p>
        <h1 className="mt-3 break-keep text-2xl font-bold leading-snug tracking-tight sm:text-3xl sm:leading-snug">{title}</h1>
        {!ruling && <p className="mt-5 font-semibold text-white">{topic.question}</p>}
        <p className="mt-3 leading-7 text-blue-50">{ruling?.answer ?? topic.lead}</p>
      </div>
    </header>
    <div className="mx-auto max-w-3xl space-y-5 px-4 pt-6 sm:px-8" data-guide-zone={ruling ? 'case' : 'topic'}>
      {ruling ? <>
        <section className={box}>
          {[['사건의 경위',ruling.story],['대법원이 판단한 이유',ruling.decision],['내 상황과 비교할 때',ruling.caution]].map(([label,text],i) =>
            <div key={label} className={i ? 'mt-7 border-t border-slate-100 pt-6' : ''}>
              <h2 className={heading}>{label}</h2><p className="mt-3 leading-7">{text}</p>
            </div>)}
          <a href={ruling.ref} className={row+' mt-3 underline underline-offset-4'} target="_blank" rel="noopener noreferrer">국가법령정보센터 · 대법원 {ruling.number} {isOrder ? '결정문' : '판결문'} ↗</a>
        </section>
        <section className={box}><h2 className={heading}>준비할 자료</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 marker:text-blue-600">{ruling.evidence.map(text=><li key={text}>{text}</li>)}</ul>
        </section>
        <section className={box}><h2 className={heading}>관련 법률정보</h2>
          {ruling.links.map(href=><Link key={href} href={href} className={row}>{articles.get(href)!.title} <span aria-hidden>→</span></Link>)}
          <Link className={row} href={hubUrl(topic)}>{topic.name} 전체 보기 →</Link>
        </section>
      </> : topic.sections.map((s,i) => <section className={box} key={s.label}>
        <h2 className={heading}><span className="mr-3 text-sm text-teal-700">0{i+1}</span>{s.label}</h2>
        <ul className="mt-3 divide-y divide-slate-100">{s.links.map(l => <li key={l.href}><Link href={l.href} className={row}>{l.title}<span aria-hidden>→</span></Link></li>)}</ul>
      </section>)}
      {related.length>0 && <section className={box}><h2 className={heading}>{relatedHeading}</h2>
        {related.map(r => <Link key={r.key} href={rulingUrl(r)} className={row}>{r.title}<span aria-hidden>→</span></Link>)}
      </section>}
      <aside className="rounded-2xl bg-blue-50 p-5 sm:p-7">
        <h2 className={heading}>내 상황을 정리해 볼까요?</h2>
        <p className="mb-4 mt-2 text-sm leading-6">개별 사건은 사실관계와 적용 법령에 따라 결과가 달라질 수 있어요. 이름이나 연락처 등 개인정보는 입력하지 마세요.</p>
        <div className="flex flex-wrap gap-3">
          <CtaButton {...cta} href={'/chat?domain='+domain} ctaType="bottom_diagnosis" ctaLocation="guide_bottom" className="rounded-xl bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800">AI로 무료 진단 시작하기</CtaButton>
          <CtaButton {...cta} href={'/diagnosis/'+domain} ctaType="mid_diagnosis" ctaLocation="guide_mid" className="rounded-xl border border-blue-200 bg-white px-5 py-3 font-semibold text-blue-800">단계별 질문으로 정리하기</CtaButton>
        </div>
      </aside>
      <GuideLawyerAds domain={domain} />
      <nav className="flex flex-wrap justify-between gap-3 text-sm font-semibold text-slate-600"><Link className="py-3" href={'/guide/'+domain}>← {name} 전체 보기</Link><Link className="py-3" href="/">로앤가이드 홈 →</Link></nav>
    </div>
  </article>;
}
