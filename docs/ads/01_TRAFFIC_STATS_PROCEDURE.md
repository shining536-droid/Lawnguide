# GA4 실측 CSV 추출 안내서 — 광고주 제안용 최근 30일 통계 (v2, 2026-12-01)

> v1(2026-12-01 오전) 에서 바뀐 점: ① 국내 Unassigned 를 일괄 봇으로 제외하지 않는다 ② 국가·유입채널·참여율·이벤트를 나눠 **자동화 의심 트래픽을 별도 표**로 분석한다 ③ 사용자·세션·페이지뷰·이벤트 건수를 열 단위로 분리한다 ④ `chat_start` 와 `situation_start` 는 **각각** 집계하고, 고유 시작자·완료자는 GA4 가 중복 제거한 값만 쓴다 ⑤ 실측 없는 수치는 제안서에 쓰지 않는다(변동 없음).

## 0. 원칙
- **실측하지 않은 수치는 제안서에 쓰지 않는다.** 값이 없으면 "[실측 후 기입]" 으로 둔다.
- GA4 의 네 가지 단위를 섞지 않는다: **사용자(activeUsers/totalUsers) ≠ 세션(sessions) ≠ 페이지뷰(screenPageViews) ≠ 이벤트 건수(eventCount)**. 표의 모든 칸에 단위를 적는다.
- 행(국가·채널·페이지)별 사용자 수는 **합산하지 않는다**(같은 사람이 여러 행에 들어간다). 합계가 필요하면 그 조건으로 필터를 건 보고서를 따로 뽑아 GA4 가 중복 제거한 값을 읽는다.
- 기간은 완결된 최근 30일(오늘 제외). 환산(×배수)·반올림 과장 금지.

## 1. 제안서에 들어가는 수치와 정의
| # | 수치 | GA4 정의 | 단위 |
|---|---|---|---|
| 1 | 국내 사용자(전체) | 활성 사용자, 국가 = 대한민국. **채널 필터 없음** | 사용자 |
| 2 | 국내 사용자(자동화 의심 세그먼트 제외) | 1 에서 §3 의 규칙에 걸린 (국가×채널) 세그먼트의 사용자만 뺀 값. 어떤 세그먼트를 뺐는지 표로 같이 적는다 | 사용자 |
| 3 | 홈페이지(`/`) | 조회수 / 세션(랜딩 `/`) / 사용자 — 세 값을 따로 | 페이지뷰·세션·사용자 |
| 4a | /chat 진입 (`chat_start`) | 이벤트 수 / 총 사용자. **/chat 페이지 진입 시 발사**(답변 전) — `ChatStartTracker.tsx` | 이벤트·사용자 |
| 4b | /diagnosis 시작 (`situation_start`) | 이벤트 수 / 총 사용자. **첫 질문에 답한 시점** 발사 — `DiagnosisFlow.tsx` | 이벤트·사용자 |
| 5 | 고유 진단 시작자 | 이벤트 이름 ∈ {chat_start, situation_start} 필터를 건 보고서의 **총 사용자**(GA4 가 두 이벤트 사이 중복 제거) | 사용자 |
| 6a | /chat 완료 (`chat_complete`) | 결과 카드 마운트 시 1회 — `ChatResultCard.tsx` | 이벤트·사용자 |
| 6b | /diagnosis 완료 (`situation_complete`) | 결과 상태 도달 시 1회 — `DiagnosisFlow.tsx` | 이벤트·사용자 |
| 7 | 고유 진단 완료자 | 이벤트 이름 ∈ {chat_complete, situation_complete} 필터 보고서의 총 사용자 | 사용자 |
| 8 | 분야별 완료 | 6a+6b 를 `guide_domain` 으로 분해(맞춤 측정기준 등록 시). `chat_start` 만 매개변수명이 `page_domain` 이라 시작 분해는 둘을 따로 본다 | 이벤트 |
| 9 | 변호사 수요 신호 | `expert_modal_view`, `expert_waitlist_click`, `cta_click` 이벤트 수·사용자 | 이벤트·사용자 |

주의: 4a 와 4b 는 **발사 조건이 다르다**(페이지 진입 vs 첫 답변). 더하지 말고 나란히 둔다. "진단 시작" 한 숫자가 필요하면 5(고유 시작자) 를 쓰고 정의를 각주로 단다.

## 2. 경로 A — GA4 Data API (자동, 오너 1회 설정)
이 PC 에는 Google 자격증명이 없어 실행 불가(2026-11-12·21·30·12-01 확인). 설정은 오너만 가능.
1. `gcloud auth application-default login --scopes=https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/webmasters.readonly` (읽기 전용, 토큰은 로컬에만)
2. 속성 `properties/529156980` 뷰어 권한 확인, `pip install google-analytics-data`
3. `python analysis/ad_demand_survey_20261121/ga4_ad_demand_fetch.py --start YYYY-MM-DD --end YYYY-MM-DD` — 이 스크립트는 이미 사용자/세션/PV/이벤트를 분리하고 분야별 사용자 중복제거를 GA4 필터로 처리한다. §3 의 의심 세그먼트 표만 CSV 경로와 같은 규칙으로 추가한다(구현 시).

## 3. 경로 B — GA4 탐색(Explore) CSV export (지금 가능)
GA4 → 탐색 → 자유 형식. 기간 = 완결된 최근 30일. 표마다 CSV 로 내보내 `data/ads/ga4/<YYYYMMDD>/` 에 아래 파일명으로 저장. 열 이름은 GA4 한국어/영어 UI 그대로 두면 된다(스크립트가 둘 다 인식).

| 파일명 | 행(측정기준) | 열(측정항목) | 필터 | 용도 |
|---|---|---|---|---|
| `users_country_channel.csv` | 국가, 세션 기본 채널 그룹 | 활성 사용자, 세션, 참여 세션수, 참여율, 세션당 이벤트, 세션당 평균 참여 시간, 이벤트 수 | 없음 | #1·#2, 자동화 의심 분석 |
| `home_page.csv` | 국가 | 조회수, 세션, 활성 사용자 | 페이지 경로 및 화면 클래스 = `/` (정확히 일치) | #3 |
| `events_by_name_country.csv` | 이벤트 이름, 국가 | 이벤트 수, 총 사용자 | 이벤트 이름 ∈ chat_start, situation_start, chat_complete, situation_complete, cta_click, expert_modal_view, expert_waitlist_click | #4·#6·#9 |
| `unique_start_users.csv` | 국가 | 총 사용자 | 이벤트 이름 정규식 `^(chat_start\|situation_start)$` | #5 (중복 제거) |
| `unique_complete_users.csv` | 국가 | 총 사용자 | 이벤트 이름 정규식 `^(chat_complete\|situation_complete)$` | #7 (중복 제거) |
| `events_by_domain.csv` (선택) | 이벤트 이름, `guide_domain` (맞춤 측정기준으로 등록돼 있을 때만) | 이벤트 수, 총 사용자 | 완료·시작 이벤트 | #8 |
| `landing_pages.csv` (선택) | 랜딩 페이지 + 쿼리 문자열, 세션 기본 채널 그룹 | 세션, 활성 사용자, 참여율 | 없음 | 유입 경로 설명 |

GSC(검색 노출 보조): Search Console → 실적 → 같은 30일 → 날짜·페이지·국가 CSV → `data/seo/gsc/<YYYYMMDD>/`.

### 자동화 의심 트래픽 판정 규칙 (users_country_channel.csv 기준, 세그먼트 = 국가 × 채널)
세그먼트를 "의심" 으로 표시하는 조건(**셋 다** 만족):
1. 참여율 < 10 %
2. 세션당 이벤트 ≤ 2 (page_view + session_start 만 있는 수준)
3. 세션당 평균 참여 시간 < 3초

- 조건에 걸린 세그먼트의 사용자·세션을 **별도 표**로 보고하고, #2 에서만 뺀다. #1 은 그대로 둔다.
- `Unassigned` 채널은 리퍼러 누락(앱 내 브라우저·북마크·프라이버시 브라우저 등)도 포함하므로 **채널 이름만으로 제외하지 않는다**. 위 3조건에 걸릴 때만 뺀다.
- 싱가포르 등 해외는 "국내" 수치에 애초에 들어가지 않으며, 해외 표에 따로 보인다(국내 수치의 보정이 아님).
- 판정이 애매한 세그먼트(조건 2개만 충족)는 "검토" 로 표시하고 빼지 않는다. 제안서에는 #1·#2 와 뺀 세그먼트 목록을 함께 싣는다.

## 4. 집계와 산출
```
python -I -X utf8 scripts/ads_stats_from_csv.py data/ads/ga4/<YYYYMMDD>
```
→ `analysis/lawyer_ads_prep_20261201/traffic_<YYYYMMDD>.md` 에 §1 의 9개 수치 + 의심 세그먼트 표 + 분야 분해 + 정의 주석이 들어간다. 이 표를 **그대로** 제안서 §2 에 붙인다. 없는 파일의 칸은 "[실측 후 기입]".

## 5. 금지
- 세션·페이지뷰·이벤트 건수를 '방문자' 로 쓰기, 행별 사용자 합산으로 '총 방문자' 만들기
- `chat_start + situation_start` 를 더해 '진단 시작자' 라 부르기(이벤트 건수 합이지 사람 수가 아니고, 발사 조건도 다름)
- Unassigned 를 설명 없이 통째로 빼기 / 반대로 의심 세그먼트를 섞은 값을 '유효' 라 부르기
- 30일 미만 기간의 환산, GSC 노출을 '방문' 으로 쓰기, 해외 포함 전체를 '국내' 로 쓰기
