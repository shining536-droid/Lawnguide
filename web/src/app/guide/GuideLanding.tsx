'use client';

import { useId, useMemo, useState } from 'react';
import Link from 'next/link';
import type { DomainMeta } from '@/lib/domains';
import { GROUPS, SEARCH_KEYWORDS } from '@/lib/guide-search';
import { hasTopicIcon, TopicIcon } from '@/components/home/HomeArtwork';
import './directory.css';
import DomainCard from '@/components/DomainCard';
import DomainIcon from '@/components/DomainIcon';

// 인기 8개 (기본 노출)
const POPULAR_IDS = [
  'fraud',
  'assault',
  'sex-crime',
  'divorce',
  'jeonse',
  'dismissal',
  'dui',
  'traffic-accident',
];

// 카테고리 필터 (필터 id 는 기존과 동일 — 외부 링크·계측 영향 없음)
const FILTERS = [
  { id: 'all', label: '전체' },
  { id: 'labor', label: '노동' },
  { id: 'criminal', label: '형사' },
  { id: 'family', label: '가족' },
  { id: 'housing', label: '부동산' },
  { id: 'traffic', label: '교통' },
] as const;

type FilterId = typeof FILTERS[number]['id'];

const DOMAIN_CATEGORY: Record<string, Exclude<FilterId, 'all'>> = {
  // 노동
  wage: 'labor',
  retirement: 'labor',
  dismissal: 'labor',
  unemployment: 'labor',
  'industrial-accident': 'labor',
  'industrial-accident1': 'labor',
  'industrial-accident2': 'labor',
  'sexual-harassment': 'labor',
  // 형사
  fraud: 'criminal',
  assault: 'criminal',
  'sex-crime': 'criminal',
  'child-sex-crime': 'criminal',
  'digital-sex-crime': 'criminal',
  defamation: 'criminal',
  stalking: 'criminal',
  'drug-crime': 'criminal',
  prostitution: 'criminal',
  'school-violence': 'criminal',
  // 가족
  divorce: 'family',
  'child-support': 'family',
  inheritance: 'family',
  // 부동산
  jeonse: 'housing',
  'jeonse-fraud': 'housing',
  sangga: 'housing',
  'real-estate-sale': 'housing',
  'real-estate-auction': 'housing',
  'neighbor-dispute': 'housing',
  // 교통
  dui: 'traffic',
  'traffic-accident': 'traffic',
  // 기타 (소액)
  'small-claims': 'criminal',
  rehabilitation: 'criminal',
  bankruptcy: 'criminal',
};

function normalize(s: string) {
  return s.toLowerCase().replace(/\s+/g, '');
}

export default function GuideLanding({ domains }: { domains: DomainMeta[] }) {
  const [filter, setFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState('');
  const searchId = useId();
  const resultsId = useId();

  const byId = useMemo(() => new Map(domains.map((d) => [d.id, d])), [domains]);

  const popular = POPULAR_IDS.map((id) => byId.get(id)).filter((d): d is DomainMeta => d !== undefined);

  // 그룹에 배정되지 않은 분야도 누락되지 않도록 "기타" 로 모은다.
  const groups = useMemo(() => {
    const assigned = new Set(GROUPS.flatMap((g) => g.ids));
    const rest = domains.filter((d) => !assigned.has(d.id));
    const list = GROUPS.map((g) => ({
      ...g,
      items: g.ids.map((id) => byId.get(id)).filter((d): d is DomainMeta => d !== undefined),
    })).filter((g) => g.items.length > 0);
    if (rest.length > 0) list.push({ id: 'etc', label: '기타', ids: rest.map((d) => d.id), items: rest });
    return list;
  }, [domains, byId]);

  const trimmed = query.trim();
  const searching = trimmed.length > 0;

  const searchResults = useMemo(() => {
    if (!searching) return [];
    const tokens = normalize(trimmed).split(/[,/·]/).filter(Boolean);
    return domains.filter((d) => {
      const hay = normalize(`${d.name} ${d.description} ${SEARCH_KEYWORDS[d.id] ?? ''}`);
      return tokens.every((t) => hay.includes(t));
    });
  }, [domains, searching, trimmed]);

  const filteredMode = filter !== 'all';
  const filteredList = domains.filter((d) => DOMAIN_CATEGORY[d.id] === filter);
  const activeFilterLabel = FILTERS.find((f) => f.id === filter)?.label;

  const clearSearch = () => setQuery('');

  return (
    <div className="lg-directory">
      <div className="directory-banner">
        <div className="directory-inner">
          <img className="directory-illustration" src="/lawnguide/art/hero-small.webp" width="540" height="420" alt="" />
          {/* ── 소개 ── */}
          <section className="directory-heading">
            <h1 className="break-keep text-[22px] font-bold leading-tight text-navy-700 md:text-3xl">
              어떤 <span>법률 문제</span>로 고민 중이신가요?
            </h1>
            <p className="break-keep text-sm text-brand-muted md:text-base">
              분야를 선택하면 필요한 절차와 준비자료를 확인할 수 있어요.
            </p>
          </section>

          {/* ── 검색 ── */}
          <section className="directory-search">
            <label htmlFor={searchId} className="sr-only">
              분야 검색
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-brand-muted">
                <DomainIcon name="search" size={18} />
              </span>
              <input
                id={searchId}
                type="search"
                inputMode="search"
                autoComplete="off"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) {
                    e.preventDefault();
                    clearSearch();
                  }
                }}
                placeholder="예: 보증금, 해고, 합의"
                aria-controls={resultsId}
                aria-describedby={`${searchId}-hint`}
                className="h-12 w-full rounded-[14px] border border-brand-line bg-brand-surface pl-10 pr-10 text-[15px] text-navy-700 placeholder:text-brand-muted/80 focus:border-brand-accent focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-accent/30 [&::-webkit-search-cancel-button]:appearance-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="검색어 지우기"
                  className="absolute inset-y-0 right-2 my-auto flex h-8 w-8 items-center justify-center rounded-full text-brand-muted hover:bg-white hover:text-navy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40"
                >
                  <DomainIcon name="x" size={16} />
                </button>
              )}
            </div>
            <p id={`${searchId}-hint`} className="sr-only">
              분야 이름이나 상황을 입력하면 아래 목록이 바로 걸러집니다. Esc 키로 지울 수 있습니다.
            </p>
          </section>

        </div>
      </div>
      <div className="directory-inner">
        {/* ── 카테고리 필터 (검색 중에는 숨김) ── */}
        {!searching && (
          <div className="directory-filters">
            <div className="flex flex-wrap" role="group" aria-label="분야 묶음 필터">
              {FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(f.id)}
                    className={
                      active
                        ? 'h-9 rounded-full bg-brand-primary px-4 text-sm font-semibold text-white'
                        : 'h-9 rounded-full border border-brand-line bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:border-brand-accent hover:text-brand-accent'
                    }
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── 본문 ── */}
        <div id={resultsId} className="mt-7 space-y-9" aria-live="polite">
          {searching ? (
            searchResults.length > 0 ? (
              <section>
                <SectionHeading>
                  &lsquo;{trimmed}&rsquo; 검색 결과 <span className="text-brand-muted">{searchResults.length}개</span>
                </SectionHeading>
                <DomainGrid items={searchResults} />
              </section>
            ) : (
              <section className="rounded-[14px] border border-dashed border-brand-line bg-brand-surface px-5 py-8 text-center">
                <p className="text-[15px] font-semibold text-navy-700">&lsquo;{trimmed}&rsquo;에 맞는 분야를 찾지 못했어요</p>
                <p className="mt-1.5 break-keep text-sm text-brand-muted">
                  다른 표현(예: 보증금, 해고, 합의)으로 다시 검색하거나, 어느 분야인지 모르겠다면 상황 정리부터 시작해보세요.
                </p>
                <div className="mt-4 flex flex-col items-center justify-center gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => { setFilter('all'); clearSearch(); }}
                    className="h-10 rounded-full border border-brand-line bg-white px-5 text-sm font-medium text-navy-700 hover:border-brand-accent hover:text-brand-accent"
                  >
                    전체 분야 보기
                  </button>
                  <Link
                    href="/chat"
                    className="inline-flex h-10 items-center rounded-full bg-brand-primary px-5 text-sm font-semibold text-white hover:bg-brand-primary-hover"
                  >
                    상황 정리 시작하기
                  </Link>
                </div>
              </section>
            )
          ) : filteredMode ? (
            <section>
              <SectionHeading>
                {activeFilterLabel} 분야 <span className="text-brand-muted">{filteredList.length}개</span>
              </SectionHeading>
              <DomainGrid items={filteredList} />
            </section>
          ) : (
            <>
              <section aria-labelledby="popular-heading">
                <SectionHeading id="popular-heading">많이 찾는 분야</SectionHeading>
                <ul className="directory-shortcuts">
                  {popular.map(({ id, name, description }) => (
                    <li key={id}>
                      <Link href={'/guide/' + id} title={description}>
                        {hasTopicIcon(id) ? <TopicIcon topic={id} /> : <DomainIcon domain={id} size={32} />}
                        <span>{name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="all-heading">
                <SectionHeading id="all-heading">
                  전체 분야 <span className="text-brand-muted">{domains.length}개</span>
                </SectionHeading>
                <div className="directory-groups">
                  {groups.map((g) => (
                    <div key={g.id} className="directory-group">
                      <h3 className="mb-3 text-[13px] font-semibold tracking-wide text-brand-muted">{g.label}</h3>
                      <DomainGrid items={g.items} />
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>

        {/* ── 전환: 기존 무료 상황 정리(/chat) 안내 ── */}
        <section className="directory-cta mt-10 rounded-[16px] border border-brand-line bg-brand-surface p-5 md:flex md:items-center md:justify-between md:p-6">
          <div>
            <h2 className="break-keep text-base font-bold text-navy-700 md:text-lg">어느 분야인지 모르겠다면</h2>
            <p className="mt-1 break-keep text-sm text-brand-muted">
              몇 가지 질문에 답하면 상담 전에 확인할 절차와 준비자료를 정리해 드려요. 무료이고 회원가입이 없으며, 답변은
              서버에 저장되지 않아요.
            </p>
          </div>
          <Link
            href="/chat"
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-brand-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover md:mt-0 md:w-auto md:shrink-0"
          >
            상황 정리 시작하기
            <DomainIcon name="chevron-right" size={16} />
          </Link>
        </section>
      </div>
    </div>
  );
}

function SectionHeading({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-3.5 text-[15px] font-bold text-navy-700 md:text-base">
      {children}
    </h2>
  );
}

function DomainGrid({ items }: { items: DomainMeta[] }) {
  if (items.length === 0) {
    return <p className="py-8 text-center text-sm text-brand-muted">해당 분야가 없습니다.</p>;
  }
  return (
    <ul className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4" role="list">
      {items.map((d) => (
        <li key={d.id} className="min-w-0">
          <DomainCard href={`/guide/${d.id}`} domainId={d.id} name={d.name} description={d.description} />
        </li>
      ))}
    </ul>
  );
}
