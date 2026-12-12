/**
 * 방문 단위 무작위 순서 (변호사 광고).
 *
 * 설계
 * - "방문" = 같은 브라우저 탭에서 활동이 이어지는 기간. 마지막 활동 후 30분이 지나면 새 seed.
 *   (GA4 세션과 비슷하지만 동일 개념은 아니다 — 문서·UI 에 그렇게 적지 않는다.)
 * - sessionStorage 에는 **seed 와 마지막 활동 시각만** 저장한다. 순서 자체를 저장하지 않으므로
 *   광고주가 추가·만료·삭제돼도 현재 활성 집합에 seed 를 다시 적용해 순서를 만든다 → 오래된 캐시로
 *   만료 광고가 계속 보이는 문제가 없다.
 * - 순열: id 를 정렬한 뒤 seed 기반 PRNG(mulberry32) 로 Fisher–Yates. 입력 순서와 무관하게 결정적.
 * - 분야별·결과 목록은 이 전체 순서를 유지한 채 필터만 한다(각 후보가 상위 위치를 얻을 기회가 같다).
 * - 저장소 접근 실패(프라이빗 모드·쿼터·차단)면 메모리 폴백으로 동작한다.
 * - 렌더링 중 Math.random 을 호출하지 않는다. seed 생성은 effect 안에서 1회.
 */
import { LAWYER_AD_POLICY } from '@/data/lawyer-ads';

export const VISIT_STORAGE_KEY = 'lg_ad_visit_v1';
export const VISIT_TTL_MS = LAWYER_AD_POLICY.visitTtlMinutes * 60 * 1000;

export interface VisitState {
  seed: number;
  lastActiveAt: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** mulberry32 — 32bit seed 결정적 PRNG, [0,1) */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates (복사본 반환). 같은 seed·같은 입력이면 같은 결과 */
export function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const out = items.slice();
  const rand = mulberry32(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 활성 집합을 id 정렬 → seed 셔플. 입력 순서(접수 순번 등)에 영향받지 않는다 */
export function orderForVisit<T extends { id: string }>(items: readonly T[], seed: number): T[] {
  const byId = new Map(items.map((it) => [it.id, it]));
  const ids = Array.from(byId.keys()).sort();
  return shuffleWithSeed(ids, seed).map((id) => byId.get(id) as T);
}

export function randomSeed(): number {
  const g = globalThis as { crypto?: Crypto };
  if (g.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    g.crypto.getRandomValues(buf);
    return buf[0] >>> 0;
  }
  return Math.floor(Math.random() * 0xffffffff) >>> 0;
}

let memoryState: VisitState | null = null;

function readState(storage: StorageLike | null): VisitState | null {
  if (!storage) return memoryState;
  try {
    const raw = storage.getItem(VISIT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VisitState>;
    if (typeof parsed.seed !== 'number' || typeof parsed.lastActiveAt !== 'number') return null;
    return { seed: parsed.seed >>> 0, lastActiveAt: parsed.lastActiveAt };
  } catch {
    return memoryState;
  }
}

function writeState(storage: StorageLike | null, state: VisitState): void {
  memoryState = state;
  if (!storage) return;
  try {
    storage.setItem(VISIT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 쿼터 초과·차단: 메모리 폴백만 유지 */
  }
}

function defaultStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/**
 * 현재 방문의 seed. 만료(30분 무활동)면 새 seed 를 만들고, 아니면 마지막 활동 시각만 갱신한다.
 * 테스트에서는 now·storage 를 주입한다.
 */
export function getVisitSeed(now: number = Date.now(), storage: StorageLike | null = defaultStorage()): number {
  const cur = readState(storage);
  if (cur && now - cur.lastActiveAt <= VISIT_TTL_MS && now >= cur.lastActiveAt - VISIT_TTL_MS) {
    writeState(storage, { seed: cur.seed, lastActiveAt: now });
    return cur.seed;
  }
  const seed = randomSeed();
  writeState(storage, { seed, lastActiveAt: now });
  return seed;
}

/** 테스트용: 메모리 폴백 초기화 */
export function __resetVisitMemoryForTests(): void {
  memoryState = null;
}
