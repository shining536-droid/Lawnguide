import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import GuideAction from '@/components/GuideAction';
import ScrollDepthTracker from '@/components/ScrollDepthTracker';

vi.mock('next/link', () => ({
  default: (props: React.ComponentProps<'a'>) => <a {...props} />,
}));

const page = {
  domain: 'unemployment',
  slug: 'unemployment-dual-job-one-lost',
  cta: { link: '/chat?domain=unemployment', text: 'AI로 무료 진단 시작하기', layout: 'split' },
} as const;
const spy = vi.fn();

beforeEach(() => { window.gtag = spy; });
afterEach(() => {
  cleanup();
  delete window.gtag;
  spy.mockClear();
});

describe('상세 글의 진단과 다음 글 이동', () => {
  it.each([
    ['mid', '질문에 답하고 상황 정리하기', '/diagnosis/unemployment'],
    ['bottom', 'AI로 무료 진단 시작하기', '/chat?domain=unemployment'],
  ] as const)('%s 위치의 링크 문구, 목적지와 GA4가 일치한다', (position, name, href) => {
    render(<GuideAction page={page} position={position} />);
    const anchor = screen.getByRole('link', { name });
    expect(anchor.getAttribute('href')).toBe(href);
    anchor.addEventListener('click', e => e.preventDefault());
    fireEvent.click(anchor);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('event', 'cta_click', expect.objectContaining({
      cta_location: 'guide_' + position, cta_type: position + '_diagnosis',
      page_domain: page.domain, page_slug: page.slug, cta_destination: href, button_text: name,
    }));
  });

  it('링크 하위 요소를 눌러도 위치와 경로만 한 번 기록하고, 다른 페이지로 넘어가면 해제한다', () => {
    const anchor = '/guide/traffic-accident/example-article';
    const { rerender } = render(<ScrollDepthTracker pageSlug={page.slug} pageDomain={page.domain} trackGuideLinks />);
    render(<main onClick={e => e.preventDefault()}>
      <div data-guide-zone="context"><a href={anchor}><span>다음 질문</span></a></div>
      <a href="/chat?domain=wage">진단</a><a href={anchor + '?private=1'}>쿼리 포함</a>
      <a href="/guide/wage">분야 허브</a>
    </main>);
    for (const label of ['다음 질문', '진단', '쿼리 포함', '분야 허브']) fireEvent.click(screen.getByText(label));
    expect(spy).toHaveBeenCalledWith('event', 'guide_related_click', {
      page_domain: page.domain, page_slug: page.slug, link_location: 'context',
      target_domain: 'traffic-accident', target_slug: 'example-article',
    });
    rerender(<ScrollDepthTracker pageSlug="other" pageDomain="wage" />);
    fireEvent.click(screen.getByText('다음 질문'));
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
