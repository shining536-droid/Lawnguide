/**
 * 변호사 광고 데이터 모델 + 게재 정책 (2026-12-11 구현).
 *
 * 저장 방식: 빌드 시 TS 상수(import 만 사용). 런타임 fs 접근 금지(Vercel 함수 번들 NFT 사고 방지 — CLAUDE.md).
 *
 * 데이터 소스 2종(분리):
 *   - lawyer-ads-live.ts     : 실명 광고주. 공개가 확인된 정보만 기재.
 *   - lawyer-ads-fixtures.ts : 로컬 프리뷰용 가상 프로필 6명. isFixture=true 로 화면에 "가상" 표시.
 *   선택: NEXT_PUBLIC_LAWYER_ADS_SOURCE=fixture 일 때만 fixture. 그 외(미설정·live) 는 live.
 *   → Vercel 에는 이 변수를 두지 않으므로 운영 빌드에 가상 프로필이 섞일 수 없다.
 *
 * 공개 조건(=publishable, lib/lawyer-ads.ts): status==='active' && verified && 게재기간 내(now 기준).
 * 시간 기준: startAt/endAt 은 오프셋 포함 ISO 문자열(+09:00). 서버·클라이언트 모두 절대 시각(epoch)으로 비교하고,
 * 화면 표시만 Asia/Seoul 로 포맷한다.
 */

export type LawyerAdStatus = 'draft' | 'active' | 'paused' | 'ended';
export type ContactType = 'phone' | 'kakao' | 'website';

export interface LawyerAdContacts {
  /** 승인된 전화번호. 숫자·하이픈. 없으면 버튼 숨김 */
  phone?: string;
  /** 사무소가 제공·확인한 카카오톡 채널 채팅 또는 오픈채팅 URL(https). 전화번호로 추정 생성 금지 */
  kakao?: string;
  /** 확인된 https 홈페이지 URL */
  website?: string;
}

export interface LawyerAd {
  /** 안정적인 내부 id (GA4 lawyer_id 로 전송). 성명·연락처와 무관한 값 */
  id: string;
  /** 관리용 접수 순번. 화면 순서와 무관(방문별 무작위) */
  intakeNo: number;
  name: string;
  firm: string;
  region: string;
  /** 실제 가입한 지방회. 사무소 주소에서 추론하지 않는다. */
  localBar?: string;
  /** 변호사가 제공·확인한 사진 경로(/public 기준). 없으면 사진 영역 생략 */
  photo?: string;
  /** 직책(예: 대표변호사). 변호사가 확인한 표기만 */
  title?: string;
  /** 짧은 소개(≤120자 권장). 카드에 표시하고 상세 소개가 없으면 프로필 상단에도 표시. 확인되지 않은 경력·전문·승소율·후기 금지 */
  intro?: string;
  /** 상세 소개(문단 배열) — 상세 페이지에만. 구체적 업무 내용을 사실 서술로. 변호사 승인 문구만 */
  description?: string[];
  /** 변호사가 제공한 상세 소개의 맺음말과 서명 */
  signature?: { motto: string; byline: string };
  /** 주요 경력(항목 배열, 기간·기관 사실 서술. '출신'·'전관' 류 표현 금지) — 상세 페이지에만 */
  career?: string[];
  /** 학력 및 자격(항목 배열) — 상세 페이지에만 */
  education?: string[];
  /** 사무소 주소(줄 배열. 분사무소가 있으면 2줄) — 상세 페이지에만 */
  address?: string[];
  /** 등록 분야 slug ≤3 (lib/domains-client DOMAINS id). 노출 분류에 사용 */
  fields: string[];
  /** 변호사가 확인한 등록 분야 표기. 광고 연결과 필터에는 기존 분야 slug를 사용한다. */
  fieldLabels?: Record<string, string>;
  contacts: LawyerAdContacts;
  status: LawyerAdStatus;
  /** 프로필 확인 완료 여부(운영자가 변호사와 사실 확인 후 true) */
  verified: boolean;
  /** 게재 시작·종료(오프셋 포함 ISO). 종료 미정이면 endAt 생략 */
  startAt?: string;
  endAt?: string;
  /** 가상 프로필 표시(프리뷰 전용). 실명 데이터에는 절대 true 금지 */
  isFixture?: boolean;
}

/**
 * 게재 정책(설정 분리). 현재 기준: 2027-02-28 까지 최대 6명. 이후 정책은 오너가 결정한다(임의 확정 금지).
 */
export const LAWYER_AD_POLICY = {
  maxActive: 6,
  maxFieldsPerLawyer: 3,
  policyUntil: '2027-02-28',
  timeZone: 'Asia/Seoul',
  /** 방문(visit) 정의: 같은 브라우저 탭, 마지막 활동 후 30분 경과 시 새 순서. GA4 세션과 동일 개념은 아님 */
  visitTtlMinutes: 30,
} as const;

export type LawyerAdsSource = 'live' | 'fixture';

export function getLawyerAdsSource(): LawyerAdsSource {
  const fixture = process.env.NEXT_PUBLIC_LAWYER_ADS_SOURCE === 'fixture';
  // 운영(Vercel production) 빌드에서 가상 프로필이 섞이면 빌드 자체를 실패시킨다. 서버/빌드 환경에서만 평가된다
  // (VERCEL_ENV 는 NEXT_PUBLIC_ 이 아니라 브라우저 번들에는 들어가지 않는다).
  if (fixture && process.env.VERCEL_ENV === 'production') {
    throw new Error('[lawyer-ads] NEXT_PUBLIC_LAWYER_ADS_SOURCE=fixture 는 운영 빌드에서 허용되지 않습니다. 환경변수를 제거하세요.');
  }
  return fixture ? 'fixture' : 'live';
}
