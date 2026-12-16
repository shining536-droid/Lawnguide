import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { useRef } from 'react';
import {
  AD_EVENTS,
  sendAdEvent,
  trackProfileClick,
  markImpressionOnce,
  __resetImpressionsForTests,
  useAdImpression,
  IMPRESSION_DWELL_MS,
} from '../lawyer-ad-analytics';
import LawyerContactButtons from '@/components/lawyer/LawyerContactButtons';
import type { LawyerAd } from '@/data/lawyer-ads';
import { measurementPage } from '../measurement-page';

const ad: LawyerAd = {
  id: 'fx-t',
  intakeNo: 1,
  name: '가상 T 변호사',
  firm: '가상 사무소',
  region: '서울',
  intro: '소개',
  fields: ['fraud'],
  contacts: { phone: '02-000-0001', kakao: 'https://example.com/kakao', website: 'https://example.com/site' },
  status: 'active',
  verified: true,
  isFixture: true,
};

type W = Window & { gtag?: (...a: unknown[]) => void };
const w = window as W;

beforeEach(() => {
  __resetImpressionsForTests();
  delete w.gtag;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('sendAdEvent', () => {
  it('gtag 가 없으면 false, 예외 없음', () => {
    expect(sendAdEvent(AD_EVENTS.contactClick, { lawyer_id: 'x', placement: 'home', contact_type: 'phone' })).toBe(false);
  });

  it('허용된 매개변수만 전송한다 (seed·답변 등 다른 키 없음)', () => {
    const spy = vi.fn();
    w.gtag = spy;
    sendAdEvent(AD_EVENTS.impression, { lawyer_id: 'x', placement: 'category', position: 2, category: 'fraud' });
    expect(spy).toHaveBeenCalledTimes(1);
    const [, name, params] = spy.mock.calls[0];
    expect(name).toBe('lawyer_ad_impression');
    expect(params).toEqual({ category: 'fraud', guide_domain: 'fraud', lawyer_id: 'x', placement: 'category', position: 2 });
  });

  it('결과 화면은 category 를 보내지 않는다', () => {
    const spy = vi.fn();
    w.gtag = spy;
    sendAdEvent(AD_EVENTS.impression, { lawyer_id: 'x', placement: 'result', position: 1, category: 'fraud' });
    expect(spy.mock.calls[0][2]).toEqual({ lawyer_id: 'x', placement: 'result', position: 1 });
  });
});

describe('sendAdEvent — debug_mode 는 NEXT_PUBLIC_GA_DEBUG=1 일 때만', () => {
  it('기본은 debug_mode 없음, 1 이면 true', () => {
    const calls: unknown[][] = [];
    (window as unknown as { gtag: (...a: unknown[]) => void }).gtag = (...a) => calls.push(a);
    sendAdEvent(AD_EVENTS.contactClick, { lawyer_id: 'x', placement: 'home', contact_type: 'phone' });
    expect((calls[0][2] as Record<string, unknown>).debug_mode).toBeUndefined();
    vi.stubEnv('NEXT_PUBLIC_GA_DEBUG', '1');
    sendAdEvent(AD_EVENTS.contactClick, { lawyer_id: 'x', placement: 'home', contact_type: 'phone' });
    expect((calls[1][2] as Record<string, unknown>).debug_mode).toBe(true);
    vi.unstubAllEnvs();
    delete (window as unknown as { gtag?: unknown }).gtag;
  });
});

describe('markImpressionOnce', () => {
  it('같은 페이지뷰의 같은 lawyer_id+placement 는 1회만', () => {
    expect(markImpressionOnce('a', 'home', '/')).toBe(true);
    expect(markImpressionOnce('a', 'home', '/')).toBe(false);
    expect(markImpressionOnce('a', 'category', '/')).toBe(true); // placement 다르면 별개
    expect(markImpressionOnce('a', 'home', '/lawyers')).toBe(true); // 새 페이지뷰
  });
});

describe('LawyerContactButtons — 1클릭 = 1이벤트, href 유지', () => {
  it('전화·카카오톡·홈페이지 각각 한 번씩만 전송되고 href 는 실제 값이다', () => {
    const spy = vi.fn();
    w.gtag = spy;
    const { container } = render(<LawyerContactButtons ad={ad} placement="category" position={3} category="fraud" />);
    const phone = container.querySelector('a[data-contact="phone"]') as HTMLAnchorElement;
    const kakao = container.querySelector('a[data-contact="kakao"]') as HTMLAnchorElement;
    const site = container.querySelector('a[data-contact="website"]') as HTMLAnchorElement;
    expect(phone.getAttribute('href')).toBe('tel:020000001');
    expect(kakao.getAttribute('href')).toBe('https://example.com/kakao');
    expect(site.getAttribute('href')).toBe('https://example.com/site');
    expect(kakao.getAttribute('target')).toBe('_blank');
    expect(kakao.getAttribute('rel')).toContain('noopener');
    expect(kakao.getAttribute('rel')).toContain('sponsored');

    fireEvent.click(phone);
    fireEvent.click(kakao);
    fireEvent.click(site);
    expect(spy).toHaveBeenCalledTimes(3);
    const types = spy.mock.calls.map((c) => (c[2] as Record<string, unknown>).contact_type);
    expect(types).toEqual(['phone', 'kakao', 'website']);
    expect(spy.mock.calls.every((c) => c[1] === 'lawyer_contact_click')).toBe(true);
    expect((spy.mock.calls[0][2] as Record<string, unknown>).position).toBe(3);
    // 클릭 기본 동작을 막지 않는다
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    phone.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
  });

  it('분석 도구가 없어도 링크가 렌더되고 클릭에 예외가 없다', () => {
    const { container } = render(<LawyerContactButtons ad={ad} placement="home" />);
    const phone = container.querySelector('a[data-contact="phone"]') as HTMLAnchorElement;
    expect(() => fireEvent.click(phone)).not.toThrow();
    expect(phone.getAttribute('href')).toBe('tel:020000001');
  });

  it('연락처가 없는 수단은 렌더하지 않는다', () => {
    const { container } = render(<LawyerContactButtons ad={{ ...ad, contacts: { phone: '02-000-0002' } }} placement="home" />);
    expect(container.querySelector('a[data-contact="phone"]')).not.toBeNull();
    expect(container.querySelector('a[data-contact="kakao"]')).toBeNull();
    expect(container.querySelector('a[data-contact="website"]')).toBeNull();
  });

  it('번호 복사는 전화 클릭과 별개 이벤트다', async () => {
    const spy = vi.fn();
    w.gtag = spy;
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    const { getByText } = render(<LawyerContactButtons ad={ad} placement="profile" allowCopy />);
    await act(async () => {
      fireEvent.click(getByText('번호 복사'));
    });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][1]).toBe('lawyer_phone_copy');
  });
});

/* ─── 노출 계측: IntersectionObserver 모의 ─── */
type IOCallback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let ioCallback: IOCallback | null = null;
let observed: Element[] = [];

function installIO() {
  class FakeIO {
    constructor(cb: IOCallback) {
      ioCallback = cb;
    }
    observe(el: Element) {
      observed.push(el);
    }
    unobserve(el: Element) {
      observed = observed.filter((o) => o !== el);
    }
    disconnect() {}
  }
  (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = FakeIO;
}

function Card({ id, placement }: { id: string; placement: 'home' | 'result' }) {
  const ref = useRef<HTMLDivElement>(null);
  useAdImpression(ref, { lawyerId: id, placement, position: 1 });
  return <div ref={ref} data-testid={id} />;
}

describe('useAdImpression — 50%·1초·탭 활성·페이지뷰당 1회', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    installIO();
    observed = [];
    ioCallback = null;
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
  });

  it('1초 연속 50% 이상 보이면 1회 전송, 재렌더·재진입에 중복 없음', () => {
    const spy = vi.fn();
    w.gtag = spy;
    const { rerender, getByTestId } = render(<Card id="imp-1" placement="home" />);
    const el = getByTestId('imp-1');
    act(() => ioCallback!([{ target: el, isIntersecting: true, intersectionRatio: 0.6 }]));
    act(() => vi.advanceTimersByTime(IMPRESSION_DWELL_MS - 50));
    expect(spy).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(100));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][1]).toBe('lawyer_ad_impression');

    rerender(<Card id="imp-1" placement="home" />);
    act(() => ioCallback!([{ target: el, isIntersecting: false, intersectionRatio: 0 }]));
    act(() => ioCallback!([{ target: el, isIntersecting: true, intersectionRatio: 1 }]));
    act(() => vi.advanceTimersByTime(IMPRESSION_DWELL_MS + 10));
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('1초 전에 가려지거나 50% 미만이면 전송하지 않는다', () => {
    const spy = vi.fn();
    w.gtag = spy;
    const { getByTestId } = render(<Card id="imp-2" placement="home" />);
    const el = getByTestId('imp-2');
    act(() => ioCallback!([{ target: el, isIntersecting: true, intersectionRatio: 0.3 }]));
    act(() => vi.advanceTimersByTime(IMPRESSION_DWELL_MS + 10));
    expect(spy).not.toHaveBeenCalled();
    act(() => ioCallback!([{ target: el, isIntersecting: true, intersectionRatio: 0.9 }]));
    act(() => vi.advanceTimersByTime(500));
    act(() => ioCallback!([{ target: el, isIntersecting: false, intersectionRatio: 0 }]));
    act(() => vi.advanceTimersByTime(IMPRESSION_DWELL_MS));
    expect(spy).not.toHaveBeenCalled();
  });

  it('탭이 숨겨져 있으면 세지 않는다', () => {
    const spy = vi.fn();
    w.gtag = spy;
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    const { getByTestId } = render(<Card id="imp-3" placement="home" />);
    const el = getByTestId('imp-3');
    act(() => ioCallback!([{ target: el, isIntersecting: true, intersectionRatio: 1 }]));
    act(() => vi.advanceTimersByTime(IMPRESSION_DWELL_MS + 10));
    expect(spy).not.toHaveBeenCalled();
  });

  it('탭 전환 시 연속 1초를 다시 세며, 노출 전 클릭·반복 클릭은 클릭률에 더하지 않는다', () => {
    const spy = vi.fn();
    w.gtag = spy;
    const props = { lawyer_id: 'a', placement: 'home', position: 1 } as const;
    const { getByTestId } = render(<Card id="a" placement="home" />);
    act(() => ioCallback!([{ target: getByTestId('a'), isIntersecting: true, intersectionRatio: 0.5 }]));
    act(() => vi.advanceTimersByTime(750));
    for (const value of ['hidden', 'visible']) {
      Object.defineProperty(document, 'visibilityState', { value, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }
    act(() => vi.advanceTimersByTime(999));
    trackProfileClick(props, false);
    expect(spy.mock.calls.map(c => c[1])).toEqual([AD_EVENTS.profileClick]);
    act(() => vi.advanceTimersByTime(1));
    trackProfileClick(props, false);
    trackProfileClick(props, false);
    expect(spy.mock.calls.map(c => c[1])).toEqual([
      AD_EVENTS.profileClick, AD_EVENTS.impression, AD_EVENTS.profileClick, AD_EVENTS.viewableClick, AD_EVENTS.profileClick,
    ]);
  });

  it('계측이 꺼져 있던 노출은 나중에 클릭률 분자로만 집계하지 않는다', () => {
    const { getByTestId } = render(<Card id="blocked" placement="home" />);
    act(() => ioCallback!([{ target: getByTestId('blocked'), isIntersecting: true, intersectionRatio: 1 }]));
    act(() => vi.advanceTimersByTime(1000));
    const spy = vi.fn();
    w.gtag = spy;
    trackProfileClick({ lawyer_id: 'blocked', placement: 'home', position: 1 }, false);
    expect(spy.mock.calls.map(c => c[1])).toEqual([AD_EVENTS.profileClick]);
  });

  it('광고 없는 경로를 경유해 돌아오면 다시 집계하고, 화면을 떠난 타이머는 무시한다', () => {
    const spy = vi.fn();
    w.gtag = spy;
    for (let i = 0; i < 3; i++) {
      const { getByTestId, unmount } = render(<Card id="a" placement="home" />);
      act(() => ioCallback!([{ target: getByTestId('a'), isIntersecting: true, intersectionRatio: 1 }]));
      if (i === 2) measurementPage('/guide');
      act(() => vi.advanceTimersByTime(1000));
      unmount();
      measurementPage('/guide');
    }
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('같은 광고가 두 지면에 있으면 지면별로 각각 1회', () => {
    const spy = vi.fn();
    w.gtag = spy;
    const { getByTestId } = render(
      <>
        <Card id="imp-4" placement="home" />
        <Card id="imp-4" placement="result" />
      </>,
    );
    // 두 카드가 같은 testid 라 첫 번째만 잡히므로 observed 목록으로 각각 교차시킨다
    void getByTestId;
    for (const el of observed) act(() => ioCallback!([{ target: el, isIntersecting: true, intersectionRatio: 1 }]));
    act(() => vi.advanceTimersByTime(IMPRESSION_DWELL_MS + 10));
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
