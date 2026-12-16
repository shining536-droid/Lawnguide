'use client';

import { useEffect, useRef } from 'react';
import { DOMAINS } from '@/lib/domains-client';
import { trackEvent } from '@/lib/measurement-page';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// /chat 페이지 진입 시 chat_start 이벤트 (GA4 자동 page_view 와는 별개로 의도 추적)
export default function ChatStartTracker({ domain }: { domain?: string }) {
  const sent = useRef<string>();
  useEffect(() => {
    const field = DOMAINS.find(d => d.id === domain)?.id ?? 'unknown';
    if (sent.current === field) return;
    if (trackEvent('chat_start', { page_domain: field, guide_domain: field })) sent.current = field;
  }, [domain]);

  return null;
}
