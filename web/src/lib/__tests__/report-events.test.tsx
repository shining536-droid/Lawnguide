import { fireEvent, render, screen, cleanup, waitFor } from '@testing-library/react';
import { describe, expect, it, afterEach, vi } from 'vitest';
import { CopyConsultText } from '@/components/ConsultTools';
import { reportAction, requestReportPrint } from '../report-events';
import { analyticsBootstrap } from '../analytics-bootstrap';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('GA4 자동 페이지뷰 전 진단 주소 정리', () => {
  it.each([
    ['/chat?domain=wage&email=test@example.invalid#reply', '/chat?domain=wage'],
    ['/chat?domain=fake-private', '/chat'],
    ['/chat?domain=wage&domain=fraud', '/chat'],
    ['/diagnosis/wage?amount=1234&name=private', '/diagnosis/wage'],
    ['/chat?domain=fraud', '/chat?domain=fraud'],
    ['/guide/wage?utm_source=naver', '/guide/wage?utm_source=naver'],
  ])('%s', (input, output) => {
    const loc = new URL(input, 'https://example.org');
    const target = { dataLayer: [] as IArguments[] };
    const history = { replaceState: (_: unknown, __: string, url: string) => {
      expect(target.dataLayer).toHaveLength(0);
      loc.href = new URL(url, loc).href;
    }};
    const setup = new Function('window', 'document', 'location', 'history', analyticsBootstrap('G-UNIT'));
    setup(target, { referrer: 'https://example.org/chat?answer=private#test' }, loc, history);
    expect(loc.href).toBe(loc.origin + output);
    expect(Array.from(target.dataLayer[1])).toEqual(['config', 'G-UNIT', { page_referrer: 'https://example.org/chat' }]);
    expect(JSON.stringify(target)).not.toMatch(/test@|amount|name=|private/);
  });

  it('주소 교체가 제한된 브라우저에서 쿼리 없는 설정과 외부 출처만 사용한다', () => {
    const target = { dataLayer: [] as IArguments[] };
    const setup = new Function('window', 'document', 'location', 'history', analyticsBootstrap('G-UNIT'));
    setup(target, { referrer: 'https://other.org/personal?private' },
      new URL('https://example.org/diagnosis/wage?phone=private'), { replaceState: () => { throw Error(); } });
    expect(target.dataLayer[1][2]).toEqual({
      page_referrer: 'https://other.org/', page_location: 'https://example.org/diagnosis/wage',
    });
  });
});

describe('상담 리포트 행동별 전송', () => {
  it.each(['chat_route', 'diagnosis_route'] as const)('%s 인쇄 요청은 취소나 반복된 afterprint로 늘어나지 않는다', (surface) => {
    const tag = vi.fn();
    vi.stubGlobal('gtag', tag);
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    requestReportPrint(surface, 'preview');
    window.dispatchEvent(new Event('afterprint'));
    window.dispatchEvent(new Event('afterprint'));
    expect(print).toHaveBeenCalledTimes(1);
    expect(tag.mock.calls).toEqual([['event', 'diagnosis_print_request', {
      entry_surface: surface, action_location: 'preview',
    }]]);
  });

  it('분석 코드가 실패해도 인쇄를 연다', () => {
    vi.stubGlobal('gtag', () => { throw Error('blocked'); });
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    requestReportPrint('chat_route', 'result');
    expect(print).toHaveBeenCalledTimes(1);
  });

  it.each([true, false])('클립보드 쓰기 성공 후에만 요약 복사를 기록한다 (%s)', async (ok) => {
    const tag = vi.fn();
    vi.stubGlobal('gtag', tag);
    vi.stubGlobal('navigator', { clipboard: { writeText: async () => { if (!ok) throw Error(); } } });
    render(<CopyConsultText text={() => 'private-summary'} label="요약 복사" onCopied={() =>
      reportAction('chat_route', { name: 'diagnosis_report_copy', location: 'preview' })} />);
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain(ok ? '복사했어요' : '길게'));
    expect(tag.mock.calls).toEqual(ok ? [['event', 'diagnosis_report_copy', {
      entry_surface: 'chat_route', action_location: 'preview',
    }]] : []);
  });
});
