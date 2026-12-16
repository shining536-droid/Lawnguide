# 광고 계측 설계 (2026-12-01, 설계만·미구현)

> 실제 이벤트와 계산식은 [가이드 광고 성과 측정](11_GUIDE_AD_MEASUREMENT.md)을 참고한다. 아래는 초기 기획 기록이다.

## 1. 이벤트 (GA4, 기존 `gtag('event', …)` 패턴 그대로)
| 이벤트 | 발생 시점 | 매개변수 | 중복 규칙 |
|---|---|---|---|
| `ad_impression` | 카드가 뷰포트 50% 이상 **1초** 연속 노출(IntersectionObserver) — 뷰어블 기준 | `ad_id, field, region, placement('home'|'lawyers'|'result_cta') — 홈 카드 직접 노출(v2)이라 'home' 노출이 실제 광고 노출로 집계됨, position(1..n), page_path` | 같은 페이지뷰에서 ad_id 당 1회 |
| `ad_list_view` | `/lawyers` 목록 렌더 완료 | `field, region, n_ads, n_free, source('home'|'result'|'direct')` | 페이지뷰당 1회 |
| `ad_profile_view` | 카드 펼침/상세 열기 | `ad_id, field, placement` | 페이지뷰당 ad_id 1회 |
| `ad_phone_reveal` | 전화번호 보기 클릭 | `ad_id, field, placement` | 1회 |
| `ad_phone_click` | `tel:` 클릭 | `ad_id, field, placement` | 1회 |
| `ad_kakao_click` | 카카오 채널 클릭 | `ad_id, field, placement` | 1회 |
| `ad_site_click` | 홈페이지 이동 | `ad_id, field, placement` | 1회 |
| `home_lawyers_more_click` | 홈 광고 블록 "변호사 더 보기" 클릭 | `n_ads_shown` | 1회 |

노출 균형 검증용 export(02 §2-1 B): `ad_impression` 을 `ad_id × 날짜 × placement × position` 으로 뽑은 `ad_impressions_by_ad_day.csv`. 균형 지수 = min/max 광고주별 월 노출 ≥ 0.80, 위치 1·2 점유율 ±15 %p. 월 리포트에 모든 광고주 노출 수(익명 표기)와 균형 지수를 함께 싣는다.
| `result_lawyers_click` | 진단 결과 카드의 "{분야} 변호사 보기" 클릭 | `domain, result_type_id?` → **답변·risk 는 보내지 않음** | 1회 |

기존 유지: `chat_start/complete`, `situation_start/complete`, `cta_click`. `expert_modal_view`·`expert_waitlist_click` 은 버튼 대체 시점에 종료(리포트 연속성 위해 2주 병행 후 제거).

## 2. 광고주 리포트 지표 (월 1회)
| 지표 | 정의 | 출처 |
|---|---|---|
| 광고 노출 | `ad_impression` 수 (뷰어블) | GA4 |
| 프로필 조회 | `ad_profile_view` 수 | GA4 |
| 전화번호 확인 | `ad_phone_reveal` 수 | GA4 |
| 전화 클릭 | `ad_phone_click` 수 | GA4 |
| 카카오 클릭 | `ad_kakao_click` 수 | GA4 |
| 홈페이지 이동 | `ad_site_click` 수 | GA4 (광고주 측 GA 의 utm_campaign 과 대조 가능) |
| 참고 지표 | 분야 목록 조회(`ad_list_view`), 진단 결과→목록 클릭(`result_lawyers_click`), 분야 진단 완료 수 | GA4 |
- 통화 성사·상담 전환·수임은 측정하지 않으며 리포트에 "측정 불가" 로 적는다. 사용자 식별자·답변 내용은 수집하지 않는다.
- 봇·중복 클릭: GA4 기본 필터 + 같은 세션 동일 이벤트 1회 집계. 국내(KR) 세션만 리포트, SG 등은 제외.

## 3. 수집 경로와 개인정보
- 1차: GA4 이벤트(현재 `/privacy` 에 GA4 수집 항목 고지됨). 광고 이벤트 매개변수에 개인정보 없음(ad_id·분야·지면만). 그래도 `/privacy` 의 "수집 항목" 에 광고 이벤트를 추가 기재(06 문서).
- 2차(선택, 정확도 보강): Vercel 함수로 `ad_impression/ad_*_click` 을 서버 집계(IP 저장 없이 일 단위 카운트만). 베타에서는 GA4 만으로 시작.
- 광고주에게는 **집계값만** 제공. 원시 로그·세션 데이터 제공 금지.

## 3-1. 계측 보완 백로그 (광고 구현과 별개, 다음 계측 변경 때 함께 — 2026-12-01 기록)
| # | 항목 | 왜 | 설계 |
|---|---|---|---|
| B1 | **/chat 첫 답변 이벤트** `chat_first_answer` | `chat_start` 는 페이지 진입이라 /chat 경로의 "실제 진단 시작" 이 지금은 측정 불가. 광고주 제안서의 "시작자" 가 /diagnosis 만 반영됨 | /chat 에서 사용자가 첫 선택지를 고른 시점 1회, 매개변수 `page_domain`(기존 chat_start 와 동일 명) + `entry_surface='chat_route'`. 이후 01 의 #4b 를 `situation_start ∪ chat_first_answer` 로 확장하고 `unique_start_users.csv` 정규식을 `^(situation_start\|chat_first_answer)$` 로 바꾼다. **chat_start 는 계속 "진입" 으로만 쓴다** |
| B2 | 진단 소요 시간 | 홈·/chat 의 "평균 3분" 표기를 실측 근거가 없어 2026-12-01 에 제거함. 복원하려면 측정이 필요 | `*_complete` 에 `elapsed_sec`(첫 답변~결과 도달, 클라이언트 측정, 정수 초) 매개변수 추가 → GA4 맞춤 측정항목. 중앙값으로만 표기("절반 이상이 N분 안에 완료" 형식), 평균 금지 |
| B3 | `chat_start` 의 `page_domain` → `guide_domain` 통일 | 분야별 시작 분해가 두 매개변수로 갈라짐(01 #8) | 매개변수 둘 다 보내는 과도기 1개월 후 통일 |
| B4 | GA4 맞춤 측정기준 등록 확인 | `guide_domain`, `entry_surface`, `result_type_id` 가 등록돼 있지 않으면 탐색에서 분해 불가 | 관리 → 맞춤 정의에서 확인, 미등록이면 등록(등록 이후 데이터부터 분해 가능 — 소급 안 됨) |

## 4. 검증 체크(구현 시)
- 계측 테스트: GA4 DebugView 로 8개 이벤트 1회씩 확인, `/lawyers` 와 결과 카드 양쪽에서.
- SEO 가드: `/lawyers` 신규 URL 1건 + 홈·결과 카드 핵심 HTML 변경은 approvals 등록 후 gate 통과.
- 성능: IntersectionObserver 1개 공용, 카드당 리스너 없음.
