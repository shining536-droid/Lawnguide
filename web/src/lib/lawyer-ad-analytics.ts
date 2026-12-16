/**
 * 변호사 광고 GA4 계측 (기존 gtag 설치 재사용 — layout.tsx 의 gtag('config') 1개, GTM 없음, 중복 태그 없음).
 *
 * 이벤트
 *   lawyer_ad_impression  카드 면적 50% 이상이 활성 탭 화면에 1초 연속 보일 때. 같은 페이지뷰의 (lawyer_id, placement) 당 1회
 *   lawyer_profile_click  이름·프로필 링크의 모든 클릭
 *   lawyer_viewable_profile_click  위 노출 이후 처음 누른 프로필 링크만 (위치별 클릭률의 분자)
 *   lawyer_profile_view   상세 프로필 화면이 실제로 열렸을 때 1회
 *   lawyer_contact_click  전화·카카오톡·홈페이지 링크를 활성화했을 때. 1클릭 = 1이벤트 (anchor onClick 만, 카드 레벨 핸들러 없음)
 *   lawyer_phone_copy     PC 번호 복사 버튼(전화 클릭과 별개 — 연락 집계에 합산하지 않는다)
 *
 * 맞춤 측정기준: lawyer_id, placement, contact_type, guide_domain. position, category 원본도 유지.
 *   - category: 공개 목록·가이드의 분야 slug. 결과 화면에서는 이용자의 진단 분류를 보내지 않고 생략한다.
 *   - seed·방문 식별자·노출 중복 방지 키·사건 설명·개인정보는 절대 보내지 않는다.
 *   - ad_data_source='fixture' 는 프리뷰 데이터로 생긴 이벤트를 운영 통계에서 걸러내기 위한 보조 값(fixture 모드에서만 붙는다).
 *
 * 동의·차단: window.gtag 가 없거나 함수가 아니면 조용히 무시한다(링크 동작은 영향 없음). 전송 성공을 보장하지 않는다.
 */
import { useEffect, useRef } from 'react';
import { getLawyerAdsSource } from '@/data/lawyer-ads';
import { measurementPage, resetMeasurementPageForTests, trackEvent, type CardPlacement } from './measurement-page';

export type AdPlacement = CardPlacement | 'profile';
export type AdContactType = 'phone' | 'kakao' | 'website';

export interface AdEventParams {
  lawyer_id: string;
  placement: AdPlacement;
  contact_type?: AdContactType;
  position?: number;
  category?: string;
}

export const AD_EVENTS = {
  impression: 'lawyer_ad_impression',
  profileClick: 'lawyer_profile_click',
  viewableClick: 'lawyer_viewable_profile_click',
  profileView: 'lawyer_profile_view',
  contactClick: 'lawyer_contact_click',
  phoneCopy: 'lawyer_phone_copy',
} as const;

/** 허용된 키만 골라 전송(실수로 다른 값이 섞이지 않도록 화이트리스트) */
function pick(params: AdEventParams): Record<string, string | number> {
  const out: Record<string, string | number> = { lawyer_id: params.lawyer_id, placement: params.placement };
  if (params.contact_type) out.contact_type = params.contact_type;
  if (typeof params.position === 'number') out.position = params.position;
  const from = params.placement === 'profile' ? measurementPage().arrival : undefined;
  if (from?.kind === 'profile' && from.to === '/lawyers/' + params.lawyer_id) {
    out.placement = 'profile_' + from.placement;
    out.position = from.position;
    if (from.category && from.placement !== 'result') out.guide_domain = from.category;
  }
  if (params.category && ['guide', 'category', 'directory'].includes(params.placement)) {
    out.category = params.category;
    out.guide_domain = params.category;
  }
  if (getLawyerAdsSource() === 'fixture') out.ad_data_source = 'fixture';
  return out;
}

/** 테스트 속성 DebugView 확인용. NEXT_PUBLIC_GA_DEBUG=1 일 때만 debug_mode 를 붙인다(운영에서는 미설정). */
function withDebug(params: Record<string, string | number>): Record<string, string | number | boolean> {
  return process.env.NEXT_PUBLIC_GA_DEBUG === '1' ? { ...params, debug_mode: true } : params;
}

export function sendAdEvent(name: (typeof AD_EVENTS)[keyof typeof AD_EVENTS], params: AdEventParams): boolean {
  if (typeof window === 'undefined') return false;
  return trackEvent(name, withDebug(pick(params)));
}

export function trackProfileClick(
  params: AdEventParams & { placement: CardPlacement; position: number },
  sameTab: boolean,
) {
  const page = measurementPage();
  const { lawyer_id, placement, position, category } = params;
  const key = placement + '|' + lawyer_id;
  if (sameTab) {
    page.outgoing = {
      kind: 'profile', to: '/lawyers/' + lawyer_id, placement, position,
      category: placement === 'result' ? undefined : category,
    };
  }
  sendAdEvent(AD_EVENTS.profileClick, params);
  if (page.impressions.has(key) && !page.profileClicks.has(key) && sendAdEvent(AD_EVENTS.viewableClick, params)) {
    page.profileClicks.add(key);
  }
}

type VisibilityHandler = (visible: boolean) => void;
let observer: IntersectionObserver | null = null;

/** 처음 보는 키면 true(기록), 이미 봤으면 false. pathname 이 바뀌면 집합을 비운다 */
export function markImpressionOnce(lawyerId: string, placement: AdPlacement, pathname: string): boolean {
  const seen = measurementPage(pathname).impressions;
  const key = `${placement}|${lawyerId}`;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
}

export function __resetImpressionsForTests(): void {
  resetMeasurementPageForTests();
  if (observer) observer.disconnect();
  observer = null;
}

/* ─── 공용 IntersectionObserver (카드당 리스너 없음) ─── */
const handlers = new WeakMap<Element, VisibilityHandler>();

export const IMPRESSION_THRESHOLD = 0.5;
export const IMPRESSION_DWELL_MS = 1000;

function getObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return null;
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const h = handlers.get(e.target);
          if (h) h(e.isIntersecting && e.intersectionRatio >= IMPRESSION_THRESHOLD);
        }
      },
      { threshold: [0, IMPRESSION_THRESHOLD, 1] },
    );
  }
  return observer;
}

export interface UseAdImpressionOptions {
  lawyerId: string;
  placement: AdPlacement;
  position?: number;
  category?: string;
  /** false 면 계측하지 않는다(스켈레톤 등) */
  enabled?: boolean;
}

/**
 * 카드 ref 에 붙이는 뷰어블 노출 훅.
 * 50% 이상 교차 + 탭 활성 상태가 1초 연속 유지되면 1회 전송. 중간에 가려지거나 탭이 숨겨지면 타이머 취소.
 */
export function useAdImpression<T extends Element>(ref: React.RefObject<T>, opts: UseAdImpressionOptions): void {
  const { lawyerId, placement, position, category, enabled = true } = opts;
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const obs = getObserver();
    if (!obs) return;
    const page = measurementPage();
    const key = placement + '|' + lawyerId;
    if (page.impressions.has(key)) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let visible = false;

    const clear = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };
    const tryStart = () => {
      if (page.impressions.has(key) || timer) return;
      if (!visible || document.visibilityState !== 'visible') return;
      timer = setTimeout(() => {
        timer = null;
        if (!visible || document.visibilityState !== 'visible' || page !== measurementPage()) return;
        if (!markImpressionOnce(lawyerId, placement, window.location.pathname)) return;
        if (!sendAdEvent(AD_EVENTS.impression, { lawyer_id: lawyerId, placement, position, category })) {
          page.impressions.delete(key);
        }
      }, IMPRESSION_DWELL_MS);
    };

    const onVisibility: VisibilityHandler = (v) => {
      visible = v;
      if (v) tryStart();
      else clear();
    };
    const onDocVisibility = () => {
      if (document.visibilityState === 'visible') tryStart();
      else clear();
    };

    handlers.set(el, onVisibility);
    obs.observe(el);
    document.addEventListener('visibilitychange', onDocVisibility);

    return () => {
      clear();
      handlers.delete(el);
      obs.unobserve(el);
      document.removeEventListener('visibilitychange', onDocVisibility);
    };
  }, [ref, lawyerId, placement, position, category, enabled]);
}

/** 프로필 상세 화면이 열렸을 때 1회(리렌더·StrictMode 중복 방지) */
export function useProfileView(lawyerId: string | null | undefined, enabled = true): void {
  const fired = useRef<string | null>(null);
  useEffect(() => {
    if (!enabled || !lawyerId) return;
    const view = () => {
      if (document.visibilityState !== 'visible' || fired.current === lawyerId) return;
      if (sendAdEvent(AD_EVENTS.profileView, { lawyer_id: lawyerId, placement: 'profile' })) fired.current = lawyerId;
    };
    view();
    document.addEventListener('visibilitychange', view);
    return () => document.removeEventListener('visibilitychange', view);
  }, [lawyerId, enabled]);
}
