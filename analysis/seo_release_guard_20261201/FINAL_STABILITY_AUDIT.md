# SEO 최종 안정성 점검 (소규모 감사, 변경 없음) — 2026-12-01

대상: 프로덕션과 동일한 빌드 산출물(커밋 49ea6db 입력, 9회차 빌드) HTML 5,188 스포크. 도구: `scratchpad/audit/links.py`(렌더된 `<main>` 링크 집계), `verify_routes.py`, SEO Release Guard 기준선 비교. 결과 데이터: `internal_links_audit.json`.

## 1. Math.random 제거 이후 내부링크 구조
| 링크 층 | 정의 | 페이지당 평균 inbound | 중앙값 | 최대 | inbound 0 |
|---|---|---|---|---|---|
| 편집 링크(본문·관련 글 `internalLinks`) | 추천 섹션을 제외한 `<main>` 안 `/guide/{d}/{s}` 링크 | 4.21 | 2 | 140 | **1,512** (verify_routes W3 1,552 와 같은 범주 — 차이는 허브·리다이렉트 처리) |
| 추천 섹션 "함께 본 글" 상단 5개(같은 도메인 3 + 교차 2) | 결정적 해시로 고정된 선택 | 5.0 | 4 | 145 | 155 |
| 렌더 전체(더보기 형제 목록 포함) | 페이지에 실제 존재하는 모든 내부링크 | 353 | 334 | 649 | **0** |

- 추천 링크 총 25,940개(5,188 × 5). 모양 검사(같은 도메인 3 + 교차 ≤2) 위반 0.
- 추천 링크가 **존재하지 않는 슬러그로 가는 경우 0, 301 을 경유하는 경우 0**.
- 본문 편집 링크 중 301 경유 71건(verify_routes W4 70건과 동일 집합 — 예: `rehabilitation-vs-bankruptcy-choice`, `child-support-direct-payment-order-procedure`). 사용자에게는 끊기지 않지만 canonical 로 바꾸면 좋은 '개선 항목'. 이번 범위(구조 변경 보류)에서는 손대지 않았다.

## 2. 고아 스포크와 inbound 분포
- 크롤 관점(렌더 전체): 고아 0 — 모든 스포크가 같은 도메인 형제 목록(더보기)에 의해 최소 수백 개 페이지에서 링크된다.
- 편집 관점(본문 링크만): 고아 1,512. 1차 체질개선에서 100개를 연결(1,656→1,552)한 뒤 변동 없음. 2차 100개 연결은 보류 사항(사용자 지시: 대규모 변경 보류).
- 추천 상단 5개의 분포 쏠림: inbound 11+ 인 페이지 194개, 최대 145(`jeonse-rent-increase-dispute`, `jeonse-implicit-renewal-broker-fee-burden`), 137(`stalking-ex-partner-repeated-contact`). 원인은 점수식(같은 type +1, 같은 perspective +1, 절차 데이터 +0.5)이 소스 페이지와 무관하게 특정 후보에 유리해 교차 도메인 2개가 같은 소수 페이지로 모이는 구조. 무작위 시절에도 같은 쏠림이 있었고 매 배포마다 대상이 바뀌었을 뿐이다. **깨짐은 아니며**, 균등화(해시 기반 분산 가중)는 구조 변경이라 보류하고 기록만 남긴다.

## 3. 추천의 주제 관련성·301 경유
- 교차 도메인 추천은 `cluster.ts` 의 클러스터 안에서만 나온다. 상위 쌍: divorce→inheritance 736, fraud→defamation 653, fraud→assault 635, traffic-accident→dui 538, dismissal→wage 474, sex-crime→stalking 472, jeonse-fraud→jeonse 441 — 주제 인접성 타당.
- 관련성이 약한 쌍(소량): traffic-accident→drug-crime 54, dui→drug-crime 46(클러스터 'traffic' 에 마약 포함), sex-crime→prostitution 69·→school-violence 51, bankruptcy→small-claims 21, jeonse→neighbor-dispute 18. 합계 약 260건(교차 추천 약 9,000건 중 3% 미만). 클러스터 정의 조정으로 줄일 수 있으나 구조 변경이라 보류.
- 301 경유 추천 0, 존재하지 않는 대상 0, 자기 자신 링크 0.

## 4. 배포 불변 시 링크 구성 유지
- 같은 입력으로 8회차·9회차 빌드 → 핵심 HTML 해시 5,255페이지 전부 일치(추천 링크 포함). 프로덕션 배포본의 키 385페이지 해시도 로컬 기준선과 일치(postdeploy PASS).
- 추천은 (현재 slug, 후보 slug) 해시로 결정되므로 **같은 스포크 집합이면 어떤 날 배포해도 동일**하다. 새 스포크가 추가되면 그 도메인·클러스터의 후보 풀이 바뀌어 일부 페이지의 추천이 바뀔 수 있다 — 이는 콘텐츠 추가에 따른 정상 변화이며, 가드의 `CONTENT_WITHOUT_LASTMOD`(WARN)·`KEY_CORE_CHANGED`(한도 30) 로 규모가 보인다.

## 5. 판정
문제 없음 → **추가 SEO 구조 변경 없음.** 기록된 개선 후보(보류): 본문 301 경유 링크 71건 canonical 화, 추천 분포 균등화, 약한 클러스터 쌍 조정, 편집 고아 2차 100개 연결. 모두 런북 §2 절차(계획서→승인→소규모 선검증) 로만 진행한다.
