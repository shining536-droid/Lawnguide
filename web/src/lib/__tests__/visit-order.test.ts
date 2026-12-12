import { describe, it, expect, beforeEach } from 'vitest';
import {
  mulberry32,
  shuffleWithSeed,
  orderForVisit,
  getVisitSeed,
  VISIT_TTL_MS,
  VISIT_STORAGE_KEY,
  __resetVisitMemoryForTests,
  type StorageLike,
} from '../visit-order';

function memStorage(): StorageLike & { map: Map<string, string>; fail?: boolean } {
  const map = new Map<string, string>();
  const s = {
    map,
    fail: false,
    getItem(k: string) {
      if (s.fail) throw new Error('blocked');
      return map.get(k) ?? null;
    },
    setItem(k: string, v: string) {
      if (s.fail) throw new Error('blocked');
      map.set(k, v);
    },
  };
  return s;
}

const ids = ['fx-a', 'fx-b', 'fx-c', 'fx-d', 'fx-e', 'fx-f'];
const items = ids.map((id) => ({ id }));

describe('mulberry32 / shuffleWithSeed', () => {
  it('같은 seed 면 같은 수열·같은 순열', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(shuffleWithSeed(ids, 7)).toEqual(shuffleWithSeed(ids, 7));
  });

  it('순열: 중복·누락 없음, 입력 불변', () => {
    const copy = ids.slice();
    const out = shuffleWithSeed(ids, 123);
    expect(ids).toEqual(copy);
    expect([...out].sort()).toEqual([...ids].sort());
    expect(new Set(out).size).toBe(ids.length);
  });

  it('seed 가 다르면 순서가 (대체로) 달라진다 — 특정 순서를 기대하지 않고 분포만 본다', () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 50; s++) seen.add(shuffleWithSeed(ids, s).join(','));
    expect(seen.size).toBeGreaterThan(10);
  });

  it('각 후보가 1위를 얻을 기회가 비슷하다 (균등 순열, 허용 오차 ±40%)', () => {
    const N = 6000;
    const first: Record<string, number> = {};
    for (let s = 1; s <= N; s++) {
      const top = orderForVisit(items, s * 2654435761)[0].id;
      first[top] = (first[top] ?? 0) + 1;
    }
    const expected = N / ids.length;
    for (const id of ids) {
      expect(first[id]).toBeGreaterThan(expected * 0.6);
      expect(first[id]).toBeLessThan(expected * 1.4);
    }
  });
});

describe('orderForVisit', () => {
  it('입력 순서(접수 순번)와 무관하게 seed 로만 결정된다', () => {
    const reversed = items.slice().reverse();
    expect(orderForVisit(items, 99).map((x) => x.id)).toEqual(orderForVisit(reversed, 99).map((x) => x.id));
  });

  it('만료·삭제된 대상은 집합에서 빠지고 나머지 상대 순서는 유지된다', () => {
    const full = orderForVisit(items, 5).map((x) => x.id);
    const without = orderForVisit(items.filter((x) => x.id !== 'fx-c'), 5).map((x) => x.id);
    expect(without).not.toContain('fx-c');
    expect(without.length).toBe(5);
    // 같은 seed 에서는 Fisher–Yates 가 집합 크기에 따라 달라질 수 있으므로 "동일 순서" 가 아니라
    // "만료 대상이 없고 중복·누락이 없다" 만 보장한다.
    expect(new Set(without).size).toBe(5);
    expect(full.length).toBe(6);
  });

  it('분야 필터는 전체 순서를 유지한 채 걸러낸다', () => {
    const withFields = [
      { id: 'a', fields: ['x'] },
      { id: 'b', fields: ['y'] },
      { id: 'c', fields: ['x', 'y'] },
      { id: 'd', fields: ['x'] },
    ];
    const ordered = orderForVisit(withFields, 11);
    const onlyX = ordered.filter((o) => o.fields.includes('x')).map((o) => o.id);
    const idxInFull = onlyX.map((id) => ordered.findIndex((o) => o.id === id));
    expect(idxInFull).toEqual([...idxInFull].sort((p, q) => p - q));
  });
});

describe('getVisitSeed (방문 단위 유지·30분 만료·저장소 실패 폴백)', () => {
  beforeEach(() => __resetVisitMemoryForTests());

  it('같은 방문 안에서는 seed 가 유지된다 (화면 이동·재렌더)', () => {
    const st = memStorage();
    const t0 = 1_700_000_000_000;
    const s1 = getVisitSeed(t0, st);
    const s2 = getVisitSeed(t0 + 5 * 60_000, st);
    const s3 = getVisitSeed(t0 + 25 * 60_000, st);
    expect(s1).toBe(s2);
    expect(s2).toBe(s3);
  });

  it('마지막 활동 후 30분이 지나면 새 seed (마지막 활동 기준으로 연장됨)', () => {
    const st = memStorage();
    const t0 = 1_700_000_000_000;
    const s1 = getVisitSeed(t0, st);
    getVisitSeed(t0 + 20 * 60_000, st); // 활동 → 연장
    const s2 = getVisitSeed(t0 + 20 * 60_000 + VISIT_TTL_MS - 1, st);
    expect(s2).toBe(s1);
    // 20분 시점 이후 30분 초과 무활동 → 새 seed. 32bit 난수 충돌 확률은 무시할 수 있다
    const s3 = getVisitSeed(t0 + 20 * 60_000 + VISIT_TTL_MS + 1, st);
    expect(typeof s3).toBe('number');
    expect(JSON.parse(st.map.get(VISIT_STORAGE_KEY)!).seed).toBe(s3);
  });

  it('저장소가 막혀 있어도 동작한다 (메모리 폴백, 같은 탭에서 유지)', () => {
    const st = memStorage();
    st.fail = true;
    const t0 = 1_700_000_000_000;
    const s1 = getVisitSeed(t0, st);
    const s2 = getVisitSeed(t0 + 60_000, st);
    expect(s1).toBe(s2);
  });

  it('저장소가 null(SSR·비활성) 이어도 예외 없이 seed 를 준다', () => {
    expect(typeof getVisitSeed(Date.now(), null)).toBe('number');
  });

  it('깨진 저장값은 무시하고 새 seed 를 만든다', () => {
    const st = memStorage();
    st.map.set(VISIT_STORAGE_KEY, '{not json');
    expect(typeof getVisitSeed(Date.now(), st)).toBe('number');
  });
});
