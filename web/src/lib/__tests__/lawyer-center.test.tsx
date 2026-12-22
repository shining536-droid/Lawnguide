import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LawyerCenterPage, { metadata } from '@/app/lawyer-center/page';
import HomeHeader from '@/components/home/HomeHeader';
import SiteFooter from '@/components/SiteFooter';
import { CONTACT_EMAIL } from '@/lib/ad-report';

vi.mock('@/components/lawyer/useAdPeriod', () => ({ useVisibleAds: () => [] }));
afterEach(cleanup);

describe('변호사센터 공개 안내', () => {
  it('광고가 없어도 메뉴 밖 상단 버튼과 하단 안내에서 같은 주소로 연결한다', () => {
    const { container } = render(<><HomeHeader hasAds={false} /><SiteFooter /></>);
    const links = container.querySelectorAll('a[href="/lawyer-center"]');
    expect(Array.from(links, a => a.textContent?.trim())).toEqual(['변호사이신가요?', '변호사 등록 및 광고 안내']);
    const entry = screen.getByRole('link', { name: '변호사이신가요?' });
    expect(entry.closest('header')).toBeTruthy();
    expect(entry.closest('#home-nav')).toBeNull();
    expect(container.querySelector('[href="/lawyers"]')).toBeNull();
    const menu = screen.getByRole('button', { name: '메뉴 열기' });
    fireEvent.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    entry.addEventListener('click', event => event.preventDefault(), { once: true });
    fireEvent.click(entry);
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(menu);
    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu);
  });

  it('이용자의 변호사 찾기와 변호사용 안내를 구분한다', () => {
    const { container } = render(<HomeHeader hasAds active="/lawyer-center" />);
    expect(screen.getByText('분야별 변호사 찾기').getAttribute('href')).toBe('/lawyers');
    expect(container.querySelectorAll('[href="/lawyer-center"][aria-current="page"]')).toHaveLength(1);
  });

  it('준비 중인 화면은 입력·제출 기능과 비공개 서버 연결 없이 이메일 문의만 제공한다', () => {
    const { container } = render(<LawyerCenterPage />);
    expect(screen.getByRole('heading', { level: 1, name: '로앤가이드 변호사센터' })).toBeTruthy();
    expect(metadata.title).toBe('로앤가이드 변호사센터 | 변호사 등록 및 광고 안내');
    expect(metadata.openGraph?.title).toBe(metadata.title);
    expect(screen.getByText('회원가입 준비 중')).toBeTruthy();
    expect(screen.getByText(/회원가입과 등록 신청을 받지 않습니다/)).toBeTruthy();
    expect(container.querySelector('form,input,textarea,select,button,iframe')).toBeNull();
    expect(container.querySelectorAll('ol li')).toHaveLength(3);
    expect(container.querySelectorAll('details')).toHaveLength(3);
    const links = Array.from(container.querySelectorAll('a'), a => a.getAttribute('href'));
    expect(links).toEqual(['#contact', `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('[로앤가이드] 변호사 등록 및 광고 문의')}`]);
    expect(container.querySelector('#contact')?.textContent).toContain('보내지 마세요');
    expect(container.innerHTML).not.toMatch(/vercel\.app|supabase\.|portone\.|\/join\/|\/ops\//i);
    expect(metadata.robots).toMatchObject({ index: false, follow: true });
  });
});
