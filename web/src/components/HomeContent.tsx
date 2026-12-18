'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LawnGuideArtwork, ReportIcon, Tick, TopicIcon, type TopicIconKey } from './home/HomeArtwork';
import './home/hero.css';
import './home/home.css';
import DomainIcon from './DomainIcon';
import LawyerAdList from './lawyer/LawyerAdList';
import { useVisibleAds } from './lawyer/useAdPeriod';
import { getLawyerAdCandidates } from '@/lib/lawyer-ads';

/* ─── 실제 결과 예시 3개 ─── */
interface ResultExample {
  domain: TopicIconKey | 'small-claims';
  badge: string;
  scenario: string;
  lawRef: string;
  documents: { label: string; have: boolean }[];
  actions: string[];
}

const RESULT_EXAMPLES: ResultExample[] = [
  {
    domain: 'small-claims',
    badge: '빌려준 돈',
    scenario: '친구한테 500만원 빌려줬는데 안 갚아요',
    lawRef: '민법 제598조(소비대차의 의의)',
    documents: [
      { label: '카톡 대화·송금 내역', have: true },
      { label: '차용증 (없어도 가능)', have: false },
    ],
    actions: [
      '계좌이체 내역·카톡 대화 증거 일체 보관',
      '약속한 상환일과 아직 받지 못한 금액 확인',
      '지급명령이나 소액사건재판을 이용할 수 있는지 검토',
    ],
  },
  {
    domain: 'wage',
    badge: '임금체불',
    scenario: '3개월째 월급이 밀리고 있어요',
    lawRef: '근로기준법 제43조(임금 지급) · 제36조(금품청산 14일)',
    documents: [
      { label: '급여명세서·근로계약서', have: true },
      { label: '출퇴근 기록·업무 지시 메신저', have: false },
    ],
    actions: [
      '고용노동부 임금체불 진정 접수 (증빙 일괄 제출)',
      '간이대지급금 신청 가능 여부 점검',
      '퇴사 시 이직확인서 사유 정확히 기재 요청',
    ],
  },
  {
    domain: 'divorce',
    badge: '외도 이혼',
    scenario: '배우자 외도 증거가 있는데 이혼하고 싶어요',
    lawRef: '민법 제840조 1호(부정행위) · 제843조(위자료)',
    documents: [
      { label: '사진·통화내역·메시지 기록', have: true },
      { label: '호텔·카드 결제 내역 (있으면 유리)', have: false },
    ],
    actions: [
      '외도 증거를 시간순으로 정리 (위자료 입증용)',
      '재산 현황 파악 — 분할 대상 재산 특정',
      '양육권·양육비 청구 전략 설계',
    ],
  },
];

/* ─── 인기 도메인 8개 ─── */
const POPULAR_DOMAINS = [
  { label: '사기/재산범죄', domain: 'fraud', desc: '사기 피해·혐의 대응' },
  { label: '폭행/상해', domain: 'assault', desc: '폭행·상해·협박' },
  { label: '성범죄', domain: 'sex-crime', desc: '성폭행·성추행' },
  { label: '이혼/가족', domain: 'divorce', desc: '이혼·재산분할·양육권' },
  { label: '전세/부동산', domain: 'jeonse', desc: '보증금·전세사기' },
  { label: '해고/임금', domain: 'dismissal', desc: '부당해고·임금체불' },
  { label: '음주운전', domain: 'dui', desc: '단속·사고 대응' },
  { label: '교통사고', domain: 'traffic-accident', desc: '합의·보험·과실' },
] as const;

// 한 버튼에 여러 분야가 표시되면, 진단 시작 전에 실제 분야를 고르게 한다.
const ENTRY_CHOICES: Partial<Record<TopicIconKey, [string, string][]>> = {
  dismissal: [
    ['dismissal', '해고 통보·부당해고'],
    ['wage', '임금체불·월급·수당'],
    ['retirement', '퇴직금·퇴직연금'],
    ['unemployment', '실업급여'],
  ],
  jeonse: [
    ['jeonse', '전월세 보증금·임대차 계약'],
    ['jeonse-fraud', '전세사기 의심·피해'],
    ['sangga', '상가 임대차·권리금'],
    ['real-estate-sale', '부동산 매매'],
    ['real-estate-auction', '부동산 경매'],
    ['neighbor-dispute', '이웃 간 분쟁·층간소음'],
  ],
  divorce: [
    ['divorce', '이혼·재산분할·양육권'],
    ['child-support', '양육비'],
    ['inheritance', '상속'],
  ],
};

function TopicShortcut({ item }: { item: typeof POPULAR_DOMAINS[number] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const choices = ENTRY_CHOICES[item.domain];
  const label = item.label.replace('/', '·');
  const tile = <><TopicIcon topic={item.domain} /><span>{label}</span></>;
  if (!choices) {
    return (
      <Link className="lg-shortcut" href={'/chat?domain=' + item.domain} title={item.desc}>
        {tile}<span className="sr-only">{item.desc}</span>
      </Link>
    );
  }
  const title = 'choose-' + item.domain;
  return (
    <>
      <button type="button" className="lg-shortcut" aria-haspopup="dialog" onClick={() => {
        if (dialog.current?.showModal) dialog.current.showModal();
        else window.location.assign('/guide');
      }}>{tile}</button>
      <dialog className="lgd-finder" ref={dialog} aria-labelledby={title}
        onClick={event => {
          const el = event.currentTarget;
          if (event.target !== el) return;
          const rect = el.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right ||
              event.clientY < rect.top || event.clientY > rect.bottom) el.close();
        }}>
        <div className="lgd-row">
          <h2 id={title}>{label} 무료진단</h2>
          <button type="button" className="lgd-search" aria-label="닫기" onClick={() => dialog.current?.close()}>×</button>
        </div>
        <p>어떤 문제로 도움이 필요하세요?</p>
        <div className="lgd-matches">
          {choices.map(([domain, text]) => (
            <Link key={domain} href={'/chat?domain=' + domain} onClick={() => dialog.current?.close()}>
              <strong>{text}</strong><ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          ))}
        </div>
      </dialog>
    </>
  );
}

/* ─── 분야별 카테고리 ─── */
interface DomainItem {
  id: string;
  name: string;
  desc: string;
}

interface Category {
  id: string;
  label: string;
  domains: DomainItem[];
}

const CATEGORIES: Category[] = [
  {
    id: 'safety',
    label: '성범죄/안전',
    domains: [
      { id: 'digital-sex-crime', name: '디지털성범죄', desc: '불법촬영, 유포, 딥페이크 등' },
      { id: 'sex-crime', name: '성범죄', desc: '성폭행, 성추행 등' },
      { id: 'sexual-harassment', name: '성희롱', desc: '직장 내 성희롱 등' },
      { id: 'stalking', name: '스토킹', desc: '반복적 따라다님, 연락 등' },
      { id: 'child-sex-crime', name: '아동성범죄', desc: '아동·청소년 대상 성범죄' },
      { id: 'prostitution', name: '성매매', desc: '성매매 피해 지원, 혐의 대응 등' },
    ],
  },
  {
    id: 'violence',
    label: '폭행/학교폭력',
    domains: [
      { id: 'assault', name: '폭행', desc: '폭행, 상해, 협박 등' },
      { id: 'school-violence', name: '학교폭력', desc: '물리적·언어적·사이버 폭력' },
    ],
  },
  {
    id: 'criminal',
    label: '형사/범죄',
    domains: [
      { id: 'fraud', name: '사기/재산범죄', desc: '사기 피해, 혐의 대응 등' },
      { id: 'drug-crime', name: '마약범죄', desc: '마약 관련 수사, 혐의 대응 등' },
      { id: 'defamation', name: '명예훼손/모욕', desc: '온라인·오프라인 명예훼손, 모욕 등' },
    ],
  },
  {
    id: 'traffic',
    label: '교통',
    domains: [
      { id: 'dui', name: '음주운전', desc: '음주운전 단속, 사고 대응 등' },
      { id: 'traffic-accident', name: '교통사고', desc: '합의, 보험, 과실 문제 등' },
    ],
  },
  {
    id: 'housing',
    label: '주거/부동산',
    domains: [
      { id: 'jeonse', name: '주택임대차', desc: '보증금 반환, 계약 갱신 등' },
      { id: 'jeonse-fraud', name: '전세사기 피해', desc: '전세사기 피해지원 제도 확인 등' },
      { id: 'sangga', name: '상가건물 임대차', desc: '권리금, 계약 해지 등' },
      { id: 'real-estate-sale', name: '부동산 매매', desc: '매매계약, 중도금, 하자 등' },
      { id: 'real-estate-auction', name: '부동산 경매', desc: '경매 절차, 배당 등' },
      { id: 'neighbor-dispute', name: '이웃 간 분쟁', desc: '소음, 누수, 경계 등' },
    ],
  },
  {
    id: 'labor',
    label: '노동/산재',
    domains: [
      { id: 'wage', name: '임금', desc: '체불임금, 최저임금 등' },
      { id: 'retirement', name: '퇴직급여', desc: '퇴직금 계산, DB/DC 등' },
      { id: 'dismissal', name: '해고근로자', desc: '부당해고, 해고예고 등' },
      { id: 'industrial-accident', name: '산재·산업재해', desc: '업무상 재해 인정과 보험급여 종합 안내' },
      { id: 'industrial-accident1', name: '산업재해보상보험 I', desc: '업무상 재해, 요양급여 등' },
      { id: 'industrial-accident2', name: '산업재해보상보험 II', desc: '장해급여, 유족급여 등' },
      { id: 'unemployment', name: '실업급여', desc: '수급자격, 신청 절차 등' },
    ],
  },
  {
    id: 'debt',
    label: '채무/민사',
    domains: [
      { id: 'small-claims', name: '소액사건재판', desc: '소액소송 절차 등' },
      { id: 'rehabilitation', name: '개인회생', desc: '채무 조정, 변제계획 등' },
      { id: 'bankruptcy', name: '개인파산', desc: '파산 신청, 면책 등' },
    ],
  },
  {
    id: 'family',
    label: '가족/상속',
    domains: [
      { id: 'divorce', name: '이혼', desc: '협의이혼, 재판이혼 등' },
      { id: 'child-support', name: '양육비', desc: '양육비 청구, 이행확보 등' },
      { id: 'inheritance', name: '상속', desc: '상속순위, 유류분 등' },
    ],
  },
];

/* ─── Arrow icon ─── */
function ArrowRight({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}

/* ─── Chevron icon for accordion ─── */
function ChevronDown({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  );
}

/** 분야 링크 카드 (분야별 안내 섹션 공용) */
function CategoryLink({ domain }: { domain: DomainItem }) {
  return (
    <Link
      href={`/chat?domain=${domain.id}`}
      className="group flex items-center justify-between gap-3 rounded-[14px] border border-brand-line bg-white px-4 py-3.5 transition-colors hover:border-brand-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-sky text-brand-primary">
        <DomainIcon domain={domain.id} size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <span className="break-keep text-[15px] font-semibold text-brand-ink group-hover:text-brand-accent">{domain.name}</span>
        <p className="mt-0.5 break-keep text-[13px] text-brand-muted">{domain.desc}</p>
      </div>
      <ArrowRight className="h-4 w-4 flex-shrink-0 text-gray-400 group-hover:text-brand-accent" />
    </Link>
  );
}

/** 홈에서만 쓰는 예시 탭. 자바스크립트를 끄면 세 예시와 진단 링크를 모두 읽을 수 있다. */
function Examples() {
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => setActive(0), []);

  return (
    <section id="examples" className="home-examples" aria-labelledby="examples-title" tabIndex={-1}>
      <div className="lg-wrap home-split">
        <div>
          <p className="home-overline">진단 예시</p>
          <h2 id="examples-title" className="home-title">이런 결과가 나옵니다</h2>
          <p className="home-description">상담 전 AI가 법조문 · 필요 자료 · 지금 할 일을 한 번에 정리해드립니다</p>
          {active !== null && (
            <div role="tablist" aria-label="진단 예시 선택" className="home-tabs">
              {RESULT_EXAMPLES.map((ex, index) => (
                <button key={ex.domain} type="button" role="tab" id={'tab-' + ex.domain}
                  tabIndex={active === index ? 0 : -1}
                  aria-selected={active === index} aria-controls={'example-' + ex.domain}
                  onClick={() => setActive(index)}
                  onKeyDown={event => {
                    const count = RESULT_EXAMPLES.length;
                    const next = { ArrowRight: (index + 1) % count, ArrowLeft: (index + count - 1) % count, Home: 0, End: count - 1 }[event.key];
                    if (next === undefined) return;
                    event.preventDefault();
                    setActive(next);
                    document.getElementById('tab-' + RESULT_EXAMPLES[next].domain)?.focus();
                  }}>
                  {ex.badge}
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          {RESULT_EXAMPLES.map((ex, index) => (
            <article key={ex.domain} className="home-report" id={'example-' + ex.domain}
              role={active === null ? undefined : 'tabpanel'} tabIndex={active === null ? undefined : 0}
              aria-labelledby={active === null ? undefined : 'tab-' + ex.domain}
              hidden={active !== null && active !== index}>
              <h3><TopicIcon topic={ex.domain === 'small-claims' ? 'fraud' : ex.domain} />&ldquo;{ex.scenario}&rdquo;</h3>
              <dl>
                <dt>해당 법조문</dt>
                <dd>{ex.lawRef}</dd>
                <dt>필요 자료</dt>
                <dd>
                  <ul>
                    {ex.documents.map(doc => (
                      <li key={doc.label} className="flex items-baseline gap-2">
                        <span aria-hidden="true" className={doc.have ? 'text-emerald-700' : 'text-slate-500'}>{doc.have ? '✓' : '○'}</span>
                        {doc.label}
                      </li>
                    ))}
                  </ul>
                </dd>
                <dt>지금 할 일</dt>
                <dd>
                  <ol className="ml-5 list-decimal space-y-1">
                    {ex.actions.map(action => <li key={action}>{action}</li>)}
                  </ol>
                </dd>
              </dl>
              {ex.domain === 'small-claims' ? (
                <div className="flex flex-wrap gap-x-6">
                  <Link href="/chat?domain=small-claims">빌려준 돈 돌려받기<ArrowRight className="h-4 w-4" /></Link>
                  <Link href="/chat?domain=fraud">사기가 의심돼요<ArrowRight className="h-4 w-4" /></Link>
                </div>
              ) : (
                <Link href={'/chat?domain=' + ex.domain}>
                  내 상황 AI로 무료 정리하기<ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </article>
          ))}
          <p className="mt-4 text-[13px] leading-relaxed text-slate-600">위 결과는 AI 요약 예시이며, 법적 효력을 갖는 유권해석이 아닙니다.</p>
        </div>
      </div>
    </section>
  );
}

export default function HomeContent() {
  const [expandedCategories, setExpandedCategories] = useState(false);
  const adCandidates = useVisibleAds(getLawyerAdCandidates());

  return (
    <div className="lg-home">
      <section className="lg-hero">
        <div className="lg-wrap lg-stage">
          <div className="lg-copy">
            <div className="lg-kicker">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 1v7m-3.5-3.5h7"/></svg>
              법률정보 · 상담 준비
            </div>
            <h1>
              <span className="block">막막한 법률 문제,</span>
              <span className="block"><em>무엇부터</em> 해야 할지 정리하세요.</span>
            </h1>
            <p>상황에 맞는 법률정보와 준비 자료를 확인하고,<br className="lg-wide" /> 필요한 다음 단계를 찾아보세요.</p>
            <div className="lg-actions">
              <Link href="/chat" className="lg-go">AI 무료 법률진단<ArrowRight /></Link>
              <a href="#examples" className="lg-other"><ReportIcon />결과 예시 보기</a>
            </div>
            <div className="lg-perks">
              <span><Tick />회원가입 없음</span><span><Tick />짧은 선택형 질문</span>
            </div>
          </div>
          <LawnGuideArtwork />
        </div>
      </section>

      <section className="lg-topics lg-wrap">
        <div className="lg-heading">
          <h2>어떤 문제로 고민하고 계세요?</h2>
          <Link href="/guide" aria-label="분야별 가이드 보기">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>전체 분야 보기
          </Link>
        </div>
        <ul className="lg-list" role="list" aria-label="많이 찾는 분야">
          {POPULAR_DOMAINS.map(d => (
            <li key={d.domain}><TopicShortcut item={d} /></li>
          ))}
        </ul>
      </section>

      {/* 광고의 노출 조건, 방문별 순서와 placement는 기존 구성 그대로 유지한다. */}
      {adCandidates.length > 0 && (
        <section className="home-ads" aria-label="변호사 광고">
          <div className="lg-wrap">
            <LawyerAdList
              candidates={adCandidates}
              placement="home"
              columns={3}
              title="변호사 광고"
              description="분야와 사무소 정보를 보고 직접 선택하세요. 광고 프로필을 확인하고 전화·카카오톡·홈페이지 중 원하는 방법으로 직접 연락할 수 있습니다."
              emptyMode="hide"
              moreHref="/lawyers"
            />
            <p className="mt-3 text-[13px] text-brand-muted">
              비용 부담 없이 먼저 상담하려면 대한법률구조공단 132 · 고용노동부 1350 · 여성긴급전화 1366
            </p>
          </div>
        </section>
      )}

      <Examples />

      {/* ========== ③ 숫자로 증명 (4-배지) ========== */}
      <section className="home-stats">
        <div className="container-wide">
          <div className="mx-auto grid max-w-4xl grid-cols-2 gap-6 sm:grid-cols-4 md:gap-8">
            <div className="flex flex-col items-center text-center">
              <span className="text-2xl font-bold text-brand-ink md:text-3xl lg:text-4xl">110,000+</span>
              <span className="mt-2 text-xs font-medium text-brand-muted md:text-sm">법률 데이터</span>
            </div>
            <div className="flex flex-col items-center text-center">
              {/* 마케팅 표기는 정확한 카운트를 하드코딩하지 않는다 (허브 통합·추가 시 유지보수 리스크).
                  실제 개수가 필요한 화면은 DOMAINS.length 를 쓸 것. */}
              <span className="text-2xl font-bold text-brand-ink md:text-3xl lg:text-4xl">30여 개</span>
              <span className="mt-2 text-xs font-medium text-brand-muted md:text-sm">법률 분야</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <span className="text-2xl font-bold text-brand-ink md:text-3xl lg:text-4xl">선택형</span>
              <span className="mt-2 text-xs font-medium text-brand-muted md:text-sm">짧은 질문, 타이핑 없음</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <span className="text-2xl font-bold text-brand-primary md:text-3xl lg:text-4xl">무료</span>
              <span className="mt-2 text-xs font-medium text-brand-muted md:text-sm">회원가입 없음</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========== ⑤ 왜 상담 전 준비가 중요한가 ========== */}
      <section className="home-prep">
        <div className="container-wide">
          <div className="mx-auto max-w-4xl">
            <h2 className="section-title mb-10 text-center">왜 상담 전 준비가 중요한가요?</h2>

            {/* 블록 1: 비용 문제 */}
            <div className="card mb-5 p-6 md:p-7">
              <div className="flex items-start gap-3">
                <TopicIcon topic="fraud" />
                <div>
                  <p className="text-[15px] font-bold text-brand-ink md:text-base">변호사 상담은 보통 30분에 10만원 내외입니다</p>
                  <p className="mt-2 break-keep text-[15px] leading-relaxed text-brand-text md:text-base">
                    준비 없이 가면 30분 중 20분을 상황 설명에 쓰고, 정작 전략 논의는 10분밖에 못 합니다.
                  </p>
                </div>
              </div>
            </div>

            {/* 블록 2: 사전 정리 효과 */}
            <div className="card mb-5 p-6 md:p-7">
              <div className="flex items-start gap-3">
                <TopicIcon topic="dui" />
                <div className="flex-1">
                  <p className="text-[15px] font-bold text-brand-ink md:text-base">로앤가이드로 미리 정리하면</p>
                  <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-brand-text md:text-base">
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5 text-brand-primary">✓</span>
                      <span>내 상황이 어떤 법률 쟁점인지 정리됩니다</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5 text-brand-primary">✓</span>
                      <span>필요한 증거와 서류가 무엇인지 파악됩니다</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5 text-brand-primary">✓</span>
                      <span>보유 자료와 부족한 자료가 구분됩니다</span>
                    </li>
                  </ul>
                  <p className="mt-4 rounded-lg bg-brand-sky px-4 py-3 text-[15px] leading-relaxed text-brand-ink">
                    정리된 내용을 변호사에게 보여주면 상담 시간을 줄이고 핵심 전략 논의로 바로 들어갈 수 있습니다.
                  </p>
                </div>
              </div>
            </div>

            {/* 블록 3: 결정적 차이 */}
            <div className="card-sky mb-8 p-6 md:p-7">
              <div className="flex items-start gap-3">
                  <div>
                  <p className="break-keep text-[15px] leading-relaxed text-brand-ink md:text-base">
                    <strong>&ldquo;뭘 준비해야 할지 몰라서요&rdquo;</strong> 보다
                    <br />
                    <strong>&ldquo;여기까지 정리해왔습니다&rdquo;</strong>가
                    <br />
                    훨씬 정확한 상담으로 이어집니다.
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="text-center">
              <Link href="/chat" className="btn-primary btn-lg">
                무료로 내 상황 정리하기
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-3 text-xs text-brand-muted">개인정보 저장 안 함 · 무료 · 회원가입 없음</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========== "이 외에도 여러 분야" 연결 문구 ========== */}
      <div className="bg-white px-4 pb-12 text-center">
        <p className="text-[15px] text-brand-muted md:text-base">보증금·사기·해고·폭행 외에도</p>
        <p className="mt-1 text-[15px] text-brand-muted md:text-base">
          <span className="font-bold text-brand-ink">음주운전</span>, <span className="font-bold text-brand-ink">명예훼손</span>,{' '}
          <span className="font-bold text-brand-ink">이혼</span>, <span className="font-bold text-brand-ink">성범죄</span> 등
        </p>
        <p className="mt-1 text-[15px] text-brand-muted md:text-base">
          <span className="font-bold text-brand-primary">30여 개 법률 분야</span>를 지원합니다
        </p>
      </div>

      {/* ========== ⑥ 분야별 안내 (접기/펼치기) ========== */}
      <section className="home-directory">
        <div className="lg-wrap">
          <div className="lg-heading">
            <h2 className="home-title">분야별 안내</h2>
            <Link href="/guide">전체 가이드 보기<ArrowRight /></Link>
          </div>
          <div id="home-groups" className="mt-5">
            {CATEGORIES.slice(0, expandedCategories ? CATEGORIES.length : 4).map(cat => (
              <div className="home-group" key={cat.id}>
                <h3>{cat.label}</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {cat.domains.map(domain => <CategoryLink key={domain.id} domain={domain} />)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <button type="button" className="btn-secondary rounded-full px-6" aria-controls="home-groups"
              aria-expanded={expandedCategories} onClick={() => setExpandedCategories(value => !value)}>
              {expandedCategories ? '접기' : '더 많은 분야 보기'}
              <ChevronDown className={expandedCategories ? 'h-4 w-4 rotate-180' : 'h-4 w-4'} />
            </button>
          </div>
        </div>
      </section>

      {/* ========== ⑦ FAQ ========== */}
      <section id="faq" className="home-faq">
        <div className="lg-wrap home-split">
          <h2 className="home-title">자주 묻는 질문</h2>
          <div className="min-w-0">
            {[
              { q: '로앤가이드는 어떤 서비스인가요?', a: '법률 문제가 생겼을 때, 변호사를 만나기 전에 지금 해야 할 일, 준비서류, 주의사항을 짧은 선택형 질문으로 정리해주는 무료 법률 준비 도우미입니다. 생성형 AI가 아니라 미리 설계된 질문 분기와 정리된 법률정보를 바탕으로 자동 안내합니다.' },
              { q: '정말 무료인가요?', a: '네, 완전 무료입니다. 회원가입도 필요 없고, 모든 진단과 결과 확인에 비용이 없습니다.' },
              { q: '어떤 분야를 지원하나요?', a: '사기, 폭행, 성범죄, 이혼, 전세, 해고, 음주운전, 교통사고, 명예훼손, 마약, 상속, 학교폭력 등 30여 개 법률 분야를 지원합니다.' },
              { q: '진단 결과는 법적 효력이 있나요?', a: '아닙니다. 로앤가이드의 결과는 법적 효력을 갖는 유권해석이 아닙니다. 정확한 판단은 전문가 상담을 받으시기 바랍니다. 상담 전 준비를 돕는 참고 자료로 활용해주세요.' },
              { q: '개인정보는 안전한가요?', a: '진단에서 선택하신 답변은 서버로 전송되거나 저장되지 않고 브라우저 안에서만 처리되며, 페이지를 닫으면 사라집니다. 다만 사이트 이용 통계를 위해 Google 애널리틱스(GA4)가 쿠키와 기기·방문 정보를 수집합니다. 자세한 내용은 개인정보처리방침에서 확인하실 수 있습니다.' },
            ].map((item, i) => (
              <details key={i} className="group border-b border-brand-line">
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-[15px] font-semibold text-brand-ink md:text-base">
                  <span>{item.q}</span>
                  <ChevronDown className="h-4 w-4 flex-shrink-0 text-gray-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="pb-5 text-[15px] leading-relaxed text-brand-text">{item.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ========== ⑧ 하단 CTA ========== */}
      <section className="home-cta">
        <div className="container-wide">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="section-title">
              변호사 만나기 전,
              <br />
              상담 준비를 먼저 정리해 보세요
            </h2>
            <div className="mt-8">
              <Link href="/chat" className="btn-primary btn-lg">
                무료 AI 법률 도우미 시작
              </Link>
            </div>
            <p className="mt-6 text-xs text-brand-muted">개인정보 저장 안 함 · 무료 · 회원가입 없음</p>
          </div>
        </div>
      </section>
    </div>
  );
}
