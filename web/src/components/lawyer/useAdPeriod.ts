'use client';

import { useEffect, useState } from 'react';
import type { LawyerAd } from '@/data/lawyer-ads';
import { filterPublishable } from '@/lib/lawyer-ads';

/** 정적 HTML은 그대로 수화한 뒤 게재 시작과 종료 직후, 잠든 탭을 다시 열 때만 시각을 갱신한다. */
export function useAdPeriod(candidates: LawyerAd[]): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  const schedule = candidates.map(ad => [ad.startAt, ad.endAt].join(',')).join('|');
  useEffect(() => {
    if (!schedule) return;
    const boundaries = schedule.split('|').flatMap(pair => {
      const [start, end] = pair.split(',');
      return [Date.parse(start), Date.parse(end) + 1];
    }).filter(Number.isFinite);
    let timer: number | undefined;
    const refresh = () => {
      window.clearTimeout(timer);
      const t = Date.now();
      setNow(new Date(t));
      const next = Math.min(...boundaries.filter(ms => ms > t));
      if (Number.isFinite(next)) timer = window.setTimeout(refresh, Math.min(next - t, 2147483647));
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [schedule]);
  return now;
}

export function useVisibleAds(candidates: LawyerAd[]): LawyerAd[] {
  const now = useAdPeriod(candidates);
  return now ? filterPublishable(candidates, now) : candidates;
}
