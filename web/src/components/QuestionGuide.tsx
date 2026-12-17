import Link from 'next/link';
import type { Metadata } from 'next';
import { getDomainMeta } from '@/lib/domains';
import { caseLinks, groupPath, questionDate, questionPath, type Group, type Question } from '@/lib/guide-questions';
import CtaButton from './CtaButton';
import ScrollDepthTracker from './ScrollDepthTracker';
import GuideLawyerAds from './lawyer/GuideLawyerAds';

const origin = 'https://www.lawnguide.co.kr';
const panel = 'rounded-2xl border border-slate-200 bg-white p-5 sm:p-7';
const heading = 'text-lg font-bold tracking-tight text-slate-900 sm:text-xl';
const link = 'flex min-h-12 items-center justify-between gap-4 py-3 font-semibold leading-6 text-blue-800 hover:underline';

function summary(group: Group, q?: Question) {
  return {
    url: origin + (q ? questionPath(group, q) : groupPath(group)),
    name: q?.title ?? group.title,
    description: q?.answer ?? group.rule,
  };
}

export function guideMetadata(group: Group, q?: Question): Metadata {
  const {url, name, description} = summary(group, q);
  const field = getDomainMeta(group.domain)!.name;
  const context = q && !name.includes(field) && name.length < 46 ? ' · ' + field : '';
  const title = name + context + ' | 로앤가이드';
  return { title, description, alternates: {canonical: url},
    openGraph: {title, description, url, type: q ? 'article' : 'website', siteName: '로앤가이드'} };
}

export function QuestionGuide({group, question: q}: {group: Group; question?: Question}) {
  const {domain} = group;
  const field = getDomainMeta(domain)!.name;
  const {url, name, description} = summary(group, q);
  const crumbs = [{name:'홈', path:'/'}, {name:field, path:'/guide/'+domain}, {name:group.title, path:groupPath(group)}];
  if (q) crumbs.push({name, path:questionPath(group, q)});
  const refs = [...group.laws, ...group.judgments];
  const cases = caseLinks(group);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {'@type': 'BreadcrumbList', itemListElement: crumbs.map((c,i) => ({
        '@type':'ListItem', position:i+1, name:c.name, item:origin+c.path,
      }))},
      q ? {
        '@type':'Article', headline:name, description, url, mainEntityOfPage:url,
        dateModified:questionDate, author:{'@type':'Organization', name:'로앤가이드'},
        citation:refs.map(r=>r.ref),
      } : {
        '@type':'CollectionPage', name, url, description,
        mainEntity:{'@type':'ItemList', itemListElement:group.questions.map((item,i)=>({
          '@type':'ListItem', position:i+1, name:item.title, url:origin+questionPath(group,item),
        }))},
      },
    ],
  };
  const actions = {pageDomain:domain, pageSlug:q?.key ?? group.key};
  const links = <nav className={panel} aria-label="같은 주제의 질문">
    <h2 className={heading}>{q ? '함께 볼 질문' : group.lead}</h2>
    <ul className="mt-3 divide-y divide-slate-100">
      {group.questions.filter(item => item !== q).map(item => <li key={item.key}>
        <Link href={questionPath(group,item)} className={link}>
          <span>{item.title}{!q && <span className="mt-1 block text-sm font-normal text-slate-600">{item.intent}</span>}</span>
          <span aria-hidden="true">→</span>
        </Link>
      </li>)}
    </ul>
    {q && <Link className={link+' border-t border-slate-100'} href={groupPath(group)}>← {group.title}</Link>}
  </nav>;
  return <article className="min-h-screen break-keep bg-slate-50 pb-20 text-slate-800">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}} />
    <ScrollDepthTracker {...actions} trackGuideLinks />
    <header className="bg-[#112e53] text-white">
      <div className="mx-auto max-w-3xl px-5 pb-10 pt-7 sm:px-8">
        <nav aria-label="현재 위치" className="mb-6 flex flex-wrap gap-2 text-sm text-blue-100">
          {crumbs.slice(0,-1).map(c=><span key={c.path}><Link className="underline underline-offset-4" href={c.path}>{c.name}</Link> /</span>)}
          <span>{q ? '상황별 질문' : '세부 주제'}</span>
        </nav>
        <p className="text-sm font-semibold text-teal-200">{field} · {q?.intent ?? '상황별 질문 '+group.questions.length+'개'}</p>
        <h1 className="mt-3 text-2xl font-bold leading-snug tracking-tight sm:text-3xl sm:leading-snug">{name}</h1>
        <p className="mt-4 leading-7 text-blue-50">{description}</p>
      </div>
    </header>
    <div className="mx-auto max-w-3xl space-y-5 px-4 pt-6 leading-7 sm:px-8" data-guide-zone={q?'question':'topic'}>
      {q ? <section className={panel}>
        <h2 className={heading}>상황을 예로 들면</h2><p className="mt-2">{q.example}</p>
        <div className="mt-6 rounded-xl bg-teal-50 p-4 text-teal-950">
          <h2 className="font-bold">지금 확인할 자료</h2><p className="mt-1">{q.action}</p>
        </div>
      </section> : links}
      <section className={panel}>
        {q && <><h2 className={heading}>판단 기준</h2><p className="mb-6 mt-2">{group.rule}</p></>}
        <h2 className={heading}>대법원은 어떻게 봤나요?</h2>
        <p className="mt-2">{group.holding}</p>
        <p className="mt-3 border-l-2 border-teal-600 pl-4 text-slate-700">{group.caution}</p>
        {cases.map(c => <Link key={c.href} href={c.href} className={link+' mt-3'}>판례 해설 · {c.title}<span aria-hidden="true">→</span></Link>)}
        {domain === 'assault' && <Link href="/guide/assault/accused-of-assault-where-to-start" className={link}>폭행 고소 초기 대응 과정 보기 →</Link>}
        <h3 className="mt-5 border-t border-slate-200 pt-5 font-bold">국가법령정보센터 원문</h3>
        <ul className="mt-2 text-sm">{refs.map(r=><li key={r.ref}><a className="inline-block py-2 text-blue-800 underline underline-offset-4" href={r.ref} target="_blank" rel="noopener noreferrer">{r.caption} ↗</a></li>)}</ul>
        <p className="mt-3 text-xs leading-5 text-slate-600">원문 확인 <time dateTime={questionDate}>{questionDate}</time> · 예시는 이해를 돕기 위한 가상 상황입니다. 실제 사건은 당시 적용 법령과 구체적 사실에 따라 결과가 달라집니다.</p>
      </section>
      {q && links}
      <aside className="rounded-2xl bg-blue-50 p-5 sm:p-7">
        <h2 className={heading}>내 상황을 정리해 볼까요?</h2>
        <p className="mt-2 text-sm text-slate-700">이름과 연락처 등 개인정보는 입력하지 마세요.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <CtaButton {...actions} href={'/chat?domain='+domain} ctaType="bottom_diagnosis" ctaLocation="guide_bottom" className="rounded-xl bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800">AI로 무료 진단 시작하기</CtaButton>
          <CtaButton {...actions} href={'/diagnosis/'+domain} ctaType="mid_diagnosis" ctaLocation="guide_mid" className="rounded-xl border border-blue-200 bg-white px-5 py-3 font-semibold text-blue-800">단계별 질문으로 정리하기</CtaButton>
        </div>
      </aside>
      <GuideLawyerAds domain={domain} />
    </div>
  </article>;
}
