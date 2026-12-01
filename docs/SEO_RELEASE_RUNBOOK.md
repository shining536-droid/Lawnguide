# SEO 안전 배포·롤백 운영 절차 (SEO Release Runbook) — 2026-12-01

목적: 2026-05 중순 대규모 작업 뒤 겪은 유입 급락(메인 노출 80%→8%) 같은 사태를 **배포 전에** 걸러내고, 생겼을 때 **정확히 비교해 복구**한다. 신규 콘텐츠 생성과는 별개의 안전장치다.

## 0. 도구 한눈에
| 단계 | 도구 | 잡는 것 |
|---|---|---|
| 라우트 | `python scripts/verify_routes.py` | 깨진 내부링크·허브 없는 도메인·중복 라우트(하드 404) |
| 법률정보 | `python -I -X utf8 scripts/check_legal_citations.py` (next build 가 자동 실행) | 구법 법정형·시행 예정 제도·Override 불일치. **롤백으로 구법이 되살아나는 것도 여기서 막힌다** |
| 산출물 비교 | `python scripts/seo_release_guard.py gate` | URL 삭제·404·canonical·noindex·title/description/H1 대량 변경·lastmod 대량/역행/미래/날짜만 갱신·JSON-LD 불일치·키 페이지 핵심 HTML·내부링크·GA4·진단 버튼 |
| 배포 후 | `python scripts/seo_release_guard.py postdeploy` | 프로덕션 HTTP 로 같은 항목 재확인 (키 385 페이지 + sitemap; `--all-status` 면 전체 URL HEAD) |
| 성과 | `python -I -X utf8 scripts/seo_monitor.py report` | GSC·GA4 7/28일 동일 길이 비교, 표본 보호, SG 분리, 404·색인, 배포 커밋·변경 URL 수 |

기준선: `seo/baseline.json` (마지막으로 승인·배포된 빌드의 스냅샷), 이력 `seo/BASELINE_HISTORY.md`, 정책 `scripts/seo_guard_policy.json`.

## 1. 일상 배치(스포크 40개) 배포 — 바뀌는 것이 없는 기본 흐름
1. 생성 → `verify_routes.py` → `cd web && npx next build`(법률 게이트 자동) → `python scripts/seo_release_guard.py gate`
2. gate 가 PASS(FAIL 0) 면 push. 보고서 `seo/reports/gate_*.md` 에 "추가 N URL" 만 INFO 로 남는 것이 정상.
3. Vercel 배포 완료 후 `postdeploy` 1회. PASS 면 `accept --current seo/snapshots/gate_latest.json --reason "배치 bNNN 40개"` 로 기준선 전진. (기준선을 전진시키지 않으면 다음 날 '추가 URL' 이 누적돼 max_added 를 넘는다.)

## 2. SEO 구조 변경(대규모) — 사전 계획 → 소규모 검증 → 확대
1. **변경 계획서** `analysis/<작업명>/PLAN.md`: 무엇을·왜·예상 영향 URL 목록(도메인/슬러그, 개수)·되돌리는 방법·측정 지표. 영향 URL 목록은 스크립트로 뽑아 첨부한다(예: `git diff --name-only` → 슬러그).
2. **정책 승인 등록**: `scripts/seo_guard_policy.json` 의 `approvals` 에 `{id, reason, rules:[...], url_prefix:[...], until}` 를 추가한다. 숫자 한도(max_*)는 올리지 않는다. 승인은 해당 규칙·범위·기한에만 적용되며 보고서에 '승인' 으로 남는다.
3. **소규모 선검증**: 위험도가 큰 변경(제목·메타 대량 수정, 템플릿 구조, 내부링크 블록, 리다이렉트)은 먼저 1개 도메인 또는 50페이지 이하로 적용 → gate → 배포 → `postdeploy` → GSC 색인 재크롤 확인(1~2주) → 이상 없으면 확대. 2026-05 사고는 '한 번에 전부' 가 원인이었다.
4. 전체 적용 후 gate PASS → push → postdeploy → accept(사유에 PLAN.md 경로).
5. 배포 후 7일·28일 `seo_monitor.py report` 로 추적. 판정 규칙은 PLAN.md 에 **사전에** 적어둔다(사후 해석 금지).

## 3. 이상 발생 시 조사 순서 (유입 급락)
1. **언제부터**: GSC 날짜 탭(종료일 -3일 미확정 유의)·GA4 일별. 급락 시작일과 `git log --since` 의 배포 커밋·`seo/BASELINE_HISTORY.md` 를 겹쳐 본다.
2. **무엇이 바뀌었나**: 급락 직전 정상 배포의 스냅샷(기준선 이력에서 찾기)과 현재 프로덕션 스냅샷을 비교 — `seo_release_guard.py snapshot --mode http --all-status --out seo/snapshots/incident_<date>.json` → `compare --baseline seo/snapshots/<정상배포>.json --current seo/snapshots/incident_<date>.json`.
3. **기술 결함인가**: 404·5xx·noindex·canonical 변경·sitemap 축소·JSON-LD 날짜 역행·GA4 누락·진단 버튼 0 — 하나라도 있으면 §4 복구.
4. **검색 쪽 변화인가**: 위 항목이 전부 깨끗하면 GSC 색인 보고서(제외 사유 변화)·검색어 탭·국가 탭(SG 의심 트래픽)·네이버 서치어드바이저를 본다. 알고리즘·시즌 요인은 **자동 롤백 대상이 아니다**(§4-6).
5. 기록: `analysis/incidents/<date>.md` 에 타임라인·비교 보고서 경로·판정·조치.

## 4. 복구(롤백) 경로
1. **코드/콘텐츠 롤백**: `git revert <커밋>`(이력 보존, force push 금지) → `verify_routes` → `npx next build`(법률 게이트 자동 — **구법 문장이 되살아나면 여기서 실패하므로, 되돌릴 때도 레지스트리 override·회귀 테스트가 그대로 보호한다**) → `gate` → push.
2. **Vercel 즉시 복구**: Vercel 대시보드 → Deployments → 직전 정상 배포 → "Promote to Production"(또는 Instant Rollback). 코드 수정보다 빠르다. 이후 반드시 git 도 같은 상태로 맞춘다.
3. **데이터 롤백 주의**: `kb/` 원본은 건드린 적이 없으므로 롤백 대상이 아니다. 레지스트리(`scripts/legal_volatile_registry.json`) 를 되돌리면 `*_current.json`·`procedure-data-generated.ts` 재생성이 필요하고 게이트가 불일치를 알려준다.
4. **lastmod 롤백 금지**: 이미 배포된 lastmod 를 과거로 되돌리지 않는다(가드 LASTMOD_BACKWARD 가 막는다). 잘못 올린 날짜가 있으면 다음 실질 수정 때까지 두고 기록에 남긴다.
5. 복구 후 `postdeploy` → accept(사유 "incident <date> 복구").
6. **자동 롤백 조건**: 기술 결함(404·5xx·noindex·canonical·sitemap·GA4·진단 깨짐)에 한한다. 순위·클릭 하락만으로는 롤백하지 않고 §3-4 로 조사한다.

## 5. 가드가 막아주는 것 / 못 막는 것
막는 것: URL 삭제·하드 404·5xx·canonical 변경·noindex 삽입·robots 변경·title/description/H1 대량 변경·sitemap 축소·lastmod 대량/역행/미래/'날짜만' 갱신·JSON-LD 날짜 불일치·키 페이지 핵심 HTML 대량 변경·내부링크 급감·GA4 태그 누락·진단 선택지 소실·구법 법정형 재발·깨진 내부링크.
못 막는 것(사람·절차로 보완): 검색엔진 알고리즘·시즌 변동, 외부 유입(네이버 디스커버 로테이션 등), 콘텐츠 품질 자체(얇은 글·중복 의도), 네이버 블로그 CTA 비중 같은 외부 채널 신호, 서버 측 장애(Vercel 리전·방화벽 설정 변경), robots.txt/서버 헤더(가드는 HTML meta 만 봄 — postdeploy 가 응답 헤더 X-Robots-Tag 를 확인하도록 확장 예정), 승인된 변경 안의 '내용이 틀린' 수정.

## 6. 대규모 SEO 변경의 운영 규칙(요약)
- 계획서 없는 대량 변경 금지. 영향 URL 목록·되돌리기·판정 규칙을 먼저 쓴다.
- 한 번에 전부 바꾸지 않는다: 1도메인/50페이지 → 1~2주 → 확대.
- 가드 숫자 한도를 올리지 않는다. 승인은 범위·기한·사유와 함께 approvals 에.
- 기준선은 배포·확인 후에만 전진(accept). 기준선 이력이 곧 "언제 무엇이 바뀌었나" 의 장부다.
- 날짜(lastmod·dateModified)는 실질 변경에만, 되돌리지 않는다. `reviewedAt` 은 문서 전체 검증 때만.
- URL·canonical·sitemap 구조는 바꾸지 않는다(바꿔야 하면 301 + 계획서 + 소규모 선검증).
- 측정은 7일/28일 동일 길이 비교, 표본 부족 지표에 비율 경고 금지, SG 트래픽 분리.
