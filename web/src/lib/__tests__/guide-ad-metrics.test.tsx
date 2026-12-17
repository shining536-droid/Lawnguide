import { StrictMode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GuideArticleTracker from '@/components/GuideArticleTracker';
import { SeriesPage } from '@/components/GuideSeries';
import { QuestionGuide } from '@/components/QuestionGuide';
import { topics, rulings, hubUrl, rulingUrl } from '../guide-series';
import { questionGroups, groupPath, questionPath } from '../guide-questions';
import GuideLawyerAds from '@/components/lawyer/GuideLawyerAds';
import LawyerProfile from '@/app/lawyers/[id]/LawyerProfile';
import { LAWYER_ADS_FIXTURES as fixtures } from '@/data/lawyer-ads-fixtures';
import { DOMAINS } from '@/lib/domains-client';
import * as registry from '../lawyer-ads';
import { measurementPage, resetMeasurementPageForTests, trackGuideStart } from '../measurement-page';
import { trackProfileClick } from '../lawyer-ad-analytics';

vi.mock('next/link', () => ({
  default: (props: React.ComponentProps<'a'>) => <a {...props} />,
}));

const track = vi.fn();
const ad = { ...fixtures[0], fields: ['fraud'], intro: '상세 소개' };
const path = (url: string) => window.history.replaceState(null, '', url);
function click(link: Element, ctrlKey = false) {
  link.addEventListener('click', e => e.preventDefault(), { once: true });
  fireEvent.click(link, { ctrlKey });
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-16T12:00:00+09:00'));
  vi.stubGlobal('gtag', track.mockReset());
  vi.stubEnv('GUIDE_LAWYER_ADS', undefined);
  vi.spyOn(registry, 'getLawyerAdCandidates').mockReturnValue([ad, fixtures[1], fixtures[2], fixtures[3]]);
  path('/guide/fraud/example');
});
afterEach(() => {
  cleanup();
  path('/');
  resetMeasurementPageForTests();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('분야 일치와 단계별 게재', () => {
  it('게재 시각을 확인하기 전 정적 본문에는 광고 제목과 연락처를 남기지 않는다', () => {
    expect(renderToStaticMarkup(<GuideLawyerAds domain="fraud" />)).toBe('');
  });
  it('시범 두 분야에만 일치하는 카드 전부를 표시하고 만료 즉시 고지까지 숨긴다', () => {
    vi.stubEnv('GUIDE_LAWYER_ADS', 'pilot');
    const { container, rerender } = render(<GuideLawyerAds domain="traffic-accident" />);
    expect(screen.getAllByRole('article').map(el => el.dataset.lawyerId).sort()).toEqual(['fx-b', 'fx-d']);
    expect(screen.queryByText('성범죄')).toBeNull();
    rerender(<GuideLawyerAds domain="inheritance" />);
    expect(container.firstChild).toBeNull();
    rerender(<GuideLawyerAds domain="fraud" />);
    expect(screen.getByRole('article').dataset.lawyerId).toBe(ad.id);
    expect(screen.queryByText(ad.intro)).toBeNull();
    act(() => { vi.advanceTimersByTime(Date.parse(ad.endAt!) - Date.now() + 1); });
    expect(container.firstChild).toBeNull();
  });

  it.each([undefined, 'all'])('기본값과 전체 모드에서 각 분야의 광고만 표시한다 (설정 %s)', mode => {
    vi.stubEnv('GUIDE_LAWYER_ADS', mode);
    const { container, rerender } = render(<GuideLawyerAds domain="unknown" />);
    expect(container.firstChild).toBeNull();
    for (const { id } of DOMAINS) {
      rerender(<GuideLawyerAds domain={id} />);
      const expected = [ad, fixtures[1], fixtures[2], fixtures[3]].filter(a => a.fields.includes(id));
      expect(screen.queryAllByRole('article').map(el => el.dataset.lawyerId).sort()).toEqual(expected.map(a => a.id).sort());
      if (!expected.length) expect(container.firstChild).toBeNull();
    }
  });

  it.each(['off', 'typo', ''])('중단 또는 잘못된 설정에서는 광고를 숨긴다 (설정 %s)', value => {
    vi.stubEnv('GUIDE_LAWYER_ADS', value);
    const { container } = render(<GuideLawyerAds domain="fraud" />);
    expect(container.firstChild).toBeNull();
  });

  it('광고주가 추가되면 이전에 비어 있던 분야도 코드 수정 없이 연결한다', () => {
    const candidates = vi.mocked(registry.getLawyerAdCandidates);
    const { container, rerender } = render(<GuideLawyerAds domain="wage" />);
    expect(container.firstChild).toBeNull();
    candidates.mockReturnValue([ad, { ...fixtures[1], fields: ['wage'] }]);
    rerender(<GuideLawyerAds domain="wage" />);
    expect(screen.getByRole('article').dataset.lawyerId).toBe(fixtures[1].id);
    expect(screen.queryByText(ad.name)).toBeNull();
  });
});

describe('주제·질문·판례의 가이드 광고', () => {
  const ruling = rulings.find(r => r.domain === 'fraud')!;
  const topic = topics.find(t => t.domain === ruling.domain && t.key === ruling.topic)!;
  const group = questionGroups.find(g => g.domain === 'fraud')!;
  const question = group.questions[0];

  it.each([
    { url: hubUrl(topic), page: <SeriesPage topic={topic} /> },
    { url: rulingUrl(ruling), page: <SeriesPage topic={topic} ruling={ruling} /> },
    { url: groupPath(group), page: <QuestionGuide group={group} /> },
    { url: questionPath(group, question), page: <QuestionGuide group={group} question={question} /> },
  ])('$url 에서 진단 버튼 다음에 같은 분야 광고만 한 번 표시한다', ({ url, page }) => {
    path(url);
    const { container, rerender } = render(page);
    const cta = container.querySelector('[data-guide-zone] > aside')!;
    expect(cta.querySelectorAll('a')).toHaveLength(2);
    expect(container.querySelectorAll('.guide-lawyer-ads')).toHaveLength(1);
    expect(cta.nextElementSibling?.matches('.guide-lawyer-ads')).toBe(true);
    const cards = container.querySelectorAll('[data-lawyer-id]');
    expect(Array.from(cards, c => c.getAttribute('data-lawyer-id'))).toEqual([ad.id]);
    click(cards[0].querySelector('[data-contact="phone"]')!);
    expect(track.mock.calls).toEqual([['event', 'lawyer_contact_click', {
      placement: 'guide', lawyer_id: ad.id, position: 1, category: 'fraud', guide_domain: 'fraud', contact_type: 'phone',
    }]]);

    vi.mocked(registry.getLawyerAdCandidates).mockReturnValue([fixtures[1]]);
    rerender(<StrictMode>{page}</StrictMode>);
    expect(container.querySelector('.lawyer-ad-list, [data-lawyer-id]')).toBeNull();
    expect(container.querySelectorAll('[data-guide-zone] > aside a')).toHaveLength(2);
  });
});

describe('카드와 프로필을 구분해 귀속', () => {
  it('백그라운드에서 미리 열린 프로필은 탭을 활성화한 뒤 한 번만 센다', () => {
    const state = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    path('/lawyers/' + ad.id);
    render(<LawyerProfile ad={ad} />);
    expect(track).not.toHaveBeenCalled();
    state.mockReturnValue('visible');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(track.mock.calls).toEqual([['event', 'lawyer_profile_view', { placement: 'profile', lawyer_id: ad.id }]]);
  });

  it('분석 차단·예외가 발생해도 프로필과 연락 링크는 그대로 둔다', () => {
    vi.stubGlobal('gtag', () => { throw new Error('blocked'); });
    const { container } = render(<GuideLawyerAds domain="fraud" />);
    const link = screen.getByRole('link', { name: ad.name + ' 프로필 보기' });
    expect(link.getAttribute('href')).toBe('/lawyers/' + ad.id);
    click(link);
    const phone = container.querySelector('a[data-contact="phone"]')!;
    expect(phone.getAttribute('href')).toMatch(/^tel:/);
    click(phone);
  });

  it.each([true, false])('이름 또는 프로필 링크 → 조회 → 전화가 각각 한 번씩 기록된다 (이름 %s)', name => {
    const { unmount } = render(<GuideLawyerAds domain="fraud" />);
    click(screen.getByRole('link', { name: name ? ad.name : ad.name + ' 프로필 보기' }));
    unmount();
    path('/lawyers/' + ad.id);
    const { container } = render(<StrictMode><LawyerProfile ad={ad} /></StrictMode>);
    click(container.querySelector('[data-contact="phone"]')!);
    const common = { lawyer_id: ad.id, position: 1, guide_domain: 'fraud' };
    expect(track.mock.calls).toEqual([
      ['event', 'lawyer_profile_click', { ...common, placement: 'guide', category: 'fraud' }],
      ['event', 'lawyer_profile_view', { ...common, placement: 'profile_guide' }],
      ['event', 'lawyer_contact_click', { ...common, placement: 'profile_guide', contact_type: 'phone' }],
    ]);
  });

  it.each(['new-tab', 'other-page', 'other-id', 'result'])('%s 경로에서 원래 분야나 다른 변호사 정보가 섞이지 않는다', mode => {
    trackProfileClick({
      lawyer_id: mode === 'other-id' ? 'other' : ad.id, position: 1,
      placement: mode === 'result' ? 'result' : 'guide', category: 'fraud',
    }, mode !== 'new-tab');
    if (mode === 'other-page') measurementPage('/guide');
    path('/lawyers/' + ad.id);
    render(<LawyerProfile ad={ad} />);
    expect(track.mock.calls[1][2]).toEqual(mode === 'result'
      ? { placement: 'profile_result', position: 1, lawyer_id: ad.id }
      : { placement: 'profile', lawyer_id: ad.id });
    if (mode === 'result') expect(JSON.stringify(track.mock.calls)).not.toContain('fraud');
  });
  it('동일한 변호사 목록에서도 필터를 바꾸면 새 노출 기회다', () => {
    path('/lawyers?field=fraud');
    const first = measurementPage();
    path('/lawyers?field=fraud&other=private');
    expect(measurementPage()).toBe(first);
    path('/lawyers?field=traffic-accident');
    expect(measurementPage()).not.toBe(first);
  });
});

describe('개별 글에서 진단 시작까지', () => {
  it.each(['/chat?domain=fraud', '/diagnosis/fraud'])('%s 진입·첫 응답·재시도를 구분한다', url => {
    const { unmount } = render(<StrictMode>
      <GuideArticleTracker domain="fraud" slug="example" />
      <a href={url}>진단</a>
    </StrictMode>);
    click(screen.getByRole('link'));
    unmount();
    path(url);
    measurementPage();
    expect(track.mock.calls).toEqual([['event', 'guide_article_view', { guide_domain: 'fraud' }]]);
    trackGuideStart('fraud');
    trackGuideStart('fraud');
    expect(track.mock.calls.slice(1)).toEqual([['event', 'guide_diagnosis_start', { guide_domain: 'fraud' }]]);
  });

  it('다른 분야나 새 탭으로 이동한 뒤의 시작은 해당 글 실적에서 제외한다', () => {
    render(<><GuideArticleTracker domain="fraud" slug="example" />
      <a href="/chat?domain=fraud">새 탭</a><a href="/chat?domain=divorce">다른 분야</a></>);
    click(screen.getByText('새 탭'), true);
    expect(measurementPage().outgoing).toBeUndefined();
    click(screen.getByText('다른 분야'));
    path('/chat?domain=divorce');
    trackGuideStart('divorce');
    expect(track.mock.calls).toHaveLength(1);
  });
});
