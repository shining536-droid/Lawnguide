# 광고주 제안용 트래픽 실측 확보 절차 (최근 30일) — 2026-12-01

원칙: **실측하지 않은 수치는 제안서에 쓰지 않는다.** 아래 절차로 받은 export 값만 쓰고, 값이 없으면 제안서 해당 칸은 "[실측 후 기입]" 으로 둔다.

## 1. 필요한 4개 수치와 정의
| 수치 | 정의 (GA4 기준) | 왜 이 정의인가 |
|---|---|---|
| 국내 유효 방문자 | 활성 사용자(activeUsers), 국가 = 대한민국, 세션 기본 채널 그룹 ≠ Unassigned, **싱가포르·기타 의심 국가 제외** | 봇·해외 스캐너 분리. GA4 '사용자' 와 '세션' 을 섞지 않는다 |
| 홈페이지 방문 | 페이지 경로 `/` 의 조회수(screenPageViews)와 활성 사용자 | 광고 지면 1(홈) 의 노출 기회 |
| 진단 시작 | 이벤트 `chat_start` + `situation_start` (현재 코드에 둘 다 존재; /chat 와 /diagnosis 진입) 의 이벤트 수와 사용자 수 | 광고 지면 3(진단 결과) 의 상한 |
| 진단 완료 | 이벤트 `chat_complete` + `situation_complete` 의 이벤트 수와 사용자 수 — **결과 카드 노출 = 광고 노출 기회의 정의** | 진단 결과 지면 재고 = 완료 수 × 슬롯 |

보조: `cta_click`, `expert_modal_view`(결과 카드 "전문가 상담 안내 보기" 클릭 — 변호사 수요의 가장 직접적인 신호), `expert_waitlist_click`.

## 2. 경로 A — GA4 Data API (자동, 오너 1회 설정 필요)
현재 이 PC 에는 Google 자격증명이 없어 **실행 불가** 상태다(2026-11-12·11-21·11-30·12-01 네 번 확인). 설정은 오너만 할 수 있다.
1. Google Cloud SDK 설치 → `gcloud auth application-default login --scopes=https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/webmasters.readonly` (본인 Google 계정, 읽기 전용. 토큰은 `%APPDATA%\gcloud` 에만 저장되며 저장소·채팅에 넣지 않는다)
2. GA4 속성 `properties/529156980` 에 그 계정이 뷰어 이상인지 확인
3. `pip install google-analytics-data google-api-python-client`
4. 실행: `python analysis/ad_demand_survey_20261121/ga4_ad_demand_fetch.py --start 2026-11-01 --end 2026-11-30` (기존 스크립트, 위 4개 수치 + 분야별 분해) 와 `python -I -X utf8 scripts/seo_monitor.py report --api`

## 3. 경로 B — 수동 CSV export (지금 바로 가능)
GA4 → 탐색(Explore) → 자유 형식. 기간 = 완결된 최근 30일(오늘 제외). 각 표를 CSV 로 내보내 `data/ads/ga4/<YYYYMMDD>/` 에 저장한다.

| 파일명 | 행(측정기준) | 열(측정항목) | 필터 |
|---|---|---|---|
| `users_country_channel.csv` | 국가, 세션 기본 채널 그룹 | 활성 사용자, 세션 | 없음 (국내/SG 분리는 스크립트가 함) |
| `home_pageviews.csv` | 페이지 경로 및 화면 클래스 | 조회수, 활성 사용자 | 페이지 경로 = `/` (정확히 일치) |
| `events_funnel.csv` | 이벤트 이름, 국가 | 이벤트 수, 총 사용자 | 이벤트 이름 ∈ chat_start, situation_start, chat_complete, situation_complete, cta_click, expert_modal_view, expert_waitlist_click |
| `events_by_domain.csv` (선택) | 이벤트 이름, 이벤트 매개변수 `domain` 또는 `guide_domain` (맞춤 측정기준 등록돼 있을 때만) | 이벤트 수 | 완료 이벤트만 |
| `landing_pages.csv` (선택) | 랜딩 페이지 + 쿼리 문자열, 세션 기본 채널 그룹 | 세션, 활성 사용자 | 없음 |

GSC(검색 노출 보조): Search Console → 실적 → 같은 30일 → 날짜·페이지·국가 CSV → `data/seo/gsc/<YYYYMMDD>/` (seo_monitor.py 와 공유).

집계: `python -I -X utf8 scripts/ads_stats_from_csv.py data/ads/ga4/<YYYYMMDD>` → `analysis/lawyer_ads_prep_20261201/traffic_<date>.md` 에 4개 수치 + 분야 분해 + "표본·정의 주석" 이 자동으로 들어간다. 이 표를 **그대로** 제안서 §2 에 붙인다(가공·반올림 과장 금지).

## 4. 금지
- GA4 '세션' 을 '방문자' 로 쓰거나, 페이지별 사용자를 합산해 '총 방문자' 로 쓰는 것
- 30일 미만 기간을 30일로 환산(×배수)하는 것
- SG·해외 트래픽을 포함한 전체 수치를 '국내' 로 쓰는 것
- GSC 노출(impressions)을 '방문' 으로 쓰는 것
