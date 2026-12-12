import { StrictMode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DOMAINS } from '@/lib/domains-client';
import GuideLanding from '@/app/guide/GuideLanding';
import ChatBot from '@/components/ChatBot';
import ChatEntryHero from '@/components/ChatEntryHero';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('분야별 가이드', () => {
  it('검색이나 JS 실행 전에도 전체 분야 링크와 인기 분야가 HTML에 있다', () => {
    const html = renderToStaticMarkup(<GuideLanding domains={DOMAINS} />);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const paths = Array.from(doc.querySelectorAll('[aria-labelledby="all-heading"] a'), a => a.getAttribute('href'));
    expect(paths.sort()).toEqual(DOMAINS.map(d => '/guide/' + d.id).sort());
    expect(doc.querySelectorAll('[aria-labelledby="popular-heading"] a')).toHaveLength(8);
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
    expect(doc.querySelector('a[href="/chat"]')).toBeTruthy();
  });

  it('검색 취소는 필터를 유지하고, 전체 분야 보기는 검색어와 필터를 함께 초기화한다', () => {
    render(<GuideLanding domains={DOMAINS} />);
    const input = screen.getByRole('searchbox');
    fireEvent.click(screen.getByRole('button', { name: '형사' }));
    fireEvent.change(input, { target: { value: '월 급' } });
    expect(screen.getByRole('link', { name: /^임금 / }).getAttribute('href')).toBe('/guide/wage');
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.getByRole('button', { name: '형사' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.change(input, { target: { value: '없는검색어123' } });
    fireEvent.click(screen.getByRole('button', { name: '전체 분야 보기' }));
    expect(screen.getByRole('button', { name: '전체' }).getAttribute('aria-pressed')).toBe('true');
    expect(within(screen.getByRole('region', { name: /전체 분야/ })).getAllByRole('link')).toHaveLength(DOMAINS.length);
  });
});

describe('상황 정리 화면', () => {
  const examples = [{ text: '사기 당했어요', domain: 'fraud', icon: '🎭' }];

  it('탐색 화면에서 분야별 경로로 연결하고 예시는 선택한 경우에만 펼친다', () => {
    const { container } = render(<ChatEntryHero examples={examples} />);
    expect(screen.getByRole('link', { name: '사기 당했어요' }).getAttribute('href')).toBe('/chat?domain=fraud');
    expect(container.querySelector('details')?.open).toBe(false);
    fireEvent.click(screen.getByText('결과 예시 보기'));
    expect(container.querySelector('details')?.open).toBe(true);
  });

  it('분야 지정 시 신뢰 안내와 분야명만 두고 탐색 예시는 노출하지 않는다', () => {
    render(<ChatEntryHero domain="fraud" examples={examples} />);
    expect(screen.getByText('사기/재산범죄')).toBeTruthy();
    expect(screen.getByText('개인정보 저장 안 함')).toBeTruthy();
    expect(screen.queryByText('결과 예시 보기')).toBeNull();
  });

  it('다시 시작하면 이전 주소로 가는 바로가기 없이 분야부터 다시 고른다', () => {
    vi.useFakeTimers();
    render(
      <ChatBot
        allDomainData={{}}
        subtypesData={{}}
        hero={<ChatEntryHero domain="fraud" examples={examples} />}
        restartHero={<ChatEntryHero examples={[]} />}
      />,
    );
    act(() => { vi.runAllTimers(); });
    fireEvent.click(screen.getByRole('button', { name: '처음부터 다시 시작' }));
    act(() => { vi.runAllTimers(); });
    expect(screen.queryByRole('link', { name: '사기 당했어요' })).toBeNull();
    expect(screen.getByRole('button', { name: /사기\/재산범죄/ })).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('개발 모드에서도 첫 질문을 한 번만 표시한다', () => {
    vi.useFakeTimers();
    render(
      <StrictMode>
        <ChatBot allDomainData={{}} subtypesData={{}} hero={<h1>상황 정리</h1>} />
      </StrictMode>,
    );
    act(() => { vi.runAllTimers(); });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getAllByText('어떤 문제로 고민하고 계신가요?')).toHaveLength(1);
  });
});
