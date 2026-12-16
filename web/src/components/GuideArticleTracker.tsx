'use client';

import { useEffect } from 'react';
import { measurementPage, trackEvent } from '@/lib/measurement-page';

/** 개별 가이드만 집계한다. 분야 허브·주제·판례·문답 페이지는 별도다. */
export default function GuideArticleTracker({ domain, slug }: { domain: string; slug: string }) {
  useEffect(() => {
    const page = measurementPage();
    const view = () => {
      if (page.articleViewed || document.visibilityState !== 'visible') return;
      page.articleViewed = trackEvent('guide_article_view', { guide_domain: domain });
    };
    const follow = (event: MouseEvent) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || (link.target && link.target !== '_self') || link.origin !== location.origin) return;
      // 본문 CTA, 하단 메뉴, 플로팅 버튼 모두 포함하되 다른 분야와 새 탭은 귀속하지 않는다.
      const to = link.pathname;
      const matching = to === '/diagnosis/' + domain ||
        (to === '/chat' && new URLSearchParams(link.search).get('domain') === domain);
      page.outgoing = matching && page.articleViewed ? { kind: 'diagnosis', to, domain } : undefined;
    };
    view();
    document.addEventListener('visibilitychange', view);
    document.addEventListener('click', follow, true);
    return () => {
      document.removeEventListener('visibilitychange', view);
      document.removeEventListener('click', follow, true);
    };
  }, [domain, slug]);
  return null;
}
