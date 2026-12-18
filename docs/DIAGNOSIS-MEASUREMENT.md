# 무료진단 리포트 측정 기준

2026-12-18 운영 반영분부터 두 진단의 리포트에 같은 기준을 적용한다.

| 이벤트 | 기록하는 순간 | action_location |
| --- | --- | --- |
| diagnosis_report_preview | 요약 미리보기 대화상자를 열었을 때 | result |
| diagnosis_report_copy | 미리보기에서 요약을 클립보드에 썼을 때 | preview |
| diagnosis_questions_copy | 상담 질문을 클립보드에 썼을 때 | result |
| diagnosis_print_request | 사용자가 저장·인쇄를 요청했을 때 | result, preview, bottom, share, fallback |
| diagnosis_guide_click | 추천 글·분야 목록·공식 지원 안내 링크를 눌렀을 때 | result, preview |

`entry_surface`는 대화형에서 `chat_route`, 단계형에서 `diagnosis_route`다.
`bottom`은 하단 버튼, `share`는 단계형 공유 영역의 저장 버튼, `fallback`은 미리보기 미지원 시 인쇄를 여는 경우다.
인쇄물에 포함된 링크를 PDF 뷰어에서 연 행동은 집계하지 않는다.
복사가 차단되거나 사용자가 직접 선택해 복사하면 자동 복사 성공으로 기록하지 않는다.
`diagnosis_share`는 진단 페이지 링크를 복사한 횟수로 요약 복사와 분리한다.

## 지표 해석

- 첫 답변은 대화형 `chat_first_answer`, 단계형 `situation_start`다. 완료는 각각 `chat_complete`, `situation_complete`다. 대화형 `chat_start`는 화면에 진입한 경우도 포함한다.
- 완료 후 이용률을 볼 때 같은 경로의 완료 세션 중 해당 행동까지 이어진 세션의 비율을 사용한다. 같은 사람이 버튼을 여러 번 누르면 행동 수는 늘어난다. 단순 이벤트 수의 비율을 이용자 전환율로 표시하지 않는다.
- 과거 `diagnosis_save`는 대화형 인쇄창 종료를 셌다. 새 인쇄 요청 수와 합산하지 않는다. 둘 다 파일 저장 완료 여부를 알 수 없다.
- 광고 노출과 전화·카카오톡·홈페이지 클릭은 [광고 측정 기준](ads/11_GUIDE_AD_MEASUREMENT.md)으로 분리한다. 연락 클릭으로 상담 성사 여부를 알 수 없다.

## 수집 범위와 확인 방법

새 이벤트의 앱 매개변수는 `entry_surface`와 `action_location` 두 개다. 답변, 결과 코드, 위험도, 자료명, 추천 목적지, 복사한 내용을 넣지 않는다.
기존 시작과 완료 이벤트는 공개 분야를 기록한다. 기본 페이지 주소와 제목으로도 분야를 파악할 수 있다. GA4 자체의 세션·브라우저 식별 정보가 포함될 수 있다.
진단 첫 진입 시 과거 답변 쿼리를 제거하고 대화형의 유효한 분야 하나만 유지한다. 이전 페이지 정보에서 쿼리와 조각 식별자를 제거하고 외부 출처는 사이트까지만 남긴다.
첫 페이지 URL과 자동 수집 항목도 [Google 페이지 조회 안내](https://developers.google.com/analytics/devguides/collection/ga4/views) 및 [개인 식별 정보 보호 안내](https://support.google.com/analytics/answer/6366371)에 따라 확인한다.

1. 브라우저에서 가상 입력을 사용한다. 대량 검사 중에는 분석 요청을 가로채 외부 전송을 차단한다.
2. GA4 요청의 주소와 본문을 함께 검사한다. 최초 진입, 완료, 선택한 자료 수정, 미리보기, 복사 성공·실패, 링크 이동과 각 인쇄 진입점을 구분한다.
3. 배포 후 운영에서 제한된 표본만 사용한다. Google 수집 서버 응답과 실시간 보고서의 이벤트별 수신을 각각 확인한다. 검증 시각과 표본 수를 남겨 실제 이용 성과와 구분한다.
