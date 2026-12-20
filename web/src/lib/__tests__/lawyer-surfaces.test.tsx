import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import LawyerProfile from '@/app/lawyers/[id]/LawyerProfile';
import LawyerAdList from '@/components/lawyer/LawyerAdList';
import ResultLawyerAds from '@/components/lawyer/ResultLawyerAds';
import * as registry from '@/lib/lawyer-ads';
import { LAWYER_ADS_FIXTURES as fixtures } from '@/data/lawyer-ads-fixtures';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-12T12:00:00+09:00'));
  vi.stubGlobal('gtag', vi.fn());
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('광고 목록 및 공통 카드', () => {
  it.each(['home', 'category', 'guide', 'directory', 'result'] as const)('%s에서 광고·상담 고지 후 연락할 수 있고 순서만 바꿀 수 있다', placement => {
    const ads = fixtures.slice(0, 3).map((ad, i) => ({ ...ad, name: ['최사례', '강예시', '이테스트'][i] }));
    const { container } = render(<LawyerAdList candidates={ads} placement={placement} />);
    const notice = screen.getByRole('note');
    expect(notice.textContent).toContain('광고를 신청한 변호사만');
    expect(notice.textContent).toContain('대한변협 등록 전문분야');
    expect(notice.textContent).toContain('상담은 변호사가 제공합니다');
    expect(notice.textContent).toContain('이용자와 변호사 사이에서만');
    expect(notice.textContent).toContain('상담 내용에 책임을 지지 않습니다');
    expect(notice.compareDocumentPosition(container.querySelector('[data-contact]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const order = () => Array.from(container.querySelectorAll<HTMLElement>('[data-lawyer-id]'), node => node.dataset.lawyerId);
    const initial = order();
    const select = screen.getByRole('combobox', { name: '표시 순서' });
    fireEvent.change(select, { target: { value: 'name' } });
    expect(order()).toEqual([ads[1].id, ads[2].id, ads[0].id]);
    expect(Array.from(container.querySelectorAll('[data-position]'), node => node.getAttribute('data-position'))).toEqual(['1', '2', '3']);
    fireEvent.change(select, { target: { value: 'visit' } });
    expect(order()).toEqual(initial);
    const href = screen.getByRole('link', { name: /사칭·불법 상담 신고/ }).getAttribute('href')!;
    expect(href.startsWith('mailto:')).toBe(true);
    expect(Array.from(new URL(href).searchParams.keys())).toEqual(['subject']);
  });

  it('프로필에 지방회와 전체 광고 분야, 연락 전 상담 안내를 표시한다', () => {
    const ad = { ...fixtures[0], localBar: '인천지방변호사회', region: '서울' };
    const { container } = render(<LawyerProfile ad={ad} />);
    expect(screen.getByText(ad.localBar)).toBeTruthy();
    expect(within(screen.getByRole('list', { name: '광고 분야 전체' })).getAllByRole('link')).toHaveLength(ad.fields.length);
    expect(screen.getByRole('note').compareDocumentPosition(container.querySelector('[data-contact]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('link', { name: /사칭·불법 상담 신고/ })).toBeTruthy();
  });

  it('등록 분야의 별도 표기는 해당 광고에만 적용하고 연결 주소와 필터는 유지한다', () => {
    const fields = ['assault', 'fraud', 'sex-crime'];
    const ad = { ...fixtures[0], fields, fieldLabels: { assault: '폭행·상해', fraud: '사기·재산범죄' } };
    const other = { ...fixtures[1], fields };
    const { container } = render(<>
      <LawyerAdList candidates={[ad, other]} placement="category" field="assault" />
      <LawyerProfile ad={ad} />
    </>);
    const card = screen.getByRole('article', { name: ad.name + ' 광고' });
    const tags = ['폭행·상해', '사기·재산범죄', '성범죄'];
    expect(Array.from(card.querySelectorAll('.lawyer-tags li'), li => li.textContent)).toEqual(tags);
    const otherCard = screen.getByRole('article', { name: other.name + ' 광고' });
    expect(within(otherCard).getByText(registry.fieldLabel('assault'))).toBeTruthy();
    const links = Array.from(container.querySelectorAll('.profile-tags a'));
    expect(links.map(a => a.textContent)).toEqual(tags);
    expect(links.map(a => a.getAttribute('href'))).toEqual(fields.map(f => '/lawyers?field=' + f));
    expect(screen.getByText('폭행·상해 가이드 보기').getAttribute('href')).toBe('/guide/assault');
  });

  it('광고주가 없으면 진단 결과에 빈 광고 영역이나 추적 이벤트가 생기지 않는다', () => {
    vi.spyOn(registry, 'getLawyerAdCandidates').mockReturnValue([]);
    expect(renderToStaticMarkup(<ResultLawyerAds domainKey="fraud" />)).toBe('');
    const { container } = render(<ResultLawyerAds domainKey="fraud" />);
    expect(container.firstChild).toBeNull();
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it('광고주가 있으면 진단 결과에서 해당 분야의 카드와 고지를 유지한다', () => {
    vi.spyOn(registry, 'getLawyerAdCandidates').mockReturnValue(fixtures.slice(0, 3));
    render(<ResultLawyerAds domainKey="drug-crime" />);
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('article', { name: fixtures[0].name + ' 광고' })).toBeTruthy();
    expect(screen.getByText(/표시 순서는 방문마다/)).toBeTruthy();
  });

  it('분야가 일치하지 않으면 진단 결과에 빈 광고 안내도 표시하지 않는다', () => {
    vi.spyOn(registry, 'getLawyerAdCandidates').mockReturnValue(fixtures.slice(0, 2));
    const { container } = render(<ResultLawyerAds domainKey="fraud" />);
    expect(container.firstChild).toBeNull();
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it('열어 둔 결과와 프로필도 기간 만료 직후 광고와 연락처를 숨긴다', () => {
    const ad = { ...fixtures[0], endAt: new Date(Date.now() + 1000).toISOString() };
    vi.spyOn(registry, 'getLawyerAdCandidates').mockReturnValue([ad]);
    const { container } = render(<><ResultLawyerAds domainKey="drug-crime" /><LawyerProfile ad={ad} /></>);
    expect(container.querySelector('.lawyer-card')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(container.querySelector('.profile-contact')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(1); });
    expect(container.querySelector('.lawyer-ad-list, [data-contact], [data-profile-header]')).toBeNull();
    expect(container.textContent).not.toContain(ad.name);
    expect(screen.getByText(/현재 게재 기간이 아닙니다/)).toBeTruthy();
  });

  it('서버 HTML에 고정 순서로 이름과 연락처를 내보내지 않는다', () => {
    const html = renderToStaticMarkup(<LawyerAdList placement="home" candidates={fixtures} />);
    expect(html).toContain('aria-busy="true"');
    expect(html).not.toContain('data-lawyer-id');
    expect(html).not.toContain('tel:');
  });

  it('카드마다 광고 표시, 프로필 주소, 제공된 연락 수단만 보여준다', () => {
    render(<LawyerAdList placement="category" candidates={fixtures} />);
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByRole('status').textContent).toContain('6명');
    for (const ad of fixtures.slice(0, 6)) {
      const card = screen.getByRole('article', { name: ad.name + ' 광고' });
      expect(within(card).getByLabelText('광고 표시')).toBeTruthy();
      expect(within(card).getByText('가상 프로필')).toBeTruthy();
      expect(within(card).getByRole('link', { name: ad.name + ' 프로필 보기' }).getAttribute('href'))
        .toBe('/lawyers/' + ad.id);
      const links = Array.from(card.querySelectorAll('[data-contact]'), a => a.getAttribute('data-contact'));
      expect(links.sort()).toEqual(Object.keys(ad.contacts).sort());
    }
  });

  it('결과에서 선택한 분야의 광고만 표시하고 클릭 정보에 진단 분야를 넣지 않는다', () => {
    render(<LawyerAdList candidates={fixtures} placement="result" field="sex-crime" sendCategory={false} />);
    const cards = screen.getAllByRole('article');
    expect(cards.map(c => c.dataset.lawyerId).sort()).toEqual(['fx-a', 'fx-b', 'fx-c']);
    const phone = cards[0].querySelector('a[data-contact="phone"]')!;
    phone.addEventListener('click', event => event.preventDefault());
    fireEvent.click(phone);
    expect(window.gtag).toHaveBeenCalledWith('event', 'lawyer_contact_click', {
      placement: 'result', position: 1, lawyer_id: cards[0].dataset.lawyerId, contact_type: 'phone',
    });
  });

  it('게재 중인 사람이 없으면 다른 분야 광고로 채우지 않는다', () => {
    render(<LawyerAdList candidates={fixtures} placement="category" field="fraud" emptyMode="notice" emptyGuideHref="/guide/fraud" />);
    expect(screen.queryByRole('article')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('0명');
    expect(screen.getByRole('link', { name: /가이드 보기/ }).getAttribute('href')).toBe('/guide/fraud');
  });
});

describe('광고 프로필', () => {
  it('카드에는 짧은 소개를, 상세에는 본문 문단과 서명을 한 번씩 표시한다', () => {
    const ad = {
      ...fixtures[0], intro: '카드 소개입니다.', description: ['첫 문단입니다.', '다음 문단입니다.'],
      signature: { motto: '맺음말입니다.', byline: '예시 사무소 대표변호사' },
      career: ['법무법인(유) 예시 (예시 담당 업무)'],
    };
    for (const placement of ['home', 'category', 'result'] as const) {
      const { unmount } = render(<LawyerAdList placement={placement} candidates={[ad]} />);
      expect(screen.getByText(ad.intro)).toBeTruthy();
      expect(screen.queryByText(ad.description[0])).toBeNull();
      expect(screen.queryByText(ad.signature.motto)).toBeNull();
      unmount();
    }
    const { rerender } = render(<LawyerProfile ad={ad} />);
    expect(screen.queryByText(ad.intro)).toBeNull();
    const section = within(screen.getByRole('region', { name: '소개' }));
    for (const line of [...ad.description, ad.signature.motto, ad.signature.byline]) {
      expect(section.getByText(line)).toBeTruthy();
    }
    expect(screen.getByRole('region', { name: '주요 경력' }).querySelector('li')?.textContent).toBe(ad.career[0]);
    rerender(<LawyerProfile ad={{ ...ad, description: [] }} />);
    expect(screen.getByText(ad.intro)).toBeTruthy();
    expect(screen.queryByText(ad.signature.motto)).toBeNull();
  });

  it('사진과 소개가 없어도 홈·목록·결과 카드에서 이름, 등록 분야와 연락 버튼을 표시한다', () => {
    const ad = { ...fixtures[0], photo: undefined, intro: undefined, description: undefined };
    for (const placement of ['home', 'category', 'result'] as const) {
      const { container, unmount } = render(<LawyerAdList placement={placement} candidates={[ad]} />);
      expect(container.querySelector('.lawyer-identity')?.children).toHaveLength(1);
      expect(container.querySelector('img, .lawyer-intro')).toBeNull();
      expect(container.querySelector('.lawyer-identity')?.textContent).toContain(ad.name);
      expect(container.querySelectorAll('.lawyer-tags li')).toHaveLength(ad.fields.length);
      expect(container.querySelector('[data-contact="phone"]')).toBeTruthy();
      expect(container.querySelector('.ad-badge')).toBeTruthy();
      unmount();
    }
  });

  it('상세 화면에서는 사진·소개 영역을 비우고 학력, 경력, 주소와 연락처를 유지한다', () => {
    const ad = { ...fixtures[0], photo: undefined, intro: undefined, description: undefined,
      career: ['예시 경력'], education: ['예시 학력'], address: ['예시 주소'] };
    const { container } = render(<LawyerProfile ad={ad} />);
    expect(container.querySelector('[data-profile-header]')?.children).toHaveLength(1);
    expect(container.querySelector('img, [data-profile-intro], #profile-description')).toBeNull();
    for (const line of [...ad.career, ...ad.education, ...ad.address]) expect(screen.getByText(line)).toBeTruthy();
    expect(container.querySelector('[data-contact="phone"]')).toBeTruthy();
  });

  it('빈 항목은 생략하고 제공된 상세 항목만 렌더링한다', () => {
    const ad = fixtures[0];
    const { rerender, container } = render(<LawyerProfile ad={ad} />);
    expect(container.querySelector('.profile-details')).toBeNull();
    expect(screen.queryByRole('img')).toBeNull();
    rerender(<LawyerProfile ad={{ ...ad, title: '예시 직책', description: ['예시 소개'], career: [' ', '예시 경력'],
      address: ['예시 주소'], education: [''], photo: '/test-avatar.webp' }} />);
    expect(screen.getByRole('img').getAttribute('src')).toBe('/test-avatar.webp');
    expect(screen.getByText('예시 직책')).toBeTruthy();
    expect(screen.getByText('예시 소개')).toBeTruthy();
    expect(screen.getByText('예시 주소')).toBeTruthy();
    expect(container.querySelectorAll('[data-profile-career] li')).toHaveLength(1);
    expect(screen.queryByText('학력 및 자격')).toBeNull();
  });

  it('유효한 프로필만 조회로 집계하며 같은 프로필은 한 번만 집계한다', () => {
    render(<StrictMode><LawyerProfile ad={fixtures[0]} /></StrictMode>);
    expect(window.gtag).toHaveBeenCalledTimes(1);
    expect(window.gtag).toHaveBeenCalledWith('event', 'lawyer_profile_view', { lawyer_id: 'fx-a', placement: 'profile' });
  });

  it('기간이 지난 프로필에는 연락 수단과 번호 복사 버튼이 없고 조회도 집계하지 않는다', () => {
    vi.setSystemTime(new Date('2027-03-03T12:00:00+09:00'));
    const { container } = render(<LawyerProfile ad={fixtures[0]} />);
    expect(screen.getByText(/현재 게재 기간이 아닙니다/)).toBeTruthy();
    expect(container.querySelector('[data-ad-contacts]')).toBeNull();
    expect(window.gtag).not.toHaveBeenCalled();
  });
});
