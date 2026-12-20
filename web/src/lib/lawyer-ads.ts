/**
 * 변호사 광고 — 게재 조건·분야 필터·검증·KST 표시 (순수 함수, 서버/클라이언트 공용).
 */
import { DOMAINS } from './domains-client';
import { LAWYER_AD_POLICY, getLawyerAdsSource, type LawyerAd } from '@/data/lawyer-ads';
import { LAWYER_ADS_LIVE } from '@/data/lawyer-ads-live';

const DOMAIN_IDS = new Set(DOMAINS.map((d) => d.id));
const DOMAIN_NAME: Record<string, string> = Object.fromEntries(DOMAINS.map((d) => [d.id, d.name]));

export function isKnownField(slug: string): boolean {
  return DOMAIN_IDS.has(slug);
}

export function fieldLabel(slug: string, ad?: LawyerAd): string {
  return ad?.fieldLabels?.[slug] ?? DOMAIN_NAME[slug] ?? slug;
}

/** 원본 레지스트리(소스 선택 반영). 검증 전·필터 전 */
export function getLawyerAdRegistry(): LawyerAd[] {
  getLawyerAdsSource(); // 운영 fixture 차단(throw) 경로 평가
  // process.env.NEXT_PUBLIC_* 는 빌드 시 상수로 치환되므로, live 빌드에서는 이 분기와 require 가 번들에서 제거된다
  // (가상 연락처·사무소명이 운영 JS 에 섞이지 않도록 — scripts/verify-prod-build.mjs 가 검사). 정적 import 로 바꾸지 말 것.
  if (process.env.NEXT_PUBLIC_LAWYER_ADS_SOURCE === 'fixture') {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('@/data/lawyer-ads-fixtures') as typeof import('@/data/lawyer-ads-fixtures');
    return mod.LAWYER_ADS_FIXTURES;
  }
  return LAWYER_ADS_LIVE;
}

/**
 * 레지스트리 검증. 빈 배열이면 통과.
 * - id 중복, fields 0개 또는 >max, 알 수 없는 slug, 성명 누락
 * - 실명 소스(live)에 isFixture=true
 * - 공개 후보(active+verified) 가 maxActive 초과
 */
export function validateLawyerAds(ads: LawyerAd[], opts?: { source?: 'live' | 'fixture'; now?: Date }): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const ad of ads) {
    const tag = `[${ad.id}]`;
    if (!ad.id) errors.push('id 누락');
    if (ids.has(ad.id)) errors.push(`${tag} id 중복`);
    ids.add(ad.id);
    if (!ad.name?.trim()) errors.push(`${tag} 성명 누락`);
    if (opts?.source === 'live' && ad.status === 'active' && ad.verified) {
      if (!ad.localBar?.trim().endsWith('지방변호사회')) errors.push(`${tag} 소속 지방변호사회 누락`);
      if (!ad.address?.some(line => line.trim())) errors.push(`${tag} 근무 사무소 주소 누락`);
    }
    if (ad.intro !== undefined && !ad.intro.trim()) errors.push(`${tag} 소개에 빈 값`);
    if (!ad.fields || ad.fields.length === 0) errors.push(`${tag} 분야 0개`);
    if (ad.fields && ad.fields.length > LAWYER_AD_POLICY.maxFieldsPerLawyer)
      errors.push(`${tag} 분야 ${ad.fields.length}개 > 최대 ${LAWYER_AD_POLICY.maxFieldsPerLawyer}`);
    for (const f of ad.fields ?? []) if (!isKnownField(f)) errors.push(`${tag} 알 수 없는 분야 slug: ${f}`);
    for (const [slug, label] of Object.entries(ad.fieldLabels ?? {})) {
      if (!ad.fields?.includes(slug) || !label.trim()) errors.push(`${tag} 잘못된 등록 분야 표기: ${slug}`);
    }
    if (opts?.source === 'live' && ad.isFixture) errors.push(`${tag} 실명 소스에 isFixture=true`);
    if (ad.intro && ad.intro.length > 160) errors.push(`${tag} 소개 ${ad.intro.length}자 > 160`);
    for (const [k, arr] of [['description', ad.description], ['career', ad.career], ['education', ad.education], ['address', ad.address]] as const) {
      if (arr === undefined) continue;
      if (!Array.isArray(arr) || arr.some((x) => !String(x ?? '').trim())) errors.push(`${tag} ${k} 에 빈 항목`);
    }
    if (ad.startAt && Number.isNaN(Date.parse(ad.startAt))) errors.push(`${tag} startAt 파싱 불가`);
    if (ad.endAt && Number.isNaN(Date.parse(ad.endAt))) errors.push(`${tag} endAt 파싱 불가`);
    for (const [k, v] of Object.entries(ad.contacts ?? {})) {
      if (v === undefined) continue;
      if (k === 'phone' && !/^[0-9][0-9-]{6,}$/.test(v)) errors.push(`${tag} 전화번호 형식: ${v}`);
      if ((k === 'kakao' || k === 'website') && !/^https:\/\//.test(v)) errors.push(`${tag} ${k} 는 https URL 이어야 함`);
    }
  }
  const active = ads.filter((a) => a.status === 'active' && a.verified && isWithinPeriod(a, opts?.now ?? new Date()));
  if (active.length > LAWYER_AD_POLICY.maxActive)
    errors.push(`활성 광고주 ${active.length}명 > 상한 ${LAWYER_AD_POLICY.maxActive}명`);
  return errors;
}

export function isWithinPeriod(ad: LawyerAd, now: Date): boolean {
  const t = now.getTime();
  if (ad.startAt && t < Date.parse(ad.startAt)) return false;
  if (ad.endAt && t > Date.parse(ad.endAt)) return false;
  return true;
}

/** 공개 조건: active + verified + 게재기간 내. 상한 초과 시 접수 순번 기준으로 자른다(관리 규칙, 화면 순서와 무관) */
export function filterPublishable(ads: LawyerAd[], now: Date): LawyerAd[] {
  const pub = ads.filter((a) => a.status === 'active' && a.verified && isWithinPeriod(a, now));
  if (pub.length <= LAWYER_AD_POLICY.maxActive) return pub;
  return [...pub].sort((a, b) => a.intakeNo - b.intakeNo).slice(0, LAWYER_AD_POLICY.maxActive);
}

/**
 * 서버(SSG) 가 클라이언트에 넘기는 후보: 날짜 조건을 뺀 active+verified.
 * 날짜 판정은 클라이언트가 자기 시각으로 다시 한다(빌드 시각에 고정되지 않도록).
 */
export function getLawyerAdCandidates(): LawyerAd[] {
  return getLawyerAdRegistry().filter((a) => a.status === 'active' && a.verified);
}

export function filterByField(ads: LawyerAd[], field: string | undefined | null): LawyerAd[] {
  if (!field) return ads;
  return ads.filter((a) => a.fields.includes(field));
}

/** 후보가 등록한 분야 slug 집합(필터 칩용). DOMAINS 순서 유지 */
export function fieldsOf(ads: LawyerAd[]): string[] {
  const set = new Set(ads.flatMap((a) => a.fields));
  return DOMAINS.map((d) => d.id).filter((id) => set.has(id));
}

export function hasContact(ad: LawyerAd): boolean {
  const c = ad.contacts ?? {};
  return Boolean(c.phone || c.kakao || c.website);
}

export function findLawyerAd(ads: LawyerAd[], id: string): LawyerAd | undefined {
  return ads.find((a) => a.id === id);
}

/** 한국 시간 표시 (예: 2026. 12. 11. 09:00 KST) */
export function formatKST(iso: string | undefined): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  const fmt = new Intl.DateTimeFormat('ko-KR', {
    timeZone: LAWYER_AD_POLICY.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return `${fmt.format(new Date(t))} (KST)`;
}
