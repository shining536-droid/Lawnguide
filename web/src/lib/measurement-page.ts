import { DOMAINS } from './domains-client';

export type CardPlacement = 'home' | 'directory' | 'category' | 'guide' | 'result';
type Transition =
  | { kind: 'profile'; to: string; placement: CardPlacement; position: number; category?: string }
  | { kind: 'diagnosis'; to: string; domain: string };

interface MeasurementPage {
  key: string;
  impressions: Set<string>;
  profileClicks: Set<string>;
  articleViewed?: boolean;
  outgoing?: Transition;
  arrival?: Transition;
}

// 탭 메모리에서 바로 다음 화면에만 출처를 넘긴다. URL·쿠키·저장소에 표시나 식별자를 추가하지 않는다.
let current: MeasurementPage | undefined;

export function measurementPage(key = window.location.pathname): MeasurementPage {
  if (key === '/lawyers') {
    const field = new URLSearchParams(window.location.search).get('field');
    if (field && DOMAINS.some(d => d.id === field)) key += '?field=' + field;
  }
  if (!current || current.key !== key) {
    const next = current?.outgoing;
    current = {
      key,
      impressions: new Set(),
      profileClicks: new Set(),
      arrival: next?.to === key ? next : undefined,
    };
  }
  return current;
}

export function resetMeasurementPageForTests() {
  current = undefined;
}

export function trackEvent(name: string, params: Record<string, unknown>): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return false;
    window.gtag('event', name, params);
    return true;
  } catch {
    // 분석 스크립트 장애가 링크 이동이나 진단 진행을 막아서는 안 된다.
    return false;
  }
}

/** 같은 분야 가이드에서 방금 이동했고 실제로 첫 답변을 했을 때만 1회. */
export function trackGuideStart(domain: string) {
  const page = measurementPage();
  const source = page.arrival;
  if (source?.kind !== 'diagnosis') return;
  page.arrival = undefined;
  if (source.domain === domain) {
    trackEvent('guide_diagnosis_start', { guide_domain: domain });
  }
}
