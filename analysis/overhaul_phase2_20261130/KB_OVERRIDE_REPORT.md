# KB 검증 법률정보 계층(Override) 적용 보고 (2026-12-01)

사용자 결정(2026-11-30 텔레그램): A. molab_procedure 즉시 수정(원본 보존·Override·생성기 수정) / B. legal_facts 옵션 B(검증 계층) — 기존 레지스트리와 통합 / C. 게이트 범위 확장·회귀 테스트 / D. 검증 후 커밋·push·배포.

## 1. 구조 — "KB 원본의 구 수치"와 "사용자 화면의 현행 수치"가 어떻게 갈리는가

```
kb/{domain}/legal_facts.json, amounts.json, molab_procedure.json      ← 원본(2026-03-08 추출·2026-04 수작업). 1바이트도 안 고침. 구 수치 그대로
          │
          │  scripts/legal_volatile_registry.json  (schema 2, 단일 검증 계층)
          │    entries[25]  : 법령명·법령ID(MST·공포번호)·조문·위반행위·현행 법정형·시행일·적용 조건·구법(조문·법정형·적용 종료일·연혁 URL)·법제처 출처·검증일·상태·원본 KB 필드
          │    overrides[19]: 어느 원본의 어느 필드(fact id / categories 경로 / procedure id+step)를 어떤 문자열에서 어떤 문자열로 바꾸는지 + 가리키는 entry
          ▼
  ┌─ scripts/generate-procedure-data.mjs ──► web/src/data/procedure-data-generated.ts ──► 스포크 절차블록(wage 334·retirement 263·dismissal 468 페이지) + /chat 결과 카드
  │     (빌드 시 kind=procedure override 적용. from 문자열이 원본에 없으면 생성 실패 → 구법/신법이 조용히 섞이지 않음)
  │
  └─ scripts/legal_overrides.py build ──► kb/{wage,retirement,dismissal,defamation}/legal_facts_current.json, amounts_current.json
        (스포크·블로그 생성 에이전트가 원본 대신 읽는 파일. 항목마다 legal_status:
           verified_current            = override 적용 또는 법제처 현행본과 대조 확인(verified_on 기재)
           unverified_since_extraction = 추출 시점 원문 그대로, 개정 미확인 → 현행 단정 금지
         파일 머리 _overrides 에 각 override 의 위반행위·현행·적용조건·구법·출처 전체 메타)
```

- 사용자 화면(스포크·/chat·/diagnosis)에는 **원본이 직접 닿는 경로가 없다**. 절차 데이터는 생성기가 override 를 끼운 TS 상수만 import 하고, /chat·/diagnosis 결과 JSON(`domains/`)은 이번에 직접 현행화했다.
- KB 원본의 구 수치는 "역사적 기록 + override 의 from 대조 기준"으로만 남는다. 원본을 재추출하면 from 이 안 맞아 즉시 실패하므로, 그때 override 를 다시 검토하게 된다.
- `normalized_units.json`(원문 보관)·`cases.json`·`expc_augment.json`(판례·해석례 원문)은 historical_only — 수정하지 않고 생성 참고자료에서도 제외.

## 2. A. molab_procedure (즉시 적용)

| override | 대상(3파일 공통: wage·retirement·dismissal) | 전 | 후 | 근거 |
|---|---|---|---|---|
| OV-01 | `procedures[molab-wage-complaint].steps[5].description` (절차블록·/chat 에 노출) | "… 3년 이하 징역 또는 3,000만원 이하 벌금." | "… 임금·수당 체불은 근로기준법 제107조 제1항에 따라 5년 이하 징역 또는 5,000만원 이하 벌금(2026. 10. 8. 시행, 그 전 행위는 구 제109조 3년/3,000만원), 퇴직금 미지급은 근로자퇴직급여 보장법 제43조(5년/5,000만원, 2026. 9. 18. 시행)가 적용될 수 있습니다." | lsa107 / rpa43 |
| OV-02 | `penalties[0]` (현재 미소비, 장래 대비) | "임금체불 일반: 3년 이하 징역 또는 3,000만원 이하 벌금 (근기법 제109조)" | "임금·수당 체불: 5년/5,000만원 (근로기준법 제107조①, 2026-10-08 시행, 반의사불벌 107조②; 2026-10-07 이전 행위는 구 제109조 3년/3,000만원) / 퇴직금 미지급: 5년/5,000만원 (퇴직급여법 제43조1호, 2026-09-18 시행)" | lsa107 / rpa43 |

- 원칙 5·6 확인: 이 단계는 '임금체불 진정' 절차(wage flow)이며 dismissal 도메인에서도 같은 flow 가 노출된다. 해고예고수당 절차(26조 위반 → 110조 2년/2천만)·직장 내 괴롭힘 보복(76조의3⑥ → 109조 3년/3천만)은 벌칙 문장이 없어 손대지 않았다(허용목록의 109조 괴롭힘 문장도 그대로 정답).
- `procedure-data-generated.ts` 재생성 결과: 바뀐 줄 5곳(wage 2·dismissal 2·retirement 1 = step 5 설명)만 변경, 나머지 동일.

## 3. B. legal_facts / amounts (옵션 B — 레지스트리 통합)

적용 결과(`legal_overrides.py diff` 전문: `KB_OVERRIDE_DIFF.md`):

| 파일 | override | 항목 | 변경 |
|---|---|---|---|
| kb/wage/legal_facts.json | OV-03 (lsa107) | F033–F046·F056–F059 (18건) | law_refs 109조①② → 107조①②; F036·F042·F059 statement "3년/3천만" → "5년/5천만"; F037 반의사불벌 109조② → 107조② |
| kb/wage/legal_facts.json | OV-16 (wcga28, confirm) | F078 | 임금채권보장법 28조 3년/3천만 — 현행 확인, 변경 없음 |
| kb/wage/amounts.json | OV-07·OV-13 (lsa107) | 임금[24][35]·벌금_과태료[0][1][2]·이자_비율[1] | context 3년/3천만 → 5년/5천만, law_ref 107조① 부여; 이자 항목 문맥 109조② → 107조② |
| kb/wage/amounts.json | OV-08 (wcga28, confirm) | 벌금_과태료[3] | 대지급금 부정수급 — 변경 없음, 상태만 확인 |
| kb/retirement/legal_facts.json | OV-05 (rpa43) | F063·F064·F066·F067–F070·F079·F080·F081 | 44조1호 → 43조1호, 44조2호 → 43조2호; F079 "3년/3천만" → "5년/5천만"(퇴직금·퇴직연금 부담금 모두) |
| kb/retirement/legal_facts.json | OV-06 (rpa44) | F018·F019·F022·F028 | 퇴직연금사업자 금지행위 44조4호 → 44조2호(호 번호 이동, 법정형 3년/3천만 동일) |
| kb/retirement/amounts.json | OV-09 (rpa43) / OV-10 (rpa44, confirm) | 퇴직금[10][11][13][14][15] / 벌금_과태료[1] | 5건 5년/5천만·43조 / 사업자 벌칙 확인 |
| kb/dismissal/legal_facts.json | OV-04 (lsa107) | F164–F166 | 금품청산 해설의 page-level 109조 참조 → 107조 |
| kb/dismissal/amounts.json | OV-14 (lsa107) / OV-15 (eeoa37, confirm) | 벌금_과태료[6] / [1] | 금품청산 3년/3천만 → 5년/5천만 / 육아휴직 해고 3년/3천만(남녀고용평등법 37조②3호) 확인 |
| kb/defamation/amounts.json | OV-11·OV-12 (ic70) / OV-19 (ic72) | 벌금_과태료[3]·기간[2] / [2] / [4] | 70조② 5천만 → 7천만 / 70조① 3천만 확인 / 72조①5호 확인 |
| kb/defamation/legal_facts.json | OV-17 (ic70)·OV-18 (ic72, confirm) | F013·F049 | 확인(변경 없음) |

- 변경 항목 54건, 확인(confirm) 8건. 나머지 항목은 전부 `unverified_since_extraction` 으로 표시(wage 90 facts 중 71, retirement 83 중 69 등).
- 제안서(KB_FIX_PROPOSAL §1)와 달라진 점: F078·F225 는 구법이 아니었다(각각 임금채권보장법 28조·고용보험법 시행규칙 109조). 반대로 F036, wage 이자_비율 문맥, dismissal 금품청산 amounts, retirement 퇴직연금 부담금(구 44조2호 → 43조2호 5년/5천만)이 추가로 확인됐다.
- 레지스트리에 새로 넣은 검증 항목: rpa44(퇴직급여법 44조 잔존 사업자 벌칙), sv14_2(허위영상물 7년/5천만 2024-10-16), dui148 세분(①재범 농도별·②측정거부), eeoa37(남녀고용평등법 37조②), ic72, wcga28. 모든 entry 에 `article·violation·current·effective·applies_when·old_law(적용 종료일·연혁 URL)·sources·verified_on·status·kb_fields` 를 채웠다.

## 4. 진단·결과 데이터(/chat·/diagnosis) 직접 정정 — 게이트 확장으로 발견

| 파일 | 전 | 후 |
|---|---|---|
| domains/chat-config/subtypes-2.json wage unpaid-salary summary·legalBasis·other.legalBasis | 109조, 3년/3천만 | 107조① 5년/5천만(2026-10-08 시행, 그 전 행위 구 109조) |
| 〃 retirement unpaid-severance legalBasis | 퇴직급여법 44조 | 43조(2026-09-18 시행) |
| domains/retirement/results.json caution·legal_basis | "3년 이하 징역 또는 3천만원 이하 벌금", "근로기준법 제109조(벌칙)" | 퇴직급여법 43조 5년/5천만(시행일·구법 병기) |
| domains/defamation/results.json legal_basis | 정통망법 70조② 5천만 | 7천만(2026-07-07 시행, 그 전 5천만) |
| domains/stalking/results.json first_action·related_systems·legal_basis(2곳) | 피해자보호명령을 현행처럼 안내, "제5조(잠정조치)", "제9조(피해자보호명령)" | 17조의6 2027-04-22 시행 예정 명시, 현재 경로 = 긴급응급조치(4조)·잠정조치(9조) |
| domains/chat-config/subtypes.json dui refusal(2곳)·repeat | 측정거부를 148조의2 "제1항", 2회 이상 "2~5년/1천만~2천만" | 측정거부 제2항; 10년 내 재위반 농도별(2023-04-04 개정) |
| 〃 digital-sex-crime deepfake(2곳) | 14조의2 5년/5천만 | 7년/5천만(2024-10-16 개정) |

같은 패턴이 스포크에도 남아 있어 함께 정정(13 스포크·27문장 + 허브 2문장, 각 스포크에 법제처 현행·연혁 sources 추가, SPOKE_MODIFIED 2026-12-01):
- 딥페이크 14조의2 5년→7년(+③ 영리 목적 '7년 이하' → '3년 이상 유기징역', 반포 목적 요건 삭제 반영): digital-sex-crime.ts, batch11-16to20, batch12-21to25, batch14-11to15, batch14-part2, batch16-31to35(조문 14조의3→14조의2 오기도 정정), rich-hub-guides.ts
- 음주 재범 일괄 2~5년 → 농도별(dui.ts, batch12-part2), 측정거부 "제1항 제2호/1~6년" → 제2항 1~5년 + 재범 ① 병기(batch12-part2, batch24, batch62, batch77, batch85)
- 이혼 후 폭력의 '피해자보호명령' → 가정폭력처벌법 55조의2 로 명시(batch11-part1; 스토킹법 보호명령은 시행 예정)
- 판례 설명 안의 "구 도로교통법 148조의2 제1항" 인용(6곳)은 행위시법 서술이라 그대로 두고 규칙에서 제외(원심·대법원·헌재 문맥).

## 5. C. 게이트 강화 (`scripts/check_legal_citations.py`)

- 범위: 스포크·허브 + `procedure-data-generated.ts` + `domains/**/*.json`(/chat·/diagnosis 결과·질문·분기) + `web/src/components/*.tsx`·`web/src/app/**/*.tsx`(법률정보 카드·FAQ 렌더) + `kb/*/*_current.json`. 총 886파일. JSON 은 객체 단위로 묶어 검사(항목의 문맥이 한 줄로 들어오게), URL 안의 조문 번호는 제외.
- 규칙 12종(기존 8 + STALE_SVA14_2·STALE_DUI_REPEAT·WRONG_DUI_REFUSAL_PARA + PENDING_STALKING_ORDER 를 JSON·가정폭력 문맥에 맞게 보강) + 경고 1종.
- 회귀 테스트 `scripts/legal_regression_cases.json`: 이번에 실제 발견한 구법 문장 14건(must_flag)과 정답 문장 14건(must_pass). 게이트 시작 시 자동 실행, 실패하면 exit 2.
- Override 정합성: `legal_overrides.py check` 를 게이트가 호출 — 원본에 from 문자열이 있는지, `*_current.json` 이 최신인지, 생성 TS 에 override 가 반영됐는지.
- **빌드 차단**: `web/next.config.js` 가 `next build` 단계에서 전체 게이트를 실행하고 exit≠0 이면 빌드를 중단한다(Vercel/CI 는 건너뜀, `LEGAL_GATE=skip` 임시 우회). 전체 스캔 소요 약 6초.
- 한계(명시): 규칙 기반이라 '등록된 패턴'만 잡는다. 새 개정은 주 1회 `--verify-registry`(법제처 현행본 재대조)로 감지 → 규칙·회귀 케이스 추가가 운영 절차.

## 6. D. 검증 결과 (2026-12-01)

| 항목 | 결과 |
|---|---|
| Override 전/후 비교 | `KB_OVERRIDE_DIFF.md` — procedure 6곳(3파일×2), legal_facts/amounts 변경 54건·확인 8건 |
| `procedure-data-generated.ts` 재생성 | 생성기 로그에 override 6건 적용 출력, diff 5줄(step 5 설명만) |
| 진단 실제 완주 | /diagnosis/wage(10문항)·retirement(12)·dismissal(13)·defamation(13) 브라우저 클릭 완주 → 결과 카드에 구법 수치 0, 퇴직급여 결과에 43조 5년/5천만·시행일·구법 병기 표시. /chat?domain=wage 6단계 완주 → "이렇게 진행됩니다" 5단계에 107조① 문구 표시 |
| 법률정보 게이트 | 886파일 findings 0, selftest 14/14, overrides check OK. `next build` 시작 시 자동 실행 확인(build 로그 1~5행) |
| verify_routes.py | 에러 0 (스포크 5,188 / 라우트 5,188 / 내부링크 21,784) |
| tsc / next build | 0 errors / exit 0, 5,262 페이지(변경 전과 동일) |
| URL·canonical·sitemap | URL 5,221 변동 없음, 신규 404·리다이렉트 없음, non-www 0 |
| lastmod | 2026-12-01 로 바뀐 URL 13개(문장을 직접 고친 스포크만). 절차블록 공용 문구(wage 334·retirement 263 페이지에 렌더)는 스포크 본문이 아니라 공용 데이터 변경이라 lastmod 를 일괄 갱신하지 않았다 — 필요하면 SPOKE_MODIFIED 에 두 도메인 슬러그를 추가하는 한 줄 스크립트로 바꿀 수 있음(판단 요청) |
| 프로덕션 표본 | 배포 약 3.5분 후 13개 경로 전부 현행 문구 확인·구법 문구 없음, sitemap 5,221/13, 학폭 404 유지(301 없음) |
| 커밋 | d22f8da(Override 계층·데이터 정정) · 5b7cbcd(게이트 확장·운영 규칙) |

## 7. 남은 것 / 운영
- 2027-04-22 스토킹 피해자보호명령 시행 시 `--verify-registry` 가 NOW_IN_FORCE 로 알림 → 스포크·`domains/stalking/results.json` '시행 예정' 문구 전환.
- 2027-01-01 고용보험법 10조 항 번호 이동, 2027-04-14 도로교통법 개정본(레지스트리 note_pending) 주시.
- KB 원본 재추출 시: override 의 from 이 안 맞으면 생성기가 멈추므로, 그때 레지스트리 overrides 를 재검토한다(원본에 현행값이 들어오면 override 를 삭제).
