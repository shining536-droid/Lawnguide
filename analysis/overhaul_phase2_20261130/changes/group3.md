# group3 변경 기록 (2026-11-30)

대상: defamation 스포크(정통망법 제70조 ①/②), stalking 스포크(피해자보호명령 시행 전), `rich-hub-guides.ts`(허브). 줄번호는 **스캔 당시(sources 삽입 전)** 기준. 모든 수정 스포크에 §3 형식 `sources` 신설(기존 `sources` 있는 스포크는 없었음). `reviewedAt`·slug·domain·internalLinks·meta.title 변경 없음.

공통 근거
- 정통망법 제70조 ① 3년/3천만(2014 이후 불변), ② 7년/자격정지 10년/7천만 (법률 제21305호, **2026-07-07 시행**; 구 ② 5천만) — MST 290001 efYd 20261002. URL `https://www.law.go.kr/법령/정보통신망이용촉진및정보보호등에관한법률/제70조`, 구법 `…/(20678,20250121)/제70조`
- 스토킹처벌법 제17조의6 피해자보호명령 = 법률 제21556호, **2027-04-22 시행 예정**(2026-11-30 현재 시행 전). 현행본(MST 289995, efYd 20261002)을 법제처 API 로 직접 조회해 추가 확인: 제9조⑦ 잠정조치(2·3·3의2호) **3개월, 두 차례 각 3개월 범위 연장**; 제20조② 잠정조치(2·3호) 불이행 **2년/2천만**; 제17조의6 은 현행본에 **부재**.
- 근로기준법 제107조① 5년/5천만 (법률 제21533호, 2026-10-08 시행), 구 제109조 3년/3천만.

## web/src/data/spoke/defamation.ts
| # | line | domain/slug | 유형 | 변경 전(핵심 구절) | 변경 후(핵심 구절) | 근거 |
|---|---|---|---|---|---|---|
| 1 | 31 | defamation/online-defamation-response | C-② | 더 무거운 처벌(허위 사실: 7년/자격정지 10년/5,000만원) | (사실 적시: 3년/3,000만원, 허위 사실: 7년/자격정지 10년/7,000만원 — 2026. 7. 7. 시행 개정, 그 전 행위는 5,000만원) | 정통망법 70조② 2026-07-07 |
| 2 | 31 | 〃 | C-② | blockquote 7년 이하 징역/5,000만원 | 7년 이하 징역/7,000만원(2026. 7. 7. 시행; 그 전 행위는 5,000만원) | 〃 |
| 3 | 237 | defamation/online-defamation-lawsuit-process | 유지 | 사례 "벌금 500만원 선고" | (유지, allow) | 선고형이지 법정형 아님 |
| 4 | 424 | defamation/online-insult-lawsuit-penalty | 유지 | 형법 307조 500만/1,000만 | (유지, allow; reviewedAt 스포크) | 형법 307조 불변, 70조 수치 없음 |
| 5 | 1311 | defamation/defamation-accused-response | C-② | FAQ "허위사실의 경우 7년/5,000만원" | 사실 적시 3년/3,000만원, 허위사실 7년·자격정지 10년·7,000만원(2026. 7. 7. 시행 개정; 그 전 행위는 5,000만원) | 70조①② |

## web/src/data/spoke/spokes-batch10-part1.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 139 | defamation/defamation-truth-still-guilty | 유지 | 307조① 500만 원 + 70조① 3,000만 원 | (유지, allow) | 70조① 3천만 정답 |
| 2 | 187 | 〃 | 유지 | 70조① 3,000만 원 / 형법 500만 원 | (유지, allow) | 〃 |

## web/src/data/spoke/spokes-batch10-part2.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 16 | stalking/stalking-victim-checklist | E | meta.description "접근금지 신청, 피해자 보호명령까지" | "접근금지 신청, 잠정조치 요청까지" | 17조의6 2027-04-22 시행 예정 |
| 2 | 32 | 〃 | E | 섹션 제목 "법원에 잠정조치·피해자보호명령을 신청하세요" | "잠정조치를 요청하세요 (피해자보호명령은 2027년 시행 예정)" | 〃 |
| 3 | 34 | 〃 | E | "잠정조치(제9조)와 피해자보호명령(제15조)을 법원에 신청… 최대 2개월… 주거 퇴거" | 잠정조치만(검사 청구, 피해자는 경찰·검사에 요청), 종류를 제9조① 1~4호로 정정(서면 경고·100m 접근금지·전기통신 접근금지·전자장치 부착·유치), 기간 3개월·두 차례 각 3개월 연장(제9조⑦) | 제9조①⑦ 현행 API 확인 |
| 4 | 34 | 〃 | E | "피해자보호명령은 피해자가 직접 법원에 신청… 위반 시 2년/2,000만" | 피해자보호명령(제17조의6)은 2027-04-22 시행 예정·현재 이용 불가, 지금은 긴급응급조치(제4조)·잠정조치(제9조) 요청, 잠정조치 불이행 2년/2,000만(제20조②) 가능형 | 17조의6·20조② |
| 5 | 34 | 〃 | E | blockquote "잠정조치(최대 2개월) + 피해자보호명령(직접 신청)" | "잠정조치(검사 청구, 최대 3개월·두 차례 연장 가능) → 위반 시 2년 이하 징역 \| 피해자보호명령(직접 신청)은 2027-04-22 시행 예정" | 〃 |
| 6 | 53 | 〃 | E | 사례 "벌금 500만 원 및 피해자보호명령을 발령" | "벌금 500만 원을 선고" | 스토킹법상 피해자보호명령은 시행 전이라 발령 불가능한 서술 삭제 |
| 7 | 81 | 〃 | E(부수) | FAQ "잠정조치 … 최대 2개월(연장 가능)" | "접근 금지·전기통신 접근 금지는 최대 3개월(두 차례에 한정하여 각 3개월 범위 연장 가능)" | 제9조⑦ (같은 객체 내 수치 혼재 방지) |
| 8 | 85 | 〃 | E | FAQ 질문 "피해자보호명령은 어디에 신청하나요?" | "2027년 시행 예정인 피해자보호명령, 지금 신청할 수 있나요?" | 17조의6 |
| 9 | 87 | 〃 | E | FAQ 답 "관할 법원에 직접 신청… 신청 비용 무료… 관할은 지방법원" | "아직은 신청할 수 없습니다… 2027-04-22 시행 예정… 지금은 긴급응급조치(제4조)·잠정조치(제9조) 요청… 서류 준비는 법률구조공단(132)" | 〃 |
| 10 | 394 | defamation/defamation-accused-where-to-start | C-② | 허위사실 7년·5,000만 원 | 7년·자격정지 10년·7,000만 원(2026. 7. 7. 시행 개정; 그 전 행위는 5,000만 원) | 70조② |

## web/src/data/spoke/spokes-batch102-defame-divorce-inherit-traffic.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 454 | defamation/defamation-workplace-blind-app-criticism-track | C-② | 70조② "7년, 자격정지 10년 또는 5천만 원" | "… 또는 7천만 원(2026. 7. 7. 시행 개정; 그 전 행위는 5천만 원)" | 70조② |

## web/src/data/spoke/spokes-batch11-16to20.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 189 | defamation/defamation-victim-where-to-start | C-② | 7년/5,000만 원(허위사실 적시)에 처해집니다 | 7년·자격정지 10년·7,000만 원(허위사실 적시; 2026. 7. 7. 시행 개정, 그 전 행위는 5,000만 원)에 처해질 수 있습니다 | 70조② |
| 2 | 218 | 〃 | C-② | FAQ 허위사실 7년/5,000만 원 | 7년·자격정지 10년·7,000만 원(…그 전 행위는 5,000만 원) | 〃 |

## web/src/data/spoke/spokes-batch12-16to20.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 240 | defamation/online-defamation-evidence-collection | C-혼동 | intro "사실이나 거짓의 사실을 드러내어 … 7년/5,000만 원" | ① 사실 3년/3,000만 원(제1항), ② 거짓 7년·자격정지 10년·7,000만 원(제2항; 2026. 7. 7. 시행 개정, 그 전 행위는 5,000만 원)으로 분리 | 70조①② |
| 2 | 260 | 〃 | C-② | 정보통신망법 위반(허위사실) 7년/5,000만 원 | 7년·자격정지 10년·7,000만 원(…그 전 행위는 5,000만 원) | 70조② |

## web/src/data/spoke/spokes-batch12-21to25.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 21 | defamation/defamation-settlement-amount-guide | C-② | 허위사실인 경우 7년/5,000만 원 | 7년·자격정지 10년·7,000만 원(…그 전 행위는 5,000만 원) | 70조② |
| 2 | 21 | 〃 | 유지 | 합의금 "1,000만~5,000만 원" 실무 범위 | (유지, allow) | 법정형 아님 |

## web/src/data/spoke/spokes-batch139-defame-divorce-inherit-traffic.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 34 | defamation/defamation-online-false-fact-charge-reduced-to-true-fact-accused-track | C-② | 제2항 7년이나 5천만원 | 7년, 자격정지 10년 또는 7천만원(2026. 7. 7. 시행 개정; 그 전 행위는 5천만원) | 70조② |

## web/src/data/spoke/spokes-batch15-11to15.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 348 | stalking/stalking-workplace-harassment-stalking | E | "① 잠정조치(제9조) 위반 시 2년 징역 ② 피해자보호명령(제16조): 재판 과정에서 접근 금지…" | ① 긴급응급조치(제4조, 사법경찰관) ② 잠정조치(제9조, 검사 청구; 불이행 2년/2,000만 제20조② 가능형) + 피해자보호명령(제17조의6)은 2027-04-22 시행 예정·현재 이용 불가 | 17조의6·4조·9조·20조② |
| 2 | 348 | 〃 | E | blockquote "잠정조치 + 피해자보호명령 + 괴롭힘 조사" | "긴급응급조치 + 잠정조치(검사 청구) + 괴롭힘 조사" | 〃 |

## web/src/data/spoke/spokes-batch16-31to35.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 282 | defamation/online-defamation-complaint-evidence | C-② | 7년/5천만원(허위사실) | 7년, 자격정지 10년 또는 7천만원(허위사실; 2026. 7. 7. 시행 개정, 그 전 행위는 5천만원) | 70조② |

## web/src/data/spoke/spokes-batch43-nonlabor2.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 375 | defamation/defamation-review-platform-malicious-removal | C-② | "허위 사실이라면 7년·5천만 원 벌금 대상입니다" | "정보통신망법 제70조 제2항에 따라 7년, 자격정지 10년 또는 7천만 원(…그 전 행위는 5천만 원)에 해당할 소지가 있습니다" | 70조② (조문 명시 + 가능형) |

## web/src/data/spoke/spokes-batch47-defame-jeonse.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 48 | defamation/defamation-cafe-id-disclosure-request | C-① | 70조(사이버 명예훼손, 3년 또는 2천만원) | 사실 적시는 제1항 3년 또는 3천만원 | 70조① (오기 정정) |
| 2 | 48 | 〃 | C-② | 허위 사실 적시 7년 또는 5천만원 | 제2항 7년, 자격정지 10년 또는 7천만원(…그 전 행위는 5천만원) | 70조② |
| 3 | 211 | defamation/defamation-screenshot-redistribute-liability | C-② | 허위 7년·5천만원 | 허위 7년·자격정지 10년·7천만원(…그 전 행위는 5천만원) | 70조② |

## web/src/data/spoke/spokes-batch47-misc.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 363 | stalking/stalking-ex-partner-online-harass-relief | E(부수) | 3단계 잠정조치 "최대 3개월(1개월씩 연장 가능)" | "최대 3개월(두 차례에 한정하여 각 3개월 범위에서 연장 가능, 제9조 제7항)" | 제9조⑦ API 확인 |
| 2 | 363 | 〃 | E | "4단계 — 피해자 보호 명령 신청(가정법원 또는 형사법원) — 제18조에 따른 피해자보호명령 피해자 직접 신청, 최대 2년" | "4단계 — 잠정조치 연장·추가 요청(법원 결정) — 두 차례 각 3개월 연장(제9조⑦). 피해자보호명령(제17조의6)은 2027-04-22 시행 예정이라 현재 이용 불가" | 17조의6 (제18조는 벌칙 조문 — 오기) |
| 3 | 363 | 〃 | E | CTA "잠정조치와 피해자보호명령 중 무엇이 더 유효한지" | "긴급응급조치와 잠정조치 중 무엇부터 요청할지" | 〃 |
| 4 | 368 | 〃 | E | "피해자가 직접 법원에 피해자보호명령을 신청할 수 있습니다(제18조). 경찰이 소극적이면 법원에 직접 신청" | "피해자가 법원에 직접 보호명령을 신청할 수 있다고 오해 — 제17조의6 은 2027-04-22 시행 예정… 지금은 긴급응급조치(제4조)·잠정조치 청구(제9조) 요청, 소극적이면 182·검찰에 잠정조치 청구 요청" | 〃 |
| 5 | 368 | 〃 | E | blockquote "잠정조치·피해자보호명령 결정 후 어기면 2년/2천만원 추가 부과(제20조)" | "접근 금지·전기통신 접근 금지 잠정조치 결정 후 어기면 2년/2천만원에 해당할 소지(제20조 제2항)" | 제20조② API 확인 |
| 6 | 373 | 〃 | E | 법률구조공단 "고소장 작성·피해자보호명령 신청 법률 지원" | "고소장 작성·잠정조치 요청 서류 법률 지원" | 17조의6 |

## web/src/data/spoke/spokes-batch51-defame-jeonse-stalking.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 119 | defamation/defamation-livestream-broadcast-criminal | C-② | 70조② 7년·5,000만원 가중 | 7년·자격정지 10년·7,000만원 가중(…그 전 행위는 5,000만원) | 70조② |

## web/src/data/spoke/spokes-batch52-inheritance-defamation.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 291 | defamation/defamation-livestream-realtime-defamation-victim | C-①+② | "제1항(사실) 3년/2천만원, 제2항(허위) 7년/5천만원" | "제1항(사실) 3년/3천만원, 제2항(허위) 7년/자격정지 10년/7천만원(…그 전 행위는 5천만원)" | 70조①② |
| 2 | 374 | defamation/defamation-youtube-comment-doxxing-accused | C-① | 제1항 3년 / 2천만원 | 3년 / 3천만원 | 70조① |
| 3 | 374 | 〃 | C-② | 제2항 7년 / 5천만원 | 7년 / 자격정지 10년 / 7천만원(…그 전 행위는 5천만원) | 70조② |

## web/src/data/spoke/spokes-batch53-inheritance-defamation.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 291 | defamation/defamation-coworker-spread-victim | C-①+② | 사내 메신저 "사실 3년/2천만원, 허위 7년/5천만원" | "사실 3년/3천만원, 허위 7년/자격정지 10년/7천만원(…그 전 행위는 5천만원)" | 70조①② |
| 2 | 457 | defamation/defamation-private-chat-leak-accused | C-①+② | "사실 적시 3년/2천만원, 허위 7년/5천만원" | "사실 적시 3년/3천만원, 허위 7년/자격정지 10년/7천만원(…그 전 행위는 5천만원)" | 70조①② (같은 줄 제49조 5년/5천만은 제71조 벌칙으로 정답, 유지) |

## web/src/data/spoke/spokes-batch54-inheritance-defamation.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 286 | defamation/defamation-youtube-comment-victim-complaint | C-①+② | intro "사실 적시 3년/2천만원, 허위 적시 7년/5천만원" | "3년/3천만원, 7년/자격정지 10년/7천만원(…그 전 행위는 5천만원)" | 70조①② |
| 2 | 291 | 〃 | C-① | 제1항 3년/2천만원 | 3년/3천만원 | 70조① |
| 3 | 291 | 〃 | C-② | 제2항 7년/5천만원 | 7년/자격정지 10년/7천만원(…그 전 행위는 5천만원) | 70조② |
| 4 | 457 | defamation/defamation-school-rumor-online-takedown | 유지 | 위자료 사례 300~1,500만원 | (유지, allow) | 법정형 아님 |

## web/src/data/spoke/spokes-batch55-defamation.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 112 | defamation/defamation-youtube-comment-truth-defense | 유지 | 307조① 500만원 / 70조① 3천만원 | (유지, allow) | 정답 |
| 2 | 117 | 〃 | 유지 | 70조① 3년·3천만원 | (유지, allow) | 정답 |
| 3 | 132 | 〃 | C-② | "1항 5배 형량(7년·5천만원)" | "법정형이 크게 상향(7년 이하·자격정지 10년 이하·7천만원 이하; 2026. 7. 7. 시행 개정, 그 전 행위는 5천만원)" | 70조② ("5배" 수사도 부정확하여 제거) |
| 4 | 200 | defamation/defamation-tutor-parent-groupchat-insult-victim | 유지 | 70조 "사실 3년, 허위 7년" 연수만 | (유지, allow) | 정답 |

## web/src/data/spoke/spokes-batch7-part2.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 129 | defamation/fact-vs-false-defamation | 유지 | 307조 500만/1,000만, 70조 조문만 | (유지, allow; reviewedAt 스포크, L139·L166 은 이미 7,000만 정정됨) | 정답 |

## web/src/data/spoke/spokes-batch8-part2.ts
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 148 | defamation/anonymous-poster-identification | C-② | 허위사실 적시 7년/5,000만 원 | 7년/자격정지 10년/7,000만 원(…그 전 행위는 5,000만 원) | 70조② |

## web/src/data/rich-hub-guides.ts (sources 필드 없음 — 근거는 여기 기록)
| # | line | domain/slug | 유형 | 변경 전 | 변경 후 | 근거 |
|---|---|---|---|---|---|---|
| 1 | 982 | hub/defamation | 유지 | 307조 500만/1천만, 70조 "사실적시 3년 이하, 허위사실적시 7년 이하의 징역" | (유지, allow) | 70조 연수 정답, 벌금 수치 없음 |
| 2 | 1870 | hub/wage | A2 | "제36조·제43조 위반… 3년 이하 징역 또는 3천만원 이하 벌금" | "근로기준법 제107조 제1항에 따라 5년 이하 징역 또는 5천만원 이하 벌금에 처해질 수 있습니다(2026. 10. 8. 시행 개정법; 그 전 행위는 구 제109조에 따라 3년/3천만원)" | 근기법 제107조① (법률 21533, MST 285279, efYd 20261008) `https://www.law.go.kr/법령/근로기준법/제107조`, 구법 `https://www.law.go.kr/법령/근로기준법/(21857,20260804)/제109조` |

## 그룹 요약
- 파일 21 (TSV 20 + rich-hub-guides.ts) 중 **수정 파일 20**, 수정 없음 2 (spokes-batch10-part1.ts, spokes-batch7-part2.ts — 유지만)
- 수정 문장(표 행 기준) **45** — C-② 19 · C-① 3 · C-①+② 4 · C-혼동 1 · E 17 (제목 1·meta.description 1·타임라인 2·FAQ 질문/답 3·본문·CTA·사례 등; 부수 정정인 잠정조치 기간 3개월 2건 포함) · A2 1(허브)
- 유지(allow_group3.txt) **11줄** — 형법 307조 500만/1,000만·판결 선고형·위자료/합의금 범위 등 법정형이 아닌 수치
- 미확인 **0**
- sources 추가 스포크 **23** (정통망법 2항목 ×20, 스토킹 3항목 ×3). 허브 1건은 sources 필드 없음 → 위 표에 근거 기록
- 자가검증: `scan_legal.py --allow allow_group3.txt` 잔존 **0** (allow 없이는 11, 전부 유지 판정) · `verify_routes.py` 에러 0 · `grep -c "slug: '"` 21개 파일 전후 동일 (defamation 13, batch10-part1 5, batch10-part2 5, batch102 10, batch11 5, batch12-16to20 4, batch12-21to25 3, batch139 10, batch15 7, batch16 5, batch43 7, batch47-defame 5, batch47-misc 5, batch51 7, batch52 6, batch53 6, batch54 6, batch55 3, batch7-part2 2, batch8-part2 2, rich-hub 715)
- 참고(수정 안 함, 범위 밖): spokes-batch10-part2 `stalking-victim-checklist` 체크 2 가 긴급응급조치를 "제3조"로 적음(현행 제4조) · FAQ "흉기 또는 보호조치 위반 시 5년/5천만"은 제18조② 흉기만 해당. 스토킹 §1-E 범위 밖이라 그대로 두고 기록만 함.
