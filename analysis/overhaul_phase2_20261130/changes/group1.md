# group1 변경 기록 (2026-11-30, 전역 법률정보 정정 2차)

- 줄번호(line)는 **수정 전** 스캐너 기준. sources 블록 삽입으로 그 아래 줄은 4~5줄씩 밀림(allow 파일은 수정 후 줄번호).
- 근거 약어: 근기법 107조① = 법률 제21533호(2026-10-08 시행, MST 285279) / 구 109조 = 법률 제21857호 / 퇴직급여법 43조 = 법률 제21475호(2026-09-18 시행, MST 284455) / 구 44조 = 법률 제21135호 / 형법 347조 = 법률 제21231호(2025-12-23 시행, MST 280439) / 남녀고용평등법 제37조·제39조 = 법률 제21700호(2026-11-27 시행, MST 286255, 법제처 API 로 2026-11-30 직접 확인) / 공익신고자보호법 제30조 = MST 285175(2026-10-01 시행, 직접 확인)
- 새로 쓴 문장은 모두 가능형("해당할 소지가 있습니다"/"처해질 수 있습니다"). 현행 수치 + 시행일 + 구법 수치 괄호 병기.

## web/src/data/rich-hub-guides.ts
| # | line | domain/slug | 유형 | 변경 전(핵심 구절) | 변경 후(핵심 구절) | 근거 |
|---|---|---|---|---|---|---|
| 1 | 982 | hub defamation.overview | 유지(오탐) | 형법 307조① "500만 원" 이 스캐너 '5…만 원' 패턴에 걸림. 정통망법 70조 서술은 징역형(사실 3년/허위 7년)만 있고 벌금액 없음 | (유지) — allow_group1.txt 등재 | 형법 제307조·정통망법 제70조 현행 |
| 2 | 1870 | hub wage.overview | A2 | 사업주는 3년 이하의 징역 또는 3천만원 이하의 벌금 | **본 그룹 작업 전에 이미 타 그룹(또는 메인)이 정정 완료** 확인(근기법 107조① 5년/5천만 + 구 109조 병기). 본 그룹은 손대지 않음. RichGuide 타입에 `sources` 필드 없음 → sources 미추가 | 근기법 제107조① |

## web/src/data/spoke/retirement.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 36 | retirement/retirement-pay-complaint | A-퇴직금 | 근로기준법 제109조 … 3년 이하 징역 또는 3,000만원 이하 벌금에 해당하는 범죄이므로 | 근로자퇴직급여 보장법 제9조·제43조 … 5년 이하 징역 또는 5,000만원 이하 벌금에 해당할 소지가 있으므로(2026. 9. 18. 시행; 구 제44조 3년/3,000만원) | 퇴직급여법 제43조 / 구 44조 · sources 2건 추가 |

## web/src/data/spoke/sexual-harassment.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 33 | sexual-harassment/workplace-harassment-first-check | 기타(검증·정정) | 사업주가 조사를 하지 않거나 피해자에게 불이익 조치를 하면 3년 이하 징역 또는 3,000만원 이하 벌금에 처해집니다 | 조사를 하지 않으면 500만원 이하의 과태료(남녀고용평등법 제39조 제3항), 불이익 조치를 하면 3년 이하 징역 또는 3,000만원 이하 벌금(같은 법 제37조 제2항)에 해당할 소지 | 남녀고용평등법 제39조③1의4호(제14조② 조사 미실시 과태료), 제37조②2호(제14조⑥ 불리한 처우 3년/3천만) API 확인 · sources 2건 추가 |

## web/src/data/spoke/spokes-batch10-16to20.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 46 | defamation/anonymous-post-identify-method | 유지 | "정보통신망법 제70조 제2항 위반으로 벌금 500만 원을 선고" — 법정형이 아니라 선고형(판례 요지) | (유지, 스캐너 미검출) | — |
| 2 | 213 | retirement/retirement-pay-claim-where-to-start | A-퇴직금 | 근로기준법 제109조 … 3년/3천만 원 | 근로자퇴직급여 보장법 제9조·제43조 … 5년/5천만 원(2026. 9. 18. 시행; 구 44조 3년/3,000만원) | 퇴직급여법 43조 · sources 2건(internalLinks 닫는 `]` 에 쉼표 추가 후 삽입) |

## web/src/data/spoke/spokes-batch125-labor.ts (retirement/retirement-pay-employer-disputable-grounds-criminal-intent-civil-track)
| # | line | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|
| 1 | 844 | A | 같은 법 제109조 제1항은 … 3년 이하의 징역 또는 3천만원 이하의 벌금에 처하도록 규정 | 같은 법 제107조 제1항은 … 5년/5천만원 … (2026. 10. 8. 시행 개정법; 그 전 행위는 구 제109조 제1항 3년/3,000만원) | 근기법 107조①(36조 금품청산 위반) |
| 2 | 849 | A | 근로기준법 제36조·제109조 위반 진정 | 근로기준법 제36조·제107조 위반 진정 | 동일 |
| 3 | 871 | A-판례 | (대법원 2010도14693 요지) 근로기준법 제36조, 제109조 제1항 위반죄의 고의 | … 제109조 제1항(당시 법 기준, 현행 제107조 제1항) 위반죄의 고의 | 판결 당시 조문 유지 + 현행 병기 · sources 2건 추가 |

## web/src/data/spoke/spokes-batch13-16to20.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 18 | wage/unpaid-wage-petition-writing | A | (intro) 근로기준법 제109조 … 3년/3,000만 원 … 처해집니다 | 근로기준법 제107조 제1항 … 5년/5,000만 원 … 해당할 소지(2026. 10. 8. 시행; 구 109조 3년/3,000만원) | 근기법 107조① |
| 2 | 34 | wage/unpaid-wage-petition-writing | A | 근로기준법 제109조 … 3년/3,000만 원에 처해질 수 있으며 | 제107조 제1항 … 5년/5,000만 원 … (병기) | 동일 · sources 2건 |
| 3 | 107 | wage/unpaid-wage-where-to-start | A | 근로기준법 제109조 … 3년/3,000만 원 | 제107조 제1항 … 5년/5,000만 원 … (병기). 같은 줄의 기존 깨진 문자(U+FFFD) 4곳 "조사합��다/��수 방법/있습니��/��습니다" 를 "조사합니다/접수 방법/있습니다/있습니다" 로 함께 복구 | 근기법 107조① · sources 2건 |

## web/src/data/spoke/spokes-batch13-26to30.ts (retirement/unpaid-retirement-report-procedure)
| # | line | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|
| 1 | 111 | A-퇴직금 | 근로기준법 제109조에 따라 퇴직금 미지급은 3년/3,000만 원 | 근로자퇴직급여 보장법 제9조·제43조에 따라 … 5년/5,000만 원(2026. 9. 18. 시행; 구 44조) | 퇴직급여법 43조 |
| 2 | 128 | A-퇴직금(FAQ) | 3년 이하 징역 또는 3,000만 원 이하 벌금에 해당하며 | 근로자퇴직급여 보장법 제43조에 따라 5년/5,000만 원에 해당할 소지가 있으며(2026. 9. 18. 시행; 구 제44조 3년/3,000만원) | 동일 · sources 2건 |

## web/src/data/spoke/spokes-batch15-21to25.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 268 | wage/wage-annual-leave-pay-calculation | A | (근로기준법 제109조에 따라 임금 미지급 시 3년/3천만 원) | (근로기준법 제107조 제1항 … 5년/5천만 원 … 해당할 소지; 2026. 10. 8. 시행, 구 109조 3년/3,000만원) | 근기법 107조①(56조 수당 포함) · sources 2건 |

## web/src/data/spoke/spokes-batch16-26to30.ts (wage/unpaid-wage-statute-of-limitations)
| # | line | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|
| 1 | 391 | A | (소제목) 근로기준법 제109조 위반으로 형사처벌 대상 | 근로기준법 제107조 위반으로 형사처벌 대상 | 근기법 107조① |
| 2 | 391 | A | 근로기준법 제109조에 따라 … 3년/3천만 원에 처할 수 있습니다 | 제107조 제1항 … 5년/5천만 원에 처해질 수 있습니다(병기) | 동일 · sources 2건 |

## web/src/data/spoke/spokes-batch17-21to25.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 282 | wage/unpaid-wage-settlement-delayed-interest | A2 | 형사처벌(3년 이하 징역 또는 3,000만 원 이하 벌금) | 형사처벌(근로기준법 제107조 제1항, 5년/5,000만 원; 2026. 10. 8. 시행 개정법, 그 전 행위는 구 제109조 3년/3,000만원) | 근기법 107조① · sources 2건 |

## web/src/data/spoke/spokes-batch17-part1.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 306 | retirement/retirement-pay-complaint-writing | A-퇴직금(FAQ) | 불이행 시 3년 이하 징역 또는 3천만원 이하 벌금 | 근로자퇴직급여 보장법 제43조에 따라 5년/5천만원(2026. 9. 18. 시행; 구 44조) | 퇴직급여법 43조 · sources 2건 |
| 2 | 365(→369) | sexual-harassment/repeated-appearance-comments-by-boss | 유지 | 조사 미실시 500만원 과태료 또는 불이익 시 3년 징역·3천만원 벌금 | (유지) — 남녀고용평등법 제39조③ 과태료 + 제37조②2호 3년/3천만 현행 일치. allow 등재 | 남녀고용평등법 API 확인 |

## web/src/data/spoke/spokes-batch18-21to25.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 37 | retirement/retirement-pay-14day-rule-detail | A-퇴직금 | (소제목) 근로기준법 제109조에 따라 퇴직금 미지급 시 3년/3천만원 + 본문 "형사범죄에 해당할 소지" + blockquote "형사처벌: 3년/3천만원" | 소제목 근로자퇴직급여 보장법 제9조·제43조 … 5년/5천만원 / 본문 뒤 (2026. 9. 18. 시행; 구 44조) 병기 / blockquote 5년/5천만원(퇴직급여법 제43조) — 같은 객체 3곳 모두 정정 | 퇴직급여법 43조 · sources 2건 |
| 2 | 365(→369) | sexual-harassment/will-reporting-cause-workplace-disadvantage | 유지 | 남녀고용평등법 제14조⑥ 위반 3년/3천만 | (유지) allow 등재 | 제37조②2호 현행 |

## web/src/data/spoke/spokes-batch22-29to35.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 492 | sexual-harassment/client-harassment-employer-duty | 기타(검증·정정) | 고객 성희롱 피해를 신고한 것을 이유로 해고·감봉·전보 … 3년 이하의 징역 또는 3천만 원 이하의 벌금 | 고객 성희롱 피해를 주장하거나 성적 요구에 따르지 않았다는 이유로 … 남녀고용평등법 제39조 제3항에 따라 500만 원 이하의 과태료 부과 대상(제14조의2 제2항 위반) | 제14조의2② 위반은 제37조(벌칙)가 아니라 제39조③2호 과태료 500만원 — API 원문 확인 · sources 1건 |

## web/src/data/spoke/spokes-batch24-15to21.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 213 | retirement/retirement-pay-standard-and-nonpayment | A-퇴직금 | 「근로기준법」 제109조 … 3년/3천만 원 | 「근로자퇴직급여 보장법」 제9조·제43조 … 5년/5천만 원(2026. 9. 18. 시행; 구 44조) | 퇴직급여법 43조 · sources 2건 |
| 2 | 556 | fraud/secondhand-trade-fraud-refund-method | D | 사기죄(「형법」 제347조, 10년 이하 징역 또는 2천만 원 이하 벌금) | 사기죄(「형법」 제347조, 20년 이하 징역 또는 5천만 원 이하 벌금; 2025. 12. 23. 개정·시행, 그 전 행위는 10년/2천만 원) | 형법 347조(법률 21231) · sources 2건 |

## web/src/data/spoke/spokes-batch24-1to7.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 460 | wage/annual-leave-pay-unpaid-response | A2 | 불이행 시 사법처리(3년 이하 징역 또는 3,000만 원 이하 벌금)됩니다 | 사법처리됩니다(근로기준법 제107조 제1항, 5년/5,000만 원; 2026. 10. 8. 시행, 구 109조 3년/3,000만원) | 근기법 107조① · sources 2건 |

## web/src/data/spoke/spokes-batch24-8to14.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 297 | wage/delayed-salary-labor-office-report | A2 | 검찰에 송치되어 3년/3,000만 원에 처해집니다 | 근로기준법 제107조 제1항에 따라 5년/5,000만 원에 처해질 수 있습니다(병기) | 근기법 107조① · sources 2건 |

## web/src/data/spoke/spokes-batch25-15to21.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 45 | wage/no-social-insurance-wage-complaint-together | A | 사법 처리(「근로기준법」 제109조, 3년/3천만원) | 사법 처리(「근로기준법」 제107조 제1항, 5년/5천만원; 2026. 10. 8. 시행, 구 109조) | 근기법 107조① · sources 2건 |
| 2 | 120 | retirement/retirement-pay-labor-report-vs-civil-claim | A-퇴직금 | 형사고발(3년/3천만원) | 형사고발(근로자퇴직급여 보장법 제43조, 5년/5천만원; 2026. 9. 18. 시행, 구 44조) | 퇴직급여법 43조 |
| 3 | 146 | retirement/retirement-pay-labor-report-vs-civil-claim | A-퇴직금(FAQ) | 「근로기준법」 제109조 … 3년/3천만원 | 「근로자퇴직급여 보장법」 제9조·제43조 … 5년/5천만원(병기) | 동일 · sources 2건 |

## web/src/data/spoke/spokes-batch25-8to14.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 382 | wage/partial-salary-payment-response-steps | A2 | (blockquote) 3년 이하 징역 또는 3천만 원 이하 벌금의 처벌 대상입니다 | 근로기준법 제107조 제1항에 따라 5년/5천만 원에 해당할 소지(병기) | 근기법 107조① |
| 2 | 392 | wage/partial-salary-payment-response-steps | A | 임금체불죄(근로기준법 제109조) | 임금체불죄(근로기준법 제107조 제1항) | 동일 · sources 2건 |
| 3 | 483 | wage/post-resignation-wage-complaint-procedure | A2 | 사업주는 3년/3천만 원에 처해질 수 있습니다 | 근로기준법 제107조 제1항에 따라 5년/5천만 원(병기) | 근기법 107조① · sources 2건 |
| 4 | 573 | wage/wage-complaint-after-filing-procedure | A | 근로기준법 제109조에 따라 3년/3천만 원 | 제107조 제1항 … 5년/5천만 원(병기) | 근기법 107조① · sources 2건 |

## web/src/data/spoke/spokes-batch26-15to19.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 43 | wage/wage-minimum-weekly-holiday-included | A (tsv 외, 스캐너도 '최저임금' 제외어 때문에 미검출 — 수동 발견) | 근로기준법 제109조에 따라 임금체불은 3년/3,000만 원 이하 벌금입니다 | 제107조 제1항 … 5년/5,000만 원에 해당할 소지(병기). 뒤따르는 "최저임금법 제28조 3년/2,000만 원" 은 변동 없음이라 유지 | 근기법 107조①, 최저임금법 28조① 불변 · sources 2건 |

## web/src/data/spoke/spokes-batch26-extra-10to13.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 102 | wage/wage-pogual-employer-action-3steps | A(FAQ) | 3년/3천만원에 처할 수 있습니다(근로기준법 제109조) | 5년/5천만원에 처해질 수 있습니다(근로기준법 제107조 제1항, 2026. 10. 8. 시행; 구 109조) | 근기법 107조① · sources 2건 |

## web/src/data/spoke/spokes-batch26-extra-1to5.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 114 | wage/wage-pogual-2026-guideline-checklist | A3 | 임금체불 신고를 이유로 한 해고·불이익 처우는 근로기준법 제109조에 따라 형사처벌 대상 | 근로기준법 제104조 제2항 위반으로, 같은 법 제110조에 따라 2년 이하 징역 또는 2,000만원 이하 벌금에 해당할 소지 | 근기법 104조②→110조(원래부터 틀린 조문, 개정 아님) · sources 2건(104조·110조) |
| 2 | 247 | wage/wage-pogual-overtime-difference-claim | A2 | 근로기준법 제43조 위반(임금체불)으로 형사처벌(3년/3,000만원)의 대상이 됩니다 | 형사처벌(제107조 제1항, 5년/5,000만원; 2026. 10. 8. 시행, 구 109조)의 대상이 될 수 있습니다 | 근기법 107조①(43조·56조) · sources 2건 |

## web/src/data/spoke/spokes-batch26-extra-6to9.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 70 | wage/wage-pogual-no-timesheet-report | A3 | (근로기준법 제104조 설명 뒤) 위반 시 사용자는 3년/3,000만원의 벌금을 받을 수 있습니다 | 위반 시 사용자는 같은 법 제110조에 따라 2년 이하의 징역 또는 2,000만원 이하의 벌금에 처해질 수 있습니다 | 근기법 110조 |
| 2 | 101 | wage/wage-pogual-no-timesheet-report | A3(FAQ) | 근로기준법 제104조 위반 … 3년/3,000만원에 처해집니다 | … 같은 법 제110조에 따라 2년/2,000만원에 처해질 수 있습니다 | 동일 · sources 2건(104조·110조) |
| 3 | 339 | wage/wage-pogual-case-study-bakery | A | 임금체불은 3년/3,000만원(근로기준법 제109조) | 5년/5,000만원(근로기준법 제107조 제1항, 2026. 10. 8. 시행; 구 109조) | 근기법 107조① · sources 2건 |

## web/src/data/spoke/spokes-batch27-pogual-1to5.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 70 | wage/wage-pogual-anon-report-how | A3 | **근로기준법 제109조** — 임금체불 신고를 이유로 해고·불이익 … 5년 이하 징역 또는 5천만원 이하 벌금 | **근로기준법 제104조 제2항·제110조** — … 2년 이하 징역 또는 2천만원 이하 벌금에 처해질 수 있습니다 | 근기법 104조②→110조 · sources 2건 |

## web/src/data/spoke/spokes-batch27-retirement-wage.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 79 | retirement/retirement-delay-interest-20percent | A2(cases.summary — 판례 아님, 36조 설명문) | 이를 위반하면 3년/3,000만원에 처할 수 있습니다 | 같은 법 제107조 제1항에 따라 5년/5,000만원에 처해질 수 있습니다(2026. 10. 8. 시행; 구 109조) | 근기법 36조→107조① · sources 2건 |
| 2 | 320 | wage/wage-resignation-final-pay-delay | A2 | 위반 시 처벌 — 3년 이하 징역 또는 3,000만원 이하 벌금 | 근로기준법 제107조 제1항, 5년/5,000만원(병기) | 근기법 107조① · sources 2건 |
| 3 | 353 | wage/wage-employer-criminal-penalty | A2(meta.description) | 임금체불은 3년 이하 징역 또는 3,000만원 이하 벌금 | 5년 이하 징역 또는 5,000만원 이하 벌금 | 근기법 107조① |
| 4 | 355 | wage/wage-employer-criminal-penalty | A(intro) | 근로기준법 제109조 … 3년/3,000만원에 처하는 범죄입니다 | 제107조 제1항 … 5년/5,000만원에 해당할 소지가 있는 범죄입니다(병기) | 동일 |
| 5 | 360 | wage/wage-employer-criminal-penalty | A | 소제목 "제109조에 따른 처벌 기준" / 임금·퇴직금 미지급 — 3년/3,000만원 / 반의사불벌죄 | 소제목 제107조 / 5년/5,000만원(제107조 제1항; 병기) / 반의사불벌죄(제107조 제2항) | 근기법 107조①② · sources 2건 |
| 6 | 360 | wage/wage-employer-criminal-penalty | 미확인 | "체불 상태가 계속되면 반의사불벌죄 조항이 적용되지 않습니다(2022년 개정)" / "3년 이내 2회 이상 체불 사업주는 반의사불벌죄 적용 배제" | (수정 안 함) — §1 에 없는 서술. 현행 107조②의 예외는 '제43조의2 명단 공개 체불사업주' 뿐이라 불일치 가능성 높음. 메인 검토 요청 | 근기법 107조② |

## web/src/data/spoke/spokes-batch28-pogual-dismissal.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 584 | dismissal/dismissal-whistleblower-retaliation | 유지(검증) | 공익신고자 보호법 … 불이익 조치 … 3년 이하 징역 또는 3천만원 이하 벌금 | (유지) 해고 문맥 = 제2조6호가목 신분상 불이익 → 제30조②1호 3년/3천만 현행 일치(나~사목 기타 불이익은 ③ 2년/2천만). 스캐너 미검출 | 공익신고자보호법 제30조 API 확인 |

## web/src/data/spoke/spokes-batch28-retirement-wage.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 213 | retirement/retirement-small-business-5 | A-퇴직금 | 퇴직금 미지급은 3년/3,000만원에 해당할 소지 | 근로자퇴직급여 보장법 제43조에 따라 5년/5,000만원에 해당할 소지(2026. 9. 18. 시행; 구 44조) | 퇴직급여법 43조 · sources 2건 |

## web/src/data/spoke/spokes-batch29-dismissal-pogual.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 102 | dismissal/dismissal-parental-leave-fired | 유지 | 남녀고용평등법 제19조③ 육아휴직 이유 불이익 → 3년/3,000만원 | (유지) 제37조②3호 현행 일치. allow 등재 | 남녀고용평등법 API 확인 |

---

## 그룹 요약
- 대상 파일 27 (tsv) · 실제 수정 파일 **24** (rich-hub-guides.ts 는 타 그룹 선정정 확인·미수정, batch28-pogual-dismissal.ts·batch29-dismissal-pogual.ts 는 유지만)
- 수정 문장 **46** (유형별): A 근기법 109→107조 **18** · A2 조문 없는 3년/3천만 **9** · A-퇴직금(→퇴직급여법 9조·43조) **11** · A-판례(당시 법 기준 병기) **1** · A3 신고 보복(104조②→110조 2년/2천만) **4** · D 사기 347조 **1** · 기타(남녀고용평등법, API 검증 후 정정) **2**(sexual-harassment.ts:33 조사 미실시=과태료 분리, batch22-29to35:492 고객 성희롱 불이익=과태료 500만) · 부수: batch13-16to20:107 깨진 문자 4곳 복구
- 유지 **8**: 남녀고용평등법 제37조② 3년/3천만 4건(allow 3 + sexual-harassment FAQ 1) · 공익신고자보호법 제30조② 1건 · 정통망법 선고형 500만 1건 · rich-hub 982 오탐 1건 · 최저임금법 28조 1건(batch26-15to19)
- 미확인 **1**: batch27-retirement-wage.ts wage/wage-employer-criminal-penalty 의 "반의사불벌 배제(2022년 개정 / 3년 내 2회)" 서술 — §1 범위 밖, 수정 안 함
- sources 추가 스포크 **33** (모두 신규 필드, 기존 sources 있던 객체 없음, reviewedAt 미추가)
- 자가검증: scan_legal.py --files(27) --allow allow_group1.txt → **잔존 0** / `python scripts/verify_routes.py` → **에러 0건** / `grep -c "slug: '"` 27개 파일 전후 동일(rich-hub 715, retirement 2, sexual-harassment 1, b10 4, b125 10, b13-16 4, b13-26 4, b15 7, b16 5, b17-21 5, b17-p1 5, b18 5, b22 7, b24-15 7, b24-1 7, b24-8 7, b25-15 7, b25-8 7, b26-15 5, b26x10 4, b26x1 5, b26x6 4, b27-pog 5, b27-rw 9, b28-pd 9, b28-rw 11, b29 8)
- 참고: 작업 중 rich-hub-guides.ts:1870 이 다른 그룹에 의해 먼저 정정된 것을 확인 — 같은 파일을 여러 그룹이 공유하므로 메인에서 최종 머지 시 1회 재스캔 권장. RichGuide 타입에는 sources 필드가 없어 허브 overview 문장에는 출처를 붙일 수 없음(타입 확장 여부 메인 판단).
