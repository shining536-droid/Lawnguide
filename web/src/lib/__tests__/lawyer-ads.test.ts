import { describe, it, expect, vi } from 'vitest';
import { filterPublishable, filterByField, validateLawyerAds, fieldsOf, isWithinPeriod, formatKST } from '../lawyer-ads';
import { LAWYER_ADS_FIXTURES } from '@/data/lawyer-ads-fixtures';
import { LAWYER_ADS_LIVE } from '@/data/lawyer-ads-live';
import { LAWYER_ADS_DRAFTS } from '@/data/lawyer-ads-drafts';
import { LAWYER_AD_POLICY, type LawyerAd } from '@/data/lawyer-ads';

const NOW = new Date('2026-12-11T12:00:00+09:00');

function mk(over: Partial<LawyerAd> & { id: string }): LawyerAd {
  return {
    intakeNo: 1,
    name: `테스트 ${over.id}`,
    firm: '테스트 사무소',
    region: '서울',
    localBar: '서울지방변호사회',
    address: ['테스트 사무소 주소'],
    intro: '소개',
    fields: ['fraud'],
    contacts: { phone: '02-000-0000' },
    status: 'active',
    verified: true,
    startAt: '2026-12-01T00:00:00+09:00',
    ...over,
  };
}

describe('filterPublishable', () => {
  it('fixture: 만료·중지·미확인 3명을 빼고 6명만 공개된다', () => {
    const pub = filterPublishable(LAWYER_ADS_FIXTURES, NOW).map((a) => a.id);
    expect(pub).toEqual(['fx-a', 'fx-b', 'fx-c', 'fx-d', 'fx-e', 'fx-f']);
    expect(pub).not.toContain('fx-g-expired');
    expect(pub).not.toContain('fx-h-paused');
    expect(pub).not.toContain('fx-i-unverified');
  });

  it('0명·1명도 그대로 처리한다', () => {
    expect(filterPublishable([], NOW)).toEqual([]);
    expect(filterPublishable([mk({ id: 'one' })], NOW)).toHaveLength(1);
  });

  it('게재 시작 전·종료 후는 제외 (오프셋 포함 ISO 를 절대 시각으로 비교)', () => {
    const notYet = mk({ id: 'later', startAt: '2026-12-12T00:00:00+09:00' });
    const ended = mk({ id: 'ended', endAt: '2026-12-10T23:59:59+09:00' });
    expect(isWithinPeriod(notYet, NOW)).toBe(false);
    expect(isWithinPeriod(ended, NOW)).toBe(false);
    // UTC 로 적어도 같은 순간이면 같은 판정
    const endedUtc = mk({ id: 'ended-utc', endAt: '2026-12-10T14:59:59Z' });
    expect(isWithinPeriod(endedUtc, NOW)).toBe(false);
  });

  it('상한(6) 초과 시 접수 순번 기준으로 자른다', () => {
    const many = Array.from({ length: 8 }, (_, i) => mk({ id: `m${i}`, intakeNo: 8 - i }));
    const pub = filterPublishable(many, NOW);
    expect(pub).toHaveLength(LAWYER_AD_POLICY.maxActive);
    expect(pub.map((a) => a.intakeNo)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('filterByField / fieldsOf', () => {
  it('마약범죄는 공동 노출하고 성범죄·아동성범죄·디지털성범죄는 개별 등록에 따라 구분한다', () => {
    const ads = [
      mk({ id: 'a', fields: ['sex-crime', 'drug-crime', 'dui'] }),
      mk({ id: 'b', fields: ['sex-crime', 'traffic-accident', 'real-estate-sale'] }),
      mk({ id: 'c', fields: ['drug-crime', 'child-sex-crime', 'digital-sex-crime'] }),
    ];
    expect(validateLawyerAds(ads, { source: 'live', now: NOW })).toEqual([]);
    const matching = (field: string) => filterByField(ads, field).map(ad => ad.id);
    expect(matching('drug-crime')).toEqual(['a', 'c']);
    expect(matching('sex-crime')).toEqual(['a', 'b']);
    expect(matching('child-sex-crime')).toEqual(['c']);
    expect(matching('digital-sex-crime')).toEqual(['c']);
    expect(matching('assault')).toEqual([]);
  });

  it('분야 일치만 남기고, 다른 분야 변호사로 대체 노출하지 않는다', () => {
    const pub = filterPublishable(LAWYER_ADS_FIXTURES, NOW);
    expect(filterByField(pub, 'sex-crime').map((a) => a.id)).toEqual(['fx-a', 'fx-b', 'fx-c']);
    expect(filterByField(pub, 'fraud')).toEqual([]);
    expect(filterByField(pub, undefined)).toHaveLength(6);
  });

  it('fieldsOf 는 DOMAINS 순서로 등록 분야만 돌려준다', () => {
    const f = fieldsOf(filterPublishable(LAWYER_ADS_FIXTURES, NOW));
    expect(f).toContain('sex-crime');
    expect(f).not.toContain('fraud');
    expect(f.indexOf('wage')).toBeLessThan(f.indexOf('divorce'));
  });
});

describe('validateLawyerAds', () => {
  it('실명 광고의 소속 지방회와 사무소 주소를 지역명으로 대체할 수 없다', () => {
    const errors = validateLawyerAds([mk({ id: 'a', localBar: undefined, address: [] })], { source: 'live', now: NOW });
    expect(errors).toEqual(['[a] 소속 지방변호사회 누락', '[a] 근무 사무소 주소 누락']);
  });

  it('광고별 분야 표기는 등록된 분야의 비어 있지 않은 값만 허용한다', () => {
    const ad = mk({ id: 'labels', fields: ['assault', 'fraud'] });
    expect(validateLawyerAds([{ ...ad, fieldLabels: { assault: '폭행·상해' } }])).toEqual([]);
    const invalid: Record<string, string>[] = [{ fraud: '  ' }, { 'sex-crime': '성범죄' }];
    for (const fieldLabels of invalid) {
      expect(validateLawyerAds([{ ...ad, fieldLabels }]).some(e => e.includes('등록 분야 표기'))).toBe(true);
    }
  });

  it('소개가 없는 프로필은 허용하고 공백과 글자 수 초과는 거부한다', () => {
    const ad = mk({ id: 'no-bio', intro: undefined });
    expect(validateLawyerAds([ad])).toEqual([]);
    for (const intro of ['   ', '가'.repeat(161)]) {
      expect(validateLawyerAds([{ ...ad, intro }]).some((e) => e.includes('소개'))).toBe(true);
    }
  });

  it('fixture 레지스트리는 검증을 통과한다', () => {
    expect(validateLawyerAds(LAWYER_ADS_FIXTURES, { source: 'fixture', now: NOW })).toEqual([]);
  });

  it('실명 레지스트리도 통과하고 가상 플래그가 없다', () => {
    expect(validateLawyerAds(LAWYER_ADS_LIVE, { source: 'live', now: NOW })).toEqual([]);
    expect(LAWYER_ADS_LIVE.every((a) => !a.isFixture)).toBe(true);
  });

  it('확인용 초안은 검증을 통과하되 미확인·비활성·게재일 없음·사진 없음 상태를 유지한다 (연락처는 공식 홈페이지 확인값만)', () => {
    expect(validateLawyerAds(LAWYER_ADS_DRAFTS, { source: 'live', now: NOW })).toEqual([]);
    for (const d of LAWYER_ADS_DRAFTS) {
      expect(d.status).toBe('draft');
      expect(d.verified).toBe(false);
      expect(d.startAt).toBeUndefined();
      expect(d.endAt).toBeUndefined();
      expect(d.photo).toBeUndefined(); // 사진 사용 승인 전
      expect(d.isFixture).toBeFalsy();
      // 확인된 사실 정보로 교체됐는지: "(확인 필요)" 자리표시가 남아 있으면 실패
      for (const v of [d.firm, d.region, d.intro ?? '', ...(d.description ?? []), ...(d.career ?? []), ...(d.education ?? []), ...(d.address ?? [])]) {
        expect(v).not.toMatch(/확인 필요|확인 후 확정/);
      }
      expect(d.intro?.length ?? 0).toBeLessThanOrEqual(120);
      // 상세 항목이 채워져 있다(경력·학력·주소)
      expect(d.title).toBeTruthy();
      expect(d.career?.length).toBeGreaterThan(0);
      expect(d.education?.length).toBeGreaterThan(0);
      expect(d.address?.length).toBeGreaterThan(0);
      // 규정 회피 표현(출신·전관·전문·승소율·후기·수임료) 금지
      for (const v of [d.intro ?? '', ...(d.description ?? []), ...(d.career ?? [])]) {
        expect(v).not.toMatch(/출신|전관|전문\s*변호사|승소율|후기|수임료|무료\s*상담/);
      }
    }
    // 초안이 공개 후보로 새지 않는다 + live 와 id 충돌 없음
    expect(filterPublishable(LAWYER_ADS_DRAFTS, NOW)).toEqual([]);
    const liveIds = new Set(LAWYER_ADS_LIVE.map((a) => a.id));
    expect(LAWYER_ADS_DRAFTS.some((d) => liveIds.has(d.id))).toBe(false);
  });

  it('분야 4개·알 수 없는 slug·id 중복·활성 초과·실명 소스의 isFixture 를 잡는다', () => {
    const bad: LawyerAd[] = [
      mk({ id: 'dup', fields: ['fraud', 'divorce', 'wage', 'dui'] }),
      mk({ id: 'dup', fields: ['nope'] }),
      mk({ id: 'fx', isFixture: true }),
      ...Array.from({ length: 5 }, (_, i) => mk({ id: `x${i}` })),
    ];
    const errs = validateLawyerAds(bad, { source: 'live', now: NOW });
    expect(errs.some((e) => e.includes('분야 4개'))).toBe(true);
    expect(errs.some((e) => e.includes('알 수 없는 분야'))).toBe(true);
    expect(errs.some((e) => e.includes('id 중복'))).toBe(true);
    expect(errs.some((e) => e.includes('isFixture'))).toBe(true);
    expect(errs.some((e) => e.includes('상한'))).toBe(true);
  });

  it('상세 항목(description/career/education/address)에 빈 항목이 있으면 잡는다', () => {
    const base = LAWYER_ADS_FIXTURES[0];
    const errs = validateLawyerAds([{ ...base, career: ['a', ' '], address: [''] }], { now: NOW });
    expect(errs.some((e) => e.includes('career'))).toBe(true);
    expect(errs.some((e) => e.includes('address'))).toBe(true);
    expect(validateLawyerAds([{ ...base, career: ['2019~2022 해군 법무관'], address: ['서울'] }], { now: NOW })).toEqual([]);
  });

  it('카카오·홈페이지는 https 만, 전화는 숫자/하이픈만', () => {
    const errs = validateLawyerAds([mk({ id: 'c', contacts: { phone: 'abc', kakao: 'http://x', website: 'ftp://y' } })], { now: NOW });
    expect(errs.filter((e) => e.includes('[c]'))).toHaveLength(3);
  });
});

describe('formatKST', () => {
  it('한국 시간 날짜로 표시하고 KST 를 명시한다', () => {
    expect(formatKST('2026-12-01T00:00:00+09:00')).toMatch(/2026\. 12\. 01\.? \(KST\)/);
    expect(formatKST('2026-11-30T15:00:00Z')).toMatch(/2026\. 12\. 01/);
    expect(formatKST(undefined)).toBeNull();
  });
});

describe('getLawyerAdsSource — 운영 fixture 차단', () => {
  it('VERCEL_ENV=production 에서 fixture 는 빌드 오류', async () => {
    vi.stubEnv('NEXT_PUBLIC_LAWYER_ADS_SOURCE', 'fixture');
    vi.stubEnv('VERCEL_ENV', 'production');
    const { getLawyerAdsSource } = await import('@/data/lawyer-ads');
    expect(() => getLawyerAdsSource()).toThrow(/운영 빌드/);
    vi.unstubAllEnvs();
  });
  it('preview/로컬에서는 fixture 허용, 미설정이면 live', async () => {
    vi.stubEnv('NEXT_PUBLIC_LAWYER_ADS_SOURCE', 'fixture');
    vi.stubEnv('VERCEL_ENV', 'preview');
    const { getLawyerAdsSource } = await import('@/data/lawyer-ads');
    expect(getLawyerAdsSource()).toBe('fixture');
    vi.stubEnv('NEXT_PUBLIC_LAWYER_ADS_SOURCE', '');
    expect(getLawyerAdsSource()).toBe('live');
    vi.unstubAllEnvs();
  });
});
