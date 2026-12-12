'use client';

import { useEffect, useState } from 'react';
import { useAdPeriod } from './useAdPeriod';
import type { LawyerAd } from '@/data/lawyer-ads';
import { filterByField, filterPublishable } from '@/lib/lawyer-ads';
import { getVisitSeed, orderForVisit } from '@/lib/visit-order';

/**
 * 서버가 넘긴 후보(active+verified)를 클라이언트 시각으로 다시 걸러(게재기간) 방문 seed 로 섞은 뒤 분야 필터.
 * - 마운트 전에는 null → 호출 측이 스켈레톤을 그린다. (SSG 고정 순서가 모든 방문자에게 적용되지 않고,
 *   hydration 불일치·마운트 후 재정렬 깜빡임도 없다.)
 * - 분야 필터는 전체 순서를 유지한 채 걸러내므로 화면 이동·필터 변경에도 상대 순서가 그대로다.
 */
export function useOrderedAds(candidates: LawyerAd[], field?: string | null): LawyerAd[] | null {
  const [seed, setSeed] = useState<number | null>(null);
  const now = useAdPeriod(candidates);
  useEffect(() => { setSeed(getVisitSeed()); }, []);
  if (!candidates.length) return [];
  if (!now || seed === null) return null;
  return filterByField(orderForVisit(filterPublishable(candidates, now), seed), field);
}
