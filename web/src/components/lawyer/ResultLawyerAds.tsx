'use client';

import { getLawyerAdCandidates, fieldLabel, isKnownField } from '@/lib/lawyer-ads';
import LawyerAdList from './LawyerAdList';
import { useVisibleAds } from './useAdPeriod';

/**
 * 진단 결과 화면(/chat·/diagnosis) 하단 광고 블록.
 * - 제목 "{분야} 분야 변호사 · 광고". AI 추천·적합성 판정 표현을 쓰지 않는다.
 * - 관련 광고주 전원 노출(데스크톱 2열·모바일 1열). 처음 2명만 보여주는 방식 금지.
 * - GA4 category 는 보내지 않는다(이용자의 진단 분류 비전송) → sendCategory=false.
 * - 인쇄(report-hide)에서는 제외.
 */
export default function ResultLawyerAds({ domainKey }: { domainKey?: string }) {
  const field = domainKey && isKnownField(domainKey) ? domainKey : undefined;
  const candidates = useVisibleAds(getLawyerAdCandidates());
  // 공개 광고주가 없으면 진단 결과에서 제목·빈 목록·광고 고지를 모두 생략한다.
  if (!field || !candidates.some(ad => ad.fields.includes(field))) return null;
  return (
    <div className="report-hide">
      <LawyerAdList
        candidates={candidates}
        placement="result"
        field={field}
        sendCategory={false}
        columns={2}
        title={`${fieldLabel(field)} 분야 변호사 · 광고`}
        description="이 분야를 선택한 광고 변호사입니다. 프로필을 보고 원하시는 사무소에 직접 연락하세요."
        emptyMode="notice"
        emptyGuideHref={`/guide/${field}`}
        moreHref={`/lawyers?field=${field}`}
        headingLevel="h3"
      />
    </div>
  );
}
