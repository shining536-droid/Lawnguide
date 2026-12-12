import type { LawyerAd } from './lawyer-ads';

/**
 * 실명 광고주 목록 — 변호사가 직접 확인한 사실만 기재한다.
 *
 * 현재 비어 있음: 실제 광고 공개는 이번 작업 범위 밖(오너 검토·법률 검토·의향서 확보 후).
 * 확인 전 초안은 비공개 검토 브랜치에서 관리한다. 공개 소스에 복사하지 않는다.
 * 추가 시 체크리스트:
 *   - id: 안정적 내부 식별자(예: 'lw-NNNN'), 성명·연락처 미포함
 *   - fields: DOMAINS 의 id 만, 최대 3개
 *   - contacts: 변호사 사무소가 제공·확인한 값만. 없는 수단은 키 자체를 생략(추정 생성 금지)
 *   - verified: 사실 확인 완료 후에만 true. startAt 은 실제 게재 개시 시각(초안 작성 시점 아님 — 무료 15일 기산점)
 *   - isFixture: 절대 true 금지
 *   - 이 배열은 클라이언트 번들에 통째로 실린다(헤더·홈·결과 화면이 레지스트리를 읽음). 공개 후보(active+verified+기간 내)가 아닌 항목
 *     (draft·paused·ended·미확인·만료)은 여기 두지 말고 lawyer-ads-drafts.ts(초안)·lawyer-ads-archive.ts(종료, 필요 시 생성)로 옮긴다 — verify:prod 가 FAIL 처리
 *   - 운영용 id↔성명 대응표는 docs/ads/LAWYER_ID_MAP.md 에 기록(방문자 정보 없음)
 */
export const LAWYER_ADS_LIVE: LawyerAd[] = [];
