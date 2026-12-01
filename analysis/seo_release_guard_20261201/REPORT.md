# SEO 체질개선 3단계 — 안전 배포·성과 감시 체계 보고 (2026-12-01)

목표: 2026-05 중순 대규모 SEO 작업 뒤의 유입 급락 같은 사태의 재발 위험을 줄인다. 신규 콘텐츠·SEO 구조 변경은 하지 않았고, URL·canonical·sitemap 은 그대로다.

## 1. 추가된 파일·게이트

| 파일 | 역할 |
|---|---|
| `scripts/seo_release_guard.py` | **SEO Release Guard.** `snapshot`(빌드 산출물 정적 / 프로덕션 HTTP) · `compare`(14개 규칙, 승인 반영) · `gate`(push 전) · `postdeploy`(배포 후) · `accept`(기준선 전진, 이력 기록) · `selftest`(가드 자체 회귀 14케이스) |
| `scripts/seo_guard_policy.json` | 한도(max_added 200 · max_meta_changes 20 · max_lastmod_changes 50 · max_key_core_changes 30 · sitemap 축소 1%)와 `approvals[]`(사유·규칙·URL 범위·기한) |
| `seo/baseline.json`, `seo/BASELINE_HISTORY.md`, `seo/reports/*.md` | 승인·배포된 빌드의 기준선, 전진 이력(날짜·커밋·URL 수·사유), 비교 보고서 |
| `scripts/seo_monitor.py` | GSC·GA4·색인·배포·Vercel 지표를 7/28일 동일 길이로 비교하는 성과 보고서(CSV 경로 + API 경로). `status`/`template`/`report` |
| `scripts/generate-procedure-data.mjs` (보강) | 공용 절차블록 해시 변경 시 사유(`PROCEDURE_CHANGE_NOTE`) 없으면 중단, 미래·역행 날짜 거부, KST 로컬 날짜 |
| `web/src/app/guide/[domain]/[slug]/page.tsx` (수정) | 관련글 추천의 `Math.random()` 제거 → 결정적 해시. 빌드 재현성 확보(아래 §3-2) |
| `docs/SEO_RELEASE_RUNBOOK.md` | 일상 배치 / 대규모 변경(계획서→승인→소규모 선검증→확대) / 급락 조사 순서 / 롤백 경로 / 운영 규칙 |
| `CLAUDE.md` push 체크리스트 6·7단계 | gate FAIL 0 → push → 배포 후 postdeploy → accept |

기존 게이트와의 관계: `verify_routes.py`(라우트·내부링크 무결성) → `check_legal_citations.py`(법률정보, next build 가 자동 실행) → **`seo_release_guard.py gate`**(산출물 비교) 순으로 쌓인다. 앞의 둘은 손대지 않았다.

## 2. 가드가 비교하는 것 (요청 항목 대응)

| 요청 | 구현 |
|---|---|
| 기존 URL 집합·신규·삭제 | sitemap 전/후 집합 비교 → URL_REMOVED(FAIL) · URL_ADDED(INFO, 200 초과 WARN) · SITEMAP_SHRUNK |
| 200/301/404/5xx | 정적: 산출 HTML 존재 여부(+next.config 301 목록) / HTTP: 키 385페이지 GET, `--all-status` 면 전체 URL HEAD(리다이렉트 비추적) → STATUS_REGRESSION |
| canonical·robots·noindex | CANONICAL_CHANGED · NOINDEX_ADDED · ROBOTS_CHANGED (HTML meta 기준; 응답 헤더 X-Robots-Tag 는 미구현 → §5) |
| sitemap URL·lastmod 변화 | LASTMOD_MASS · LASTMOD_BACKWARD · LASTMOD_FUTURE · **LASTMOD_WITHOUT_CONTENT**(날짜만 바뀜) · CONTENT_WITHOUT_LASTMOD(정보) |
| title·description·H1 | META_CHANGED (건수 한도 초과 시 FAIL) |
| 구조화 데이터 dateModified | JSONLD_DATE_MISMATCH(sitemap lastmod 와 불일치) + LASTMOD_FUTURE |
| 주요 내부링크 | 키 페이지의 교차 링크(허브·타 도메인·진단·chat) 목록 + 전체 내부링크 수 → KEY_LINKS_LOST |
| 주요 랜딩페이지 핵심 HTML | 핵심 50 + 우선 270 + 허브 32 + 홈/진단 = **키 385페이지**의 `<main>` 정규화 해시 → KEY_CORE_CHANGED(한도 초과 FAIL) |
| GA4·진단 기능 | GA4_MISSING(태그 ID 부재) · DIAGNOSIS_BROKEN(/diagnosis/{domain} 선택지 버튼 < 2) |
| 승인된 대규모 변경 | `approvals` 에 사유·규칙·URL 범위·기한 → 보고서에 '승인' 으로 남기고 통과, `accept` 로 기준선·이력 기록 |

## 3. 실제 회귀 테스트 결과

1. **가드 selftest 14/14**: 기준선을 변조한 가짜 '현재' 로 URL 삭제·404·canonical·noindex·날짜만 갱신·역행·미래·JSON-LD 불일치·lastmod 대량·메타 대량·GA4 누락·내부링크 소실·진단 버튼 없음·sitemap 축소가 전부 FAIL 로 잡힘.
2. **빌드 재현성(B-2)**: 같은 입력으로 2회 빌드 → **수정 전 5,257개 HTML 전부 불일치**. 원인 = 관련글 추천 점수의 `Math.random()*0.5` (2026-05 이후 모든 배포에서 전 스포크의 "함께 본 글" 3+2개 선택과 '더보기' 순서가 매번 달라짐 → 내부링크 그래프가 배포마다 흔들린 상태였다). 결정적 해시로 교체 후 재측정: 같은 입력 2회 빌드(8·9회차)의 `<main>` 핵심 HTML 해시가 **5,255페이지 전부 일치**(KEY_CORE_CHANGED 0, CONTENT_WITHOUT_LASTMOD 0). 남는 차이는 Next.js buildId·청크 파일명(스크립트 태그)뿐이며 가드는 이를 제외하고 비교한다.
3. **lastmod 감사(B-1)**: 595개 변경 URL = 빌드 HTML 에 새 문구가 실제 렌더된 페이지(wage 333/333·retirement 262/262) 와 정확히 일치, dismissal 0/468 제외, 그 외 URL 불변, JSON-LD dateModified 와 동일(§LASTMOD_PROCEDURE_BLOCK_20261201.md).
4. **생성기 보호(B-3·5)**: 데이터 해시가 바뀌었는데 사유가 없으면 exit 3 으로 중단(상태 파일 미변경), 미래·역행 날짜 예외, 로컬(KST) 날짜 사용. 변경 없는 재실행은 exit 0·상태 불변 확인.
5. **게이트 통과**: 기준선과 같은 빌드 → FAIL 0 / WARN 0. 성과 감시 스크립트는 2026-04-30 GSC export 로 시범 보고서 생성(구간 데이터 불완전 경고 동작 확인).

## 4. 현재 안전장치로 방지 가능한 오류
- 라우트: 깨진 내부링크·허브 없는 도메인·중복 라우트(하드 404) — verify_routes
- 법률정보: 구법 법정형·시행 예정 제도·Override 불일치 — next build 자동 게이트(롤백으로 구법이 되살아나는 것 포함)
- 산출물: URL 삭제·404/5xx·canonical·noindex·robots·title/description/H1 대량 변경·sitemap 축소·lastmod 대량/역행/미래/'날짜만'·JSON-LD 불일치·키 페이지 핵심 HTML 대량 변경·내부링크 급감·GA4 태그 누락·진단 선택지 소실
- 날짜: 공용 블록 데이터 변경에 사유 강제, 미래·역행 거부, 빌드 재현성

## 5. 아직 방지 불가능한 위험 (사람·절차로 보완)
- 검색엔진 알고리즘·시즌 변동, 네이버 디스커버 로테이션 등 외부 요인 → 자동 롤백 대상 아님, 런북 §3 조사
- 콘텐츠 품질(얇은 글·의도 중복·카니발) → 생성 규칙·주기 감사
- robots.txt·응답 헤더(X-Robots-Tag)·Vercel 방화벽/리전 설정 → postdeploy 에 헤더 검사 추가 예정, Vercel 은 토큰 없으면 수동
- '승인된' 변경 안의 내용 오류(승인은 범위만 열어준다)
- 성과 데이터 연결: Google 자격증명·Vercel 토큰이 이 PC 에 없어 API 자동 수집 불가. 현재는 CSV 내보내기 경로. 연결 방법은 §6

## 6. GSC·GA4 연결 상태와 제안
- 확인: GSC/GA4 용 MCP(Wizard) 도구 없음, `%APPDATA%\gcloud` ADC 없음, `GOOGLE_APPLICATION_CREDENTIALS` 없음, `VERCEL_TOKEN` 없음. 허가되지 않은 접근·우회는 하지 않았다.
- 제안 A(권장, 오너 1회 작업): Google Cloud SDK 설치 → `gcloud auth application-default login --scopes=https://www.googleapis.com/auth/webmasters.readonly,https://www.googleapis.com/auth/analytics.readonly` (본인 계정 OAuth, 읽기 전용, 토큰은 로컬 gcloud 폴더에만) → `pip install google-api-python-client` → `seo_monitor.py report --api`.
- 제안 B: 서비스계정을 GSC 속성·GA4 속성(529156980)에 뷰어로 추가, 키 JSON 은 저장소 밖에 두고 환경변수로만 경로 지정.
- 제안 C(지금 동작): 주 1회 GSC(날짜·페이지 7/28일×전/후·국가·색인·404)·GA4(채널×국가×날짜) CSV 를 `data/seo/{gsc,ga4}/<YYYYMMDD>/` 에 두고 `report` 실행. 열 이름은 `template` 명령이 안내.
- Vercel: 토큰이 있으면 배포 목록·에러·방화벽 차단을 같은 보고서에 합치도록 자리를 비워 두었다.

## 7. 유입 급락 시 조사·복구 절차 (요약, 상세 = docs/SEO_RELEASE_RUNBOOK.md)
1. 급락 시작일 ↔ 배포 커밋·기준선 이력 대조 → 2. 직전 정상 배포 스냅샷 vs 현재 프로덕션 `compare` → 3. 기술 결함(404·noindex·canonical·sitemap·GA4·진단)이면 즉시 복구: Vercel 직전 배포 Promote 또는 `git revert` → 빌드(법률 게이트 자동) → gate → push → postdeploy → accept → 4. 기술 결함이 없으면 GSC 색인·검색어·국가(SG)·네이버 쪽 조사, 자동 롤백 안 함 → 5. `analysis/incidents/<date>.md` 기록. lastmod 는 되돌리지 않는다.

## 8. 앞으로 대규모 SEO 변경의 운영 규칙
계획서(영향 URL 목록·되돌리기·판정 규칙) → approvals 등록(한도 숫자 올리지 않기) → 1도메인/50페이지 선검증 → 1~2주 관찰 → 확대 → gate/postdeploy/accept. 날짜는 실질 변경에만, URL·canonical·sitemap 구조는 바꾸지 않는다. 이 작업 뒤의 우선순위는 변호사 광고주 모집이며, SEO 구조 변경은 이 규칙 아래에서만 진행한다.

## 9. 검증·배포
| 항목 | 결과 |
|---|---|
| tsc / next build(법률 게이트 자동) | 0 errors / exit 0 (7·8·9회차 모두) |
| verify_routes | 에러 0 (변경 없음) |
| check_legal_citations | 886파일 findings 0 |
| seo_release_guard selftest | 14/14 |
| seo_release_guard gate (빌드 vs 기준선) | FAIL 0 · WARN 0 |
| 빌드 재현성 | 8회차 vs 9회차 핵심 HTML 5,255페이지 일치 |
| 커밋·배포 | 49ea6db push → Vercel 배포 약 3분 후 프로덕션 핵심 HTML 해시가 로컬 기준선과 일치 |
| postdeploy (프로덕션 HTTP, 키 385페이지 + sitemap 5,221) | FAIL 0 · WARN 0 — 첫 실행에서 /chat(동적·의도된 noindex) 비교 오탐 1건을 규칙에서 제외 후 재실행 |
| URL·canonical·sitemap | 5,221 URL 동일, 삭제 0, canonical 변경 0, lastmod 변경 0 |
| 기준선 | `seo/baseline.json` = 9회차 빌드(커밋 49ea6db 입력), 이력 `seo/BASELINE_HISTORY.md` |

프로덕션에서 바뀐 것은 관련글 추천 조합의 '고정' 뿐이다(이전에는 배포마다 무작위로 바뀌던 것). URL·canonical·sitemap·lastmod·메타·H1 은 변경 없음.
