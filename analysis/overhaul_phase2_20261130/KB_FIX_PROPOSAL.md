# KB 구 수치 사용처·영향 범위와 수정안 (2026-11-30, 원본 미변경 — 승인 후 적용)

> **2026-12-01 적용 완료 (사용자 승인: A 즉시, B 옵션 B).** 결과는 `KB_OVERRIDE_REPORT.md`(요약)·`KB_OVERRIDE_DIFF.md`(항목별 전/후) 참조.
> 구현: `scripts/legal_volatile_registry.json` 을 entries(검증 조문)+overrides(KB 패치)로 통합(schema 2), `scripts/legal_overrides.py`(build/check/diff/show), `scripts/generate-procedure-data.mjs` 가 빌드 시 procedure override 적용, `kb/{wage,retirement,dismissal,defamation}/legal_facts_current.json·amounts_current.json` 생성. 원본 `kb/*.json` 은 1바이트도 바꾸지 않았다.
> 정정: 아래 표의 F078(임금채권보장법 28조)·F225(고용보험법 시행규칙 109조)는 재검토 결과 **구법이 아니라 다른 법의 정상 인용**이었다(F078 은 confirm 처리, F225 는 대상 아님). 대신 누락됐던 F036(43조 위반 벌칙)·wage 이자_비율 문맥·dismissal 금품청산 amounts·retirement 퇴직연금 부담금(구 44조2호→43조2호)을 추가로 잡았다.

원칙: `kb/` 원본은 이번에 손대지 않았다. 아래는 **무엇이 낡았고, 어디에 쓰이고, 어떻게 고칠지**의 제안이다. 승인 시 §4 순서대로 적용한다.

## 1. 낡은 수치가 남아 있는 KB 파일 (법제처 원문 대조 2026-11-30)

| 파일 | 낡은 내용 | 현행 | 위치(id/행) | 추출 시점 |
|---|---|---|---|---|
| `kb/wage/legal_facts.json` | 금품청산·임금지급·휴업수당·도급 연대책임 위반 "3년 이하의 징역 또는 3천만원 이하의 벌금(근로기준법 제109조…)" | 제107조① 5년/5천만 (2026-10-08 시행) | F037·F042·F059·F078 | 2026-03-08 (easylaw 생활법령 추출) |
| `kb/wage/amounts.json` | 같은 문장 7곳 | 동일 | amounts[] 내 statement/context | 2026-03-08 |
| `kb/wage/normalized_units.json` | 같은 문장 6곳 | 동일 | 원문 단위(정규화 전 텍스트) | 2026-03-08 |
| `kb/retirement/legal_facts.json` / `amounts.json` | 퇴직금 미지급 3년/3천만(퇴직급여법 제44조) | 제43조 5년/5천만 (2026-09-18 시행) | F079 / amounts 6곳 | 2026-03-08 |
| `kb/dismissal/legal_facts.json` | 근로기준법 제109조제1항·제2항 인용 | 체불 벌칙은 107조①②, 109조는 65·72·76조의3⑥만 | F225 (3969~4010행 부근) | 2026-03-08 |
| `kb/{wage,retirement,dismissal}/molab_procedure.json` | 51행 step description "3년 이하 징역 또는 3,000만원 이하 벌금", 249행 "임금체불 일반: 3년 이하 징역 또는 3,000만원 이하 벌금 (근기법 제109조)" | 근기법 107조① 5년/5천만 (퇴직금은 퇴직급여법 43조) | 3파일 × 2곳 | 수작업 작성(2026-04) |
| `kb/defamation/amounts.json` / `normalized_units.json` | 정통망법 70조② "7년 이하의 징역, 10년 이하의 자격정지 또는 5천만원" | 7천만 (2026-07-07 시행) | amounts 2곳 / units 2곳 | 2026-03-08 |
| `kb/retirement/expc_augment.json` | 법제처 해석례 원문 안 "제44조 … 3년 이하의 징역 또는 2천만원" | (해석례 원문이므로 수정 대상 아님 — 인용 시 "당시 법" 표기 필요) | 33행 | 2026-04-24 |
| `kb/*/cases.json` 판결요지 | 판결 당시 구법 수치(사기 10년/2천만 등) | (판례 원문 — 수정 대상 아님) | 다수 | — |

사기죄(형법 347조 20년/5천만, 2025-12-23)는 KB 에 근거 데이터가 없다. 생성 에이전트가 기억으로 쓴 것(§3).

## 2. 사용처와 영향 범위

| KB 파일 | 소비처 | 사이트 노출 | 영향 |
|---|---|---|---|
| `molab_procedure.json` (wage·retirement·dismissal) | `scripts/generate-procedure-data.mjs` → `web/src/data/procedure-data-generated.ts` → `SpokeProcedureBlock`(모든 wage·retirement·dismissal 스포크 하단 "이렇게 진행됩니다") + `/chat` 결과 카드 | **현재 노출 중** — 세 도메인 스포크 전부(약 1,200페이지 추정 — 도메인별 스포크 수 기준, 실측 아님)와 /chat 결과 | **높음**. KB 1줄 고치고 재생성하면 전부 반영 |
| `legal_facts.json` / `amounts.json` / `normalized_units.json` | 웹 코드 소비 없음(런타임 import 0). CLAUDE.md "이지법 데이터 연동 규칙" 에 따라 **스포크·블로그 생성 시 에이전트가 읽는 참고자료** | 간접 — 생성된 문장에 복제됨(이번 2차에서 정정한 노동 문장 120여 줄의 1차 출처) | 중간. 고치지 않으면 다음 배치에서 재생산 |
| `expc_augment.json`, `cases.json` | 판례·해석례 인용 | 인용문 안의 구법 수치는 원문 그대로여야 함 | 수정 금지. 인용 규칙만 보강 |

## 3. 생성 파이프라인에서 오류가 만들어진 지점

1. **KB 추출 시점 고정** — `scripts/07-extract-facts.ts`·`08-extract-amounts.ts` 가 2026-03-08 생활법령 본문에서 추출(`extractedAt`). 이후 2026-07-07(정통망법)·2026-09-18(퇴직급여법)·2026-10-08(근기법) 개정이 반영되지 않았다. KB 에 `기준일/시행일` 필드가 없어 낡았는지 알 수 없다.
2. **배치 SPEC 의 "현행 기준" 지시만 있고 검증 단계 없음** — `_b1xx/SPEC.md` 는 "법정형은 반드시 현행(2026년) 기준" 이라고만 쓰고 출처·확인 방법을 주지 않는다. 에이전트는 KB 또는 기억으로 쓴다. 사기죄 intro 문장("형법 제347조는 … 10년 이하의 징역 또는 2천만원…")이 batch82~136 에서 100회 이상 동일하게 재생산된 것이 그 증거(`_b1xx/out/out_NN.json` 에 그대로 들어 있음).
3. **사후검증(`_b1xx_postcheck.py`)이 링크·판례·슬러그만 본다** — 법정형·기한·금액 검사 없음.
4. **sitemap/dateModified 와 무관하게 '검토일' 개념이 없었다** — 1차에서 `sources`/`reviewedAt` 를 도입했으나 신규 배치에는 적용 규칙이 없다.

## 4. 수정안 (승인 후 적용 순서)

**4-1. `molab_procedure.json` 3파일 (즉시 효과 큼, 변경 2줄×3)**
- 51행 description: `… 3년 이하 징역 또는 3,000만원 이하 벌금.` → `… 임금·수당 체불은 근로기준법 제107조 제1항에 따라 5년 이하 징역 또는 5,000만원 이하 벌금(2026. 10. 8. 시행; 그 전 행위는 구 제109조 3년/3,000만원), 퇴직금은 근로자퇴직급여 보장법 제43조.`
- 249행: `임금체불 일반: 3년 이하 징역 또는 3,000만원 이하 벌금 (근기법 제109조)` → `임금·수당 체불: 5년 이하 징역 또는 5,000만원 이하 벌금 (근로기준법 제107조①, 2026-10-08 시행; 반의사불벌 107조②) / 퇴직금 미지급: 5년/5,000만원 (퇴직급여법 제43조, 2026-09-18 시행)`
- 적용 후 `node scripts/generate-procedure-data.mjs` → `procedure-data-generated.ts` 재생성 → build. (/chat 톤 규칙상 "처벌됩니다" 단정형 금지 유지)

**4-2. `legal_facts.json`·`amounts.json` (wage F037/F042/F059/F078, retirement F079, dismissal F225, defamation amounts 2곳)**
- 옵션 A(권장): 해당 fact 의 statement 를 현행으로 고치고 `law_refs` 를 `근로기준법 제107조제1항` 등으로 바꾸며, fact 에 `"verified_on": "2026-11-30", "effective": "2026-10-08", "source": "법제처 OpenAPI 조문"` 필드를 추가. 파일 상단 `version` 은 유지하고 `"legal_review": "2026-11-30"` 추가.
- 옵션 B: 원본은 두고 `kb/{domain}/legal_overrides.json` 을 신설해 fact id → 현행 문장 매핑. 생성 시 override 우선. (원본 보존·추적 쉬움, 대신 읽는 쪽 규칙 추가 필요)
- `normalized_units.json` 은 원문 보관용이므로 수정하지 않고 두되, 생성 참고자료에서 제외(법적 근거는 legal_facts/amounts 만).

**4-3. 재추출 대신 '개정 감시'** — 생활법령 전체 재크롤·재추출은 비용이 크고 또 시점 고정 문제가 생긴다. 대신 `scripts/legal_volatile_registry.json` 에 등록한 조문을 `check_legal_citations.py --verify-registry` 로 주기 점검(§5)하고, MISMATCH 가 뜨면 해당 fact 만 갱신한다.

**4-4. 인용 규칙 보강 (CLAUDE.md "이지법 데이터 연동 규칙")** — 판례·해석례 원문의 법정형은 "당시 법 기준" 을 붙이고, 현행 법정형은 반드시 레지스트리/법제처 원문으로 확인한 값만 쓴다.

## 5. 재발 방지 게이트 (이번에 추가한 것 — 코드 반영 완료)

- `scripts/check_legal_citations.py`
  - `--files <새 배치 파일>`: 구법 패턴 8종(근기법 109조 체불·3년/3천만 체불·퇴직급여법 44조·신고 보복 109조·정통망법 ② 5천만·① 2천만·사기 10년/2천만·스토킹 피해자보호명령 현행 표기) 잔존 0 이어야 통과. `--strict` 면 "벌칙 수치가 있는데 조문 근거 없음" 경고도 실패 처리.
  - `--verify-registry`: `scripts/legal_volatile_registry.json`(법정형·기한·급여액·시행예정 20건 + 수동 확인 4건)을 법제처 OpenAPI **현행본(eflaw)** 으로 받아 기대 조각이 있는지 확인. 조문이 바뀌면 MISMATCH, 시행 예정 조문이 현행이 되면 NOW_IN_FORCE 로 알린다. 2026-11-30 실행 결과 20/20 OK.
  - 허용 목록 `scripts/legal_scan_allow.txt` ("경로:줄:RULE # 사유") — 괴롭힘 보복 109조처럼 정답인 줄을 등록.
- 운영 제안: ① 일일 배치 `_b1xx_postcheck.py` 뒤에 `--files` 실행을 push 체크리스트에 추가(아래 CLAUDE.md 반영) ② 매주 월요일 `--verify-registry` 1회 ③ 새 배치 SPEC 에 "법정형·기한·금액은 registry 또는 법제처 조문 URL 을 `sources` 에 함께 기록" 조항 추가.
- 식별 기준(개정 가능성이 높은 정보): 벌칙 조문(법정형), 신청·불복 기한, 급여 상·하한액(연 1회 고시), 수수료·송달료(우편요금 연동), 시행 예정 제도(부칙 시행일). 레지스트리의 `effective`/`note_pending`/`recheck` 필드가 그 분류다.
