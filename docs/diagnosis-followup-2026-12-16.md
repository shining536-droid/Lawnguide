# 무료진단 후속 19개 분야 검토 기록

2026년 12월 16일 기준. [앞서 검토한 13개 분야](diagnosis-priority-2026-12-16.md)에 이어 기준 커밋 `31a8c80`의 나머지 19개 진단을 점검했다. 법률 검토에서는 결과를 바꿀 수 있는 요건·기한·금액과 이용자 입장을 우선했다. 실제 이용자 정보 없이 선택지로 만든 사례를 사용했다.

## 기존 미분류 158건을 다시 입력한 결과

기존 문항과 분기 조건으로 미분류였던 답변을 복원해 수정된 결과 선택 함수에 넣었다. **158건 모두** 구체적인 결과에 도달했고 첫 행동 두 가지 이상, 근거, 공공기관 연결, 준비 목록을 확인했다. 문항이 바뀌어 현재는 묻지 않는 답변도 재현에 포함했다.

| 기존 경로 | 건수 | 바뀐 결과 |
| --- | ---: | --- |
| 이웃 간 분쟁 | 30 | 반려동물·일조·누수·악취·그 밖의 조정 상담으로 각 6건을 나눴다. 건강 피해 응답은 진료를 우선한다. |
| 산재 종합 / 산재 신청 | 8 + 8 | 과로·스트레스 관련 업무량 변화와 발병 시점을 정리한다. 같은 질문을 쓰는 두 진입 경로를 기존 집계대로 각각 셌다. |
| 산재 급여 | 96 | 미신청 32건은 청구 준비, 심사 중 32건은 보완 요청 확인, 승인 32건은 결정·지급 내역 대조로 연결했다. |
| 실업급여 | 16 | 이직 사유가 기타일 때 이직확인서와 실제 퇴직 경위를 대조하도록 했다. |

같은 기준본에서 일반 안내(`TYPE_OK`)로 끝났던 19개 분야 내 56건도 재입력했다. 56건 모두 상황별 결과에 도달했다. 수정 과정에서 별도로 발견한 22개는 중간 버전의 분기 수여서 합산하지 않았다. 빈 입력과 결과 설정 누락에는 추가 확인 상태를 유지한다.

## 분야별 변경과 확인 근거

단계형은 결과 선택에 쓰이는 답변과 다음 문항이 같은 경로를 묶었다. 대화형은 세부 유형별 사실 확인 선택지에 ‘잘 모르겠어요’를 포함한 조합 수다. 산재 종합은 산재 신청의 단계형을 공유하고 별도 대화형 설정이 없다.

| 분야 | 단계형 분기 | 대화형 유형 / 조합 | 검토 내용과 변경 | 주요 근거 |
| --- | ---: | ---: | --- | --- |
| 주택임대차 | 405 | 11 / 8,980 | 임차권등기 신청과 완료를 구분했다. 이사 전 등기 확인, 실거주를 이유로 한 갱신 거절과 보증금 반환소송 특례를 점검했다. | [주택임대차보호법 제3조의3](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1018966763) · [제13조](https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&joNo=0013&lsiSeq=276291&urlMode=lsScJoRltInfoR) · [대법원 2022다279795](https://law.go.kr/precInfoP.do?precSeq=238197) |
| 전세사기 피해 | 675 | 9 / 10,320 | 피해자 결정 신청과 경매 유예를 구별했다. 경매와 주거 위기가 겹치면 배당요구 종기와 긴급 주거지원을 함께 안내한다. | [전세사기피해자법 제12조](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1031262619) · [제17조](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1031261833) |
| 상가건물 임대차 | 60 | 12 / 944 | 환산보증금과 적용 범위를 묻는다. 권리금 회수 방해 시 종료일부터 3년의 시효와 신규 임차인 주선이 어려운 예외를 구별한다. | [상가임대차법 제2조](https://www.law.go.kr/lsInfoP.do?lsiSeq=279651) · [제10조의4](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1031458273) · [대법원 2018다284226](https://www.law.go.kr/LSW/precInfoP.do?evtNo=2018%EB%8B%A4284226) |
| 퇴직급여 | 15 | 5 / 180 | 계속근로 1년, 4주 평균 주 소정근로 15시간, 퇴직금 지급사유 발생일부터 14일과 연장 합의를 구별한다. | [근로자퇴직급여 보장법 제4조](https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B7%BC%EB%A1%9C%EC%9E%90%ED%87%B4%EC%A7%81%EA%B8%89%EC%97%AC%EB%B3%B4%EC%9E%A5%EB%B2%95&joNo=000400&mode=10) · [제9조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032588807) |
| 해고 | 240 | 10 / 855 | 상시 근로자 수와 해고예고 예외를 확인한다. 노동위원회 구제신청의 3개월과 계약갱신 기대권을 구분한다. | [근로기준법 제26조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1035360937) · [제28조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1029729049) · [시행령 별표 1](https://www.law.go.kr/flDownload.do?bylClsCd=110201&flSeq=172292951#page=1) · [대법원 2007두1729](https://www.law.go.kr/%ED%8C%90%EB%A1%80/%282007%EB%91%901729%29) |
| 소액사건재판 | 90 | 5 / 720 | 제소 당시 소가 3,000만원 이하인지 묻고 초과 시 일반 민사소송을 안내한다. 지급명령의 금액 기준과 송달 후 이의기간을 구별한다. | [소액사건심판규칙 제1조의2](https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EC%86%8C%EC%95%A1%EC%82%AC%EA%B1%B4%EC%8B%AC%ED%8C%90%EA%B7%9C%EC%B9%99&joNo=000102&mode=10) · [민사소송법 제470조](https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EB%AF%BC%EC%82%AC%EC%86%8C%EC%86%A1%EB%B2%95&joNo=047000&mode=10) |
| 개인파산 | 400 | 5 / 1,200 | 신청·선고·면책을 구별하고 압류 중인 경우 법원 문서와 대응 기한을 먼저 확인한다. 세금과 양육비 등은 따로 분류한다. | [채무자회생법 제566조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1033090089) |
| 양육비 | 60 | 5 / 15,000 | 구두 합의와 집행권원을 구별한다. 정기금 집행권원, 정당한 이유 없는 2회 이상 미지급, 급여 지급처를 확인한다. 과거 양육비는 별도로 검토한다. | [가사소송법 제63조의2](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1031195459) · [대법원 2018스724](https://www.law.go.kr/LSW/precInfoP.do?precSeq=241015) |
| 이웃 간 분쟁 | 28 | 6 / 288 | 공동주택 층간소음에는 관리주체 중재를, 누수에는 원인 조사, 악취에는 환경 부서 문의를 안내한다. | [공동주택관리법 제20조](https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EA%B3%B5%EB%8F%99%EC%A3%BC%ED%83%9D%EA%B4%80%EB%A6%AC%EB%B2%95&joNo=002000&mode=10) |
| 부동산 매매 | 42 | 12 / 702 | 하자담보책임의 권리행사기간은 매수인이 하자를 안 날부터 원칙적으로 6개월이다. 계약금 해제는 특약과 이행 착수를 먼저 본다. | [민법 제580조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1026990941) · [제582조](https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EB%AF%BC%EB%B2%95&joNo=058200&mode=10) · [제565조](https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&joNo=0565&lsiSeq=284415&urlMode=lsScJoRltInfoR) |
| 산재 종합 | 96 | — | 사업주 신고와 본인 신청을 구분하고 사망 응답은 유족급여로 연결한다. | [고용노동부 안내](https://www.moel.go.kr/news/enews/explain/enewsView.do?news_seq=15484) · [산재보험법 제112조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1026634377) |
| 산재 신청 | 96 | 5 / 180 | 과로·스트레스 관련 근무 기록과 발병 시점을 확인한다. 사업주가 거절해도 직접 신청할 수 있음을 알린다. | [산재보험법 제37조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1031638957) · [고용노동부 안내](https://www.moel.go.kr/news/enews/explain/enewsView.do?news_seq=15484) |
| 산재 급여 | 198 | 6 / 360 | 신청 상태를 먼저 확인한다. 보험급여 결정을 안 날부터 심사청구 90일과 재심사, 급여별 소멸시효를 구분한다. | [산재보험법 제103조](https://www.law.go.kr/LSW/lsLinkProc.do?chrClsCd=010202&joNo=010300002&lsClsCd=OL&lsId=003793&mode=3&print=print) · [제106조](https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%EC%82%B0%EC%97%85%EC%9E%AC%ED%95%B4%EB%B3%B4%EC%83%81%EB%B3%B4%ED%97%98%EB%B2%95&joNo=010600&mode=10) · [제112조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1026634377) |
| 실업급여 | 60 | 5 / 225 | 일반 근로자의 피보험 단위기간과 단순 가입 기간을 구별한다. 이직일 다음 날부터 원칙적으로 12개월은 급여를 받을 수 있는 기간으로 표시한다. | [고용보험법 제40·41조](https://www.law.go.kr/LSW/lsPdfPrint.do?ancYnChk=0&bylChaChk=N&efGubun=Y&efYd=20260918&joAllCheck=Y&joEfOutPutYn=on&lsiSeq=284449&mokChaChk=N#page=12) · [제48조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1029336825) · [시행규칙 별표 2](https://www.law.go.kr/flDownload.do?flSeq=164071441#page=1) |
| 성희롱 | 48 | 8 / 10,240 | 직장 내 성희롱 인지 시 조사와 신고자 보호, 조사 대상자의 소명 준비를 분리한다. | [남녀고용평등법 제14조](https://www.law.go.kr/LSW/lsInfoP.do?lsId=000130) |
| 음주운전 | 12 | 9 / 17,355 | 측정 거부와 재범 요건을 구별한다. 형 확정일과 면허 처분에 대한 행정심판 기한을 따로 확인한다. | [도로교통법 제148조의2](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032387657) · [제142조](https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&joNo=0142&lsiSeq=281875&urlMode=lsScJoRltInfoR) · [행정심판법 제27조](https://www.law.go.kr/lsInfoP.do?lsId=001363) |
| 교통사고 | 15 | 12 / 2,808 | 사망 시 유족에게 맞는 자료를 안내한다. 보험 가입만으로 형사절차 종료를 예측하지 않도록 예외를 표시한다. | [교통사고처리 특례법 제4조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1028651535) |
| 마약범죄 | 16 | 8 / 8,475 | 체포·구속된 피의자의 적부심사와 기소 후 구속 피고인의 보석을 구분한다. | [형사소송법 제214조의2](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1016047009) · [제94조](https://www.law.go.kr/LSW/lsLinkProc.do?lsNm=%ED%98%95%EC%82%AC%EC%86%8C%EC%86%A1%EB%B2%95&joNo=009400&mode=10) |
| 성매매 | 24 | 9 / 2,300 | 감금·강요 등 위험에는 안전 확보와 신고를 먼저 표시한다. 법률상 성매매피해자의 보호 규정을 혐의자 안내와 구분한다. | [성매매처벌법 제6조](https://www.law.go.kr/LSW/lsInfoP.do?lsId=009643) · [여성긴급전화 1366](https://www.mogef.go.kr/sp/hrp/sp_hrp_f002.do) |
| **합계** | **2,580** | **142 / 81,132** | **19개 분야의 완주 경로에서 미분류 및 일반 안내 0건** | |

## 어떻게 검사했나

- 단계형은 실제 문항을 끝까지 따라가며 분기 조건과 다음 질문으로 구분했다. 전체 32개 분야 4,567개 분기에서 `UNRESOLVED`는 0건이다. 질문 생략과 분기 조건 정리로 묶음이 바뀌었으므로 이전의 5,581개와 차감해 개선 건수를 계산하지 않았다.
- 대화형은 전체 277개 세부 유형, 205,693개 답변 조합에 대해 요약과 행동 목록을 검사했다. 확인된 답변이 있는 경우 세부 유형마다 서로 다른 행동 목록이 두 가지 이상 나왔다. 모든 답이 미정이면 추가 확인 상태를 유지한다.
- 전체 검사 중 이전 검토 범위의 사기 피해 진단에서 행동 목록이 비는 1,495개 조합도 발견했다. 피싱 긴급 안내는 유지하고, 신고 여부를 알 수 없을 때 현금·카드·가상화폐 등 거래 방식에 맞는 기록을 정리하도록 보완했다. 재검사에서 빈 목록은 0건이다.
- [기존 158건 및 19개 분야 결과 검사](../web/src/lib/__tests__/diagnosis-followup.test.ts)와 [대화형 조합 및 화면 검사](../web/src/lib/__tests__/diagnosis-routing.test.tsx)를 포함해 자동 테스트 473개가 통과했다. TypeScript 검사, 법률 인용 규칙 검사 907개 파일 및 운영용 빌드 검사 26개도 통과했다. 광고 테스트에서 jsdom의 페이지 이동 미지원 경고가 발생했다.
- 로컬 운영용 빌드에서 단계형 26건, 대화형 10건을 Chromium 390px와 1366px로 각각 실행했다. 72건 모두 결과에 도달했다. 화면과 인쇄 모드에서 필수·금지 문구를 검사했고 화면의 가로 넘침과 페이지 예외는 없었다. 실제 기기와 PDF 페이지 나눔은 확인하지 않았다.

저장소 루트에서 `npm --prefix web run test`, `npm --prefix web run typecheck`, `npm --prefix web run verify:prod`로 자동 검사와 운영용 빌드를 다시 실행할 수 있다. 브라우저 72건은 별도로 실행했다.

## 검토 범위와 남은 확인 사항

분기 검사는 문답이 결과로 이어지는지, 조합 검사는 다음 행동이 비거나 고정되는지를 점검한다. 법률 인용 자동 검사는 지정한 규칙에 맞는지 검사한다. 이 수치로 모든 조합의 법적 판단이나 사건별 기산점이 정확하다고 보증할 수 없다.

- 계약·갱신 시점에 따른 경과 규정, 산재 급여별 시효의 기산점과 중단 사유, 특수 고용형태별 수급 요건은 실제 사례와 서류를 바탕으로 추가 검토할 항목이다.
- 공용 가이드와 별도 해설 기사 전체의 문구는 이번 무료진단 검토 범위에서 제외했다. 특히 실업급여 해설에서 ‘가입 기간’으로 단순화한 표현은 피보험 단위기간과 구분해 후속 점검할 필요가 있다.

## 기본 안내 34개 분기 후속 검토

같은 날 `fd7ad5f`를 기준으로 앞선 13개 분야에 남은 기본 확인 34건을 재현했다. 임금 1건, 개인회생 20건, 상속 4건, 이혼 9건을 아래 12개 결과로 나눴다. 결과마다 행동 목록과 준비 자료, 공공기관 연락처 및 법적 근거를 제공한다.

| 분야 | 재현한 답변과 변경 사항 | 확인 근거 |
| --- | --- | --- |
| 임금 1건 | 두 질문 모두 기타일 때 월별 공제 후 금액과 입금액을 대조한다. 진정을 냈으면 접수번호와 보완 요청, 자료가 없으면 근무표·업무 지시 기록을 확인한다. | [근로기준법 제43조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1027161983) · [제48조](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1025590421) · [제49조](https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&joNo=0049&lsiSeq=285279&urlMode=lsScJoRltInfoR) |
| 개인회생 20건 | 채무액 조합 5개에 추심 여부와 소득 형태를 적용했다. 추심 기록과 중지·금지명령 검토, 생활비 정리, 정기·불규칙 소득의 증빙을 구분했다. 액수 미상은 한도 이내로 처리하지 않는다. | [채무자회생법 제579조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1028273655) · [제589조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1028276157) · [제593조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1028276163) |
| 상속 4건 | 상속인 1명으로 응답한 경우에도 상속인 범위를 재확인한다. 빚과 유언의 존재가 각각 미확인인지에 따라 조회와 검인, 재산 이전 준비를 구분한다. 사망 사실과 자신이 상속인이 된 사실을 모두 알게 된 시점을 확인한다. | [민법 제1000조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1032404345) · [제1003조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1026990683) · [제1019조](https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1026990709) · [제1026조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1032404537) · [제1091조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1031196011) · [대법원 2003다43681](https://www.law.go.kr/LSW/precInfoP.do?evtNo=2003%EB%8B%A443681&mode=0) |
| 이혼 9건 | 이혼 의사에 합의했고 미성년 자녀가 없을 때 재판·조정·절차 미정으로 구분한다. 안전 문항에 모름 또는 보류를 고른 경우에는 위험을 단정하지 않고 조건부 안전 안내를 먼저 표시한다. | [민법 제836조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1026221191) · [제840조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1026990035) · [가사소송법 제50조](https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&joNo=0050&lsiSeq=265309&urlMode=lsScJoRltInfoR) · [제59조](https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&joNo=0059&lsiSeq=265309&urlMode=lsScJoRltInfoR) |

### 합본 검사

- 이전에 미분류였던 158건, 19개 분야의 일반 안내 56건, 위 34건을 다시 입력했다. 248건 모두 구체적인 결과와 두 가지 이상의 행동을 제공했다.
- 전체 32개 분야에서 끝까지 답한 4,567개 분기에 미분류와 기본 안내가 남지 않았다. 문항 누락이나 결과 설정 오류에는 추가 확인 상태를 유지한다.
- 대화형 277개 유형의 205,693개 답변 조합에서 빈 요약이나 빈 행동 목록이 없었다. 자동 테스트 528개와 TypeScript 검사가 통과했다.
