import { getLawyerAdCandidates, isKnownField } from '@/lib/lawyer-ads';
import { GuideAdList } from './LawyerAdList';

const pilotFields = new Set(['traffic-accident', 'fraud']);

/** 개별 가이드·주제·질문·판례 공통. 기본은 전체 분야이며 pilot과 off로 노출 범위를 줄일 수 있다. */
export default function GuideLawyerAds({ domain }: { domain: string }) {
  const mode = process.env.GUIDE_LAWYER_ADS ?? 'all';
  if (mode !== 'all' && !(mode === 'pilot' && pilotFields.has(domain))) return null;
  if (!isKnownField(domain)) return null;
  const candidates = getLawyerAdCandidates();
  if (!candidates.some(ad => ad.fields.includes(domain))) return null;

  // 정적 글마다 모든 분야의 프로필과 연락처를 다시 직렬화하지 않는다.
  return <GuideAdList field={domain} />;
}
