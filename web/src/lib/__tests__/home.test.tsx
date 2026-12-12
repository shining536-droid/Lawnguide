import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import HomeContent from '@/components/HomeContent';
import * as registry from '@/lib/lawyer-ads';
import { LAWYER_ADS_FIXTURES } from '@/data/lawyer-ads-fixtures';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('로앤가이드 홈', () => {
  it('서버 HTML에 제목 한 개와 기존 진단 경로, 세 가지 결과 예시를 담는다', () => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(<HomeContent />), 'text/html');
    expect(doc.querySelectorAll('h1')).toHaveLength(1);
    expect(doc.querySelector('h1')?.textContent).toBe('막막한 법률 문제,무엇부터 해야 할지 정리하세요.');
    expect(Array.from(doc.querySelectorAll('[aria-label="많이 찾는 분야"] a'), a => a.getAttribute('href'))).toEqual(
      ['fraud', 'assault', 'sex-crime', 'divorce', 'jeonse', 'dismissal', 'dui', 'traffic-accident']
        .map(slug => '/chat?domain=' + slug)
    );
    expect(doc.querySelectorAll('#examples article:not([hidden]) a')).toHaveLength(3);
    expect(doc.querySelector('a[href="/guide"]')).toBeTruthy();
  });

  it('광고주가 없으면 안내 문구와 광고 영역을 모두 생략한다', () => {
    vi.spyOn(registry, 'getLawyerAdCandidates').mockReturnValue([]);
    const { container } = render(<HomeContent />);
    expect(container.querySelector('[aria-label="변호사 광고"]')).toBeNull();
    expect(container.querySelector('.lg-topics')?.nextElementSibling?.id).toBe('examples');
  });

  it.each([1, 6])('광고주 %i명의 카드를 바로가기와 예시 사이에 한 번씩 배치한다', count => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-12T12:00:00+09:00'));
    vi.spyOn(registry, 'getLawyerAdCandidates').mockReturnValue(LAWYER_ADS_FIXTURES.slice(0, count));
    const { container } = render(<HomeContent />);
    const region = container.querySelector('.lg-topics')?.nextElementSibling;
    expect(region?.getAttribute('aria-label')).toBe('변호사 광고');
    expect(region?.nextElementSibling?.id).toBe('examples');
    const cards = Array.from(container.querySelectorAll('[data-lawyer-id]'));
    expect(cards).toHaveLength(count);
    expect(new Set(cards.map(card => card.getAttribute('data-lawyer-id'))).size).toBe(count);
    expect(cards.every(card => region?.contains(card))).toBe(true);
  });

  it('예시 탭은 방향키로 이동하고 해당 진단으로 연결된다', () => {
    render(<HomeContent />);
    fireEvent.keyDown(screen.getByRole('tab', { name: '사기 피해' }), { key: 'ArrowRight' });
    expect(screen.getByRole('tabpanel').querySelector('a')?.getAttribute('href')).toBe('/chat?domain=wage');
    fireEvent.click(screen.getByRole('tab', { name: '외도 이혼' }));
    expect(screen.getByRole('tabpanel').querySelector('a')?.getAttribute('href')).toBe('/chat?domain=divorce');
  });
});
