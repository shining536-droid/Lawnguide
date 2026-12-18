import type { DocumentItem, ResultEntry } from './domains-client';

export type GuideLink = readonly [href: string, title: string];
export type ConsultContext = {
  domain: string;
  role?: string;
  subtype?: string;
  answers: Record<string, string>;
  result: ResultEntry;
  safety?: boolean;
};

type Focus = { question: string; priority: RegExp; guide?: GuideLink };
const focus = (question: string, priority: RegExp, guide?: GuideLink): Focus => ({ question, priority, guide });
const neutral = focus('제 상황에서 먼저 확인할 사실과 상담할 분야는 무엇인가요?', /일지|경위|문서/);

// 후보를 전체 글에서 무작위로 고르지 않는다. 인덱스와의 일치는 테스트에서 검사한다.
// 적합한 글이 없는 입장은 해당 분야의 목차만 보여 준다.
function selectFocus({ domain, role, subtype, result, answers: a, safety }: ConsultContext): Focus {
  const key = subtype ?? result.type_id.replace(/^TYPE_(PT_)?/, '').toLowerCase().replace(/_/g, '-');
  const matches = (...ids: string[]) => ids.includes(key);
  const denied = role === 'falsely_accused' || a.perspective === '사실과다름' || matches('falsely-accused');
  const defending = denied || role === 'offender' || a.perspective === '혐의' || key.startsWith('suspect');
  if (result.type_id === 'UNRESOLVED' || role === '_dont_know' || subtype === '_dont_know') return neutral;
  switch (domain) {
    case 'jeonse':
      if (role === 'landlord') {
        if (matches('rent-arrears')) return focus('미납 월세와 관리비, 일부 납부액을 어떻게 구분해서 정산하나요?', /차임|월세|입금|납부/);
        if (matches('restoration', 'deposit-deduction')) return focus('입주 전후의 상태를 비교할 때 임차인과 비용을 나누는 기준은 무엇인가요?', /견적|사진|영수증/);
        return focus('임대인으로서 계약 종료 통지와 보증금 반환, 인도 일정을 어떻게 맞춰야 하나요?', /통지|내용증명|계약서/);
      }
      if (matches('repair')) return focus('수선 요청 내역과 비용 부담을 확인하려면 어떤 기록이 필요한가요?', /견적|사진|수리/);
      if (matches('renewal-refusal','renewal')) return focus('갱신 요청일과 거절 사유에 따라 어떤 대응이 가능한가요?', /갱신|문자|계약서/, ['/guide/jeonse/lease-renewal-rejection', '전세 계약 갱신 거절당했을 때 대응 방법']);
      if (matches('fraud')) return focus('보증금 회수와 피해 지원을 위해 무엇부터 확인할까요?', /등기|계약서/, ['/guide/jeonse-fraud/jeonse-fraud-first-check', '전세사기 의심될 때 가장 먼저 확인할 것']);
      if (matches('auction')) return focus('경매 통지서에서 제 순위와 배당 일정을 어떻게 확인하나요?', /경매|등기|확정일자/, ['/guide/real-estate-auction/distribution-priority-and-claim', '경매 배당 순위와 배당요구 방법']);
      if (matches('unreachable') || a['landlord-contact']==='연락 두절') return focus('임대인에게 연락이 닿지 않으면 계약 종료 의사를 어떻게 남기나요?', /내용증명|반송|문자/, ['/guide/jeonse/landlord-unreachable-deposit', '임대인 연락두절 보증금 반환']);
      if (matches('unregistered')) return focus('전입신고와 실제 입주 시점에 따라 보증금 보호 범위가 어떻게 달라지나요?', /전입|확정일자/, ['/guide/jeonse/no-registration-deposit-protection', '전입신고 안 했을 때 보증금 보호 방법']);
      return focus('보증금을 받기 전에 이사해야 한다면 먼저 무엇을 확인하나요?', /계약서|등기/, ['/guide/jeonse/deposit-return-process', '보증금 못 받았을 때 해결 순서']);
    case 'jeonse-fraud':
      if (role === 'landlord') return focus('임대인으로서 계약 당시 설명한 내용과 반환 내역 중 어떤 사실을 소명해야 하나요?', /고지|반환|계약서/);
      if (matches('auction') || a.auction_status==='경매진행중') return focus('배당요구 일정과 보증금 회수 순위를 어떤 서류로 확인할 수 있나요?', /경매|등기|확정일자/, ['/guide/jeonse-fraud/jeonse-fraud-auction-bidding-guide', '전세사기 경매 배당 절차와 우선변제 방법']);
      if (matches('shell-jeonse')) return focus('계약 당시 주택 가격과 선순위 채권을 어떻게 비교해야 하나요?', /등기|시세/, ['/guide/jeonse-fraud/shell-jeonse-check-response', '깡통전세 확인하는 방법과 대처법']);
      if (matches('double-contract')) return focus('계약서 사이의 차이와 실제 입금처를 어떻게 입증할까요?', /계약서|이체/, ['/guide/jeonse-fraud/jeonse-fraud-dual-contract-track', '이중계약 전세사기 보증금']);
      if (matches('fraud-report','emergency','housing') || a['special-law']==='신청 완료') return focus('피해 지원 신청에 더 필요한 자료와 긴급 주거 지원을 함께 확인할 수 있나요?', /접수|결정|신청/, ['/guide/jeonse-fraud/jeonse-fraud-victim-recognition-process', '전세사기 피해자 인정 신청 절차와 필요 서류']);
      return focus('보증금 회수와 피해자 인정 신청을 각각 어떻게 준비하나요?', /계약서|등기/, ['/guide/jeonse-fraud/jeonse-fraud-victim-application-docs', '전세사기 피해자 인정 신청 전 준비 서류']);
    case 'sangga':
      if (role === 'landlord') {
        if (matches('key-money')) return focus('임대인이 새 임차인과의 계약을 거절할 때 어떤 문제가 생길 수 있나요?', /권리금|계약서/, ['/guide/sangga/commercial-lease-premium-landlord-liability', '상가 권리금 회수 방해 손해배상']);
        if (matches('deposit-return')) return focus('공제할 항목과 원상복구 비용의 근거를 임차인에게 어떻게 설명할까요?', /견적|공제/, ['/guide/sangga/commercial-lease-restoration-obligation', '상가 원상복구 의무 범위 비용']);
        return focus('임대인의 계약 해지나 갱신 거절에 필요한 사유와 통지 자료는 무엇인가요?', /계약서|독촉|최고|통지/, ['/guide/sangga/commercial-lease-termination-procedure', '상가임대차 계약 해지 절차 총정리']);
      }
      if (matches('premium','key-money-recovery')) return focus('새 임차인을 소개한 기록으로 권리금 회수 기회를 어떻게 설명하나요?', /권리금|문자/, ['/guide/sangga/commercial-lease-key-money', '상가 권리금 못 받았을 때 대응 방법']);
      if (matches('renewal','renewal-refusal')) return focus('최초 계약일과 갱신 내역에 따라 갱신 요구가 가능한가요?', /갱신|계약서/, ['/guide/sangga/commercial-lease-renewal-rejection', '상가 계약 갱신 거절 시 대처법']);
      if (matches('rent','rent-increase')) return focus('인상 통지 내용과 환산보증금을 어떤 기준으로 검토하나요?', /계약서|통지/, ['/guide/sangga/commercial-rent-increase-notification', '상가 임대료 인상 통보 대응법']);
      if (matches('terminate','eviction-demand')) return focus('해지 통지를 받은 임차인이 확인할 기한과 서류는 무엇인가요?', /통지|계약서/, ['/guide/sangga/commercial-lease-termination-procedure', '상가임대차 계약 해지 절차 총정리']);
      return focus('점포를 인도하는 시점과 상가 보증금 정산은 어떻게 조율하나요?', /계약서|사업자/, ['/guide/sangga/commercial-deposit-return-process', '상가임대차 보증금 반환 절차']);
    case 'wage':
      if (matches('minimum','minimum-wage-violation')) return focus('최저임금과 비교할 때 어떤 수당과 근무시간을 포함하나요?', /급여|명세|근무/, ['/guide/wage/minimum-wage-violation-complaint', '최저임금 미달 급여 신고 방법과 차액 청구']);
      if (matches('allowance','unpaid-overtime')) return focus('출퇴근 기록이 빠진 날의 연장근로를 무엇으로 입증할 수 있나요?', /출퇴근|근무|기록/, ['/guide/wage/wage-overtime-unpaid-claim', '야근 수당 안 받았을 때 청구하는 법']);
      if (matches('post-resignation-unpaid')) return focus('퇴직 후 받지 못한 급여와 마지막 정산 내역을 어떻게 확인하나요?', /퇴직|급여/, ['/guide/wage/unpaid-salary-after-resignation', '퇴사 후 밀린 월급 받는 방법']);
      if (matches('reduction')) return focus('변경 전후 급여와 임금 삭감에 동의했는지를 어떤 자료로 확인하나요?', /계약서|명세/, ['/guide/wage/unpaid-wage-complaint-docs', '임금체불 신고 전에 준비할 서류']);
      return focus('지급일별로 받지 못한 임금과 청구 기한을 어떻게 계산하나요?', /명세|통장|입금/, ['/guide/wage/unpaid-wage-complaint-docs', '임금체불 신고 전에 준비할 서류']);
    case 'retirement':
      if (matches('pension','dc-db-conversion')) return focus('퇴직연금 유형과 전환 시점에 따라 어떤 지급 내역을 대조하나요?', /연금|납입/, ['/guide/retirement/retirement-dc-db-type-difference', '퇴직연금 DC DB형 차이 선택']);
      if (matches('interim','interim-settlement')) return focus('중간정산의 사유와 이후 근속기간은 어떻게 확인하나요?', /정산|근무/, ['/guide/retirement/retirement-interim-settlement-guide', '퇴직금 중간정산 조건과 신청 방법']);
      if (matches('unpaid','unpaid-severance','closed')) return focus('퇴직급여가 지급되지 않았을 때 회사와 지급기관에 각각 무엇을 요청하나요?', /퇴직|급여/, ['/guide/retirement/retirement-pay-complaint', '퇴직금 안 줄 때 신고하는 방법']);
      return focus('계속근로기간과 평균임금 산정에 어떤 기간과 수당이 들어가나요?', /근로|명세|산정/, ['/guide/retirement/retirement-pay-calculation', '퇴직금 계산 기준과 확인 방법']);
    case 'dismissal':
      if (role === 'employer') return focus('사용자로서 해고 사유와 절차, 서면 통지 중 어떤 부분을 점검해야 하나요?', /통지|규칙|징계/);
      if (matches('coerced','forced-resignation')) return focus('사직서 작성 경위와 회사의 퇴사 요구를 어떻게 설명해야 하나요?', /사직|대화/, ['/guide/dismissal/voluntary-resignation-vs-dismissal', '권고사직과 해고 차이점과 대응법']);
      if (matches('contract','contract-non-renewal')) return focus('재계약 관행과 갱신 약속은 어떤 자료로 확인할 수 있나요?', /계약|갱신/, ['/guide/dismissal/dismissal-fixed-term-non-renewal-remedy', '계약직 재계약 거부 부당해고']);
      if (matches('no-notice')) return focus('해고 예고일과 근무 종료일을 기준으로 어떤 청구를 검토할 수 있나요?', /통지|급여/, ['/guide/dismissal/dismissal-notice-pay', '해고예고수당 못 받았을 때 대처법']);
      return focus('사업장 규모와 해고 통지 시점을 고려할 때 가능한 구제 절차와 기한은 무엇인가요?', /해고|통지|근로계약/, ['/guide/dismissal/unfair-dismissal-first-steps', '부당해고 당했을 때 먼저 할 3가지']);
    case 'small-claims':
      if (a['fc-sc-p1'] === '3,000만원 초과' || a.claim_amount === '3000만원초과') return focus('제 청구 금액과 청구 내용에 맞는 민사 절차는 무엇인가요?', /계약|이체|차용/);
      if (matches('payment-order')) return focus('상대방의 주소와 이의 가능성을 고려하면 지급명령과 소송 중 어느 절차가 맞나요?', /차용|주소|계약/, ['/guide/small-claims/small-claims-vs-payment-order', '소액소송 vs 지급명령 어떤 게 유리한가']);
      if (matches('loan','loan-claim')) return focus('송금 내역과 대화로 빌려준 돈과 갚기로 한 날짜를 입증할 수 있나요?', /차용|이체|입금/, ['/guide/small-claims/lending-money-not-returned-lawsuit', '빌려준 돈 못 받았을 때 소액소송 하는 법']);
      if (matches('civil-suit')) return focus('청구 금액과 청구 내용에 맞는 재판 절차는 무엇인가요?', /계약|내역/);
      return focus('청구 원인과 금액을 어떤 순서로 설명하고 증빙을 붙이면 좋을까요?', /계약|영수|견적/, ['/guide/small-claims/small-claims-faq-guide', '소액소송 자주 묻는 질문과 절차 총정리']);
    case 'rehabilitation':
      if (matches('repayment-plan','budget-variable','budget-regular')) return focus('월별 소득 차이와 부양가족 생활비를 변제계획에 어떻게 반영하나요?', /소득|급여|지출/, ['/guide/rehabilitation/rehabilitation-payment-calculation', '개인회생 변제금 계산 기준']);
      if (matches('post-commencement')) return focus('개시 후 받은 법원 문서의 보완 사항과 제출일을 어떻게 확인하나요?', /결정|법원|계획/);
      if (matches('discharge')) return focus('변제 내역과 남은 채무를 기준으로 면책 신청 전에 무엇을 점검하나요?', /변제|납부|계획/);
      return focus('담보와 무담보 채무, 소득 여건을 볼 때 어떤 채무조정 절차를 검토하나요?', /채권|부채|소득/, ['/guide/rehabilitation/rehabilitation-pre-check', '개인회생 신청 전 확인할 것 5가지']);
    case 'bankruptcy':
      if (matches('asset-issue','high-asset')) return focus('보유 재산과 최근 처분 내역을 어떻게 소명해야 하나요?', /재산|등기|거래/, ['/guide/bankruptcy/disposing-assets-before-filing-denial', '개인파산 신청 전 재산 처분하면 면책 불허']);
      if (matches('discharge-hearing')) return focus('면책 심문에서 소득과 채무 발생 경위를 어떻게 설명하나요?', /소득|거래/, ['/guide/bankruptcy/discharge-hearing-procedure-preparation', '개인파산 면책심문 절차와 준비사항']);
      if (matches('debt-scope')) return focus('채무별로 면책 대상인지 확인하려면 무엇이 필요한가요?', /채권|채무/, ['/guide/bankruptcy/non-dischargeable-debts-after-bankruptcy', '파산 면책 안 되는 채무 종류']);
      return focus('현재 소득과 재산을 고려할 때 파산과 면책에서 각각 확인할 사항은 무엇인가요?', /채권|소득|재산/, ['/guide/bankruptcy/bankruptcy-to-discharge-process', '개인파산 신청에서 면책까지 전체 절차']);
    case 'inheritance':
      if (matches('renunciation')) return focus('제가 상속인이 된 사실을 안 날짜를 어떻게 확인하고 포기 기한을 계산하나요?', /가족|사망|기본증명/, ['/guide/inheritance/inheritance-renunciation-process', '상속 포기 기간과 절차']);
      if (matches('qualified-acceptance','debt','estate-debt-records')) return focus('뒤늦게 발견한 빚이 있다면 한정승인을 검토할 때 어떤 날짜와 자료가 필요한가요?', /채무|재산/, ['/guide/inheritance/limited-inheritance-acceptance', '상속 빚이 더 많을 때 한정승인 방법']);
      if (matches('forced-share')) return focus('생전 증여와 상속재산 중 유류분을 검토할 항목은 무엇인가요?', /증여|재산/, ['/guide/inheritance/inheritance-forced-share-lawsuit-guide', '유류분 청구 소송 준비와 계산 방법']);
      if (matches('inheritance-tax')) return focus('상속재산 평가와 세금 신고에 필요한 자료를 누구와 확인하나요?', /재산|세금/);
      if (key.includes('will')) return focus('유언의 형식과 원본 보관 상태를 어떻게 확인해야 하나요?', /유언|가족/, ['/guide/inheritance/inheritance-will-validity-dispute', '유언장 효력 다툼 대응 방법']);
      return focus('공동상속인과 상속재산 범위를 확인한 뒤 어떤 절차로 나눌 수 있나요?', /가족|재산/, ['/guide/inheritance/inheritance-family-dispute-mediation', '상속 분쟁 조정 vs 소송 비교']);

    case 'divorce':
      if (matches('false-violence') || a['false-claim-type']==='가정폭력 허위 주장') return focus('직접 접촉을 피하면서 다투는 사실과 보호조치 관련 문서를 어떻게 정리할까요?', /반박|경위|법원/, ['/guide/divorce/false-domestic-violence-report-defense', '허위 가정폭력 신고 대응']);
      if (denied || a.perspective==='false_claim' || matches('false-claim')) return focus('상대방의 주장에 답할 때 쟁점별로 어떤 반박 자료를 준비해야 하나요?', /반박|경위|법원/, matches('false-infidelity') ? ['/guide/divorce/divorce-false-adultery-accusation', '허위 불륜 주장 대응 방법'] : ['/guide/divorce/divorce-consultation-prep', '이혼 상담 전 준비할 서류 체크리스트']);
      if (safety || matches('domestic-violence','violence')) return focus('직접 만나지 않고 본인과 가족의 안전을 지키면서 상담과 절차를 진행할 수 있나요?', /보호|상담|신고/, ['/guide/divorce/domestic-violence-divorce-protection', '가정폭력 이혼 보호명령 절차']);
      if (role==='offender' || a.perspective==='respondent') return focus('이혼 요구에 답하기 전 합의할 부분과 다툴 부분을 어떻게 나누나요?', /법원|소장|혼인/, ['/guide/divorce/divorce-consultation-prep', '이혼 상담 전 준비할 서류 체크리스트']);
      if (matches('petitioner-children') || (a.children && a.children!=='없음' && a.children!=='모름')) return focus('자녀의 일상을 유지하려면 양육과 면접교섭에 관해 무엇을 정해야 하나요?', /자녀|양육|가족/, ['/guide/divorce/custody-agreement-prep', '양육권 합의 전 정리할 것']);
      if (matches('financial')) return focus('재산분할에 포함할 자산과 채무의 기준 시점은 언제인가요?', /재산|대출/, ['/guide/divorce/property-division-ratio', '재산분할 비율은 어떻게 정해지나요']);
      if (matches('infidelity')) return focus('이미 보유한 자료 중 적법하게 사용할 수 있는 범위는 어디까지인가요?', /혼인|대화/, ['/guide/divorce/spouse-affair-divorce-response', '배우자 외도 발견 시 이혼 대응법']);
      return focus('합의한 내용과 이견이 있는 쟁점을 기준으로 어떤 이혼 절차를 준비할까요?', /혼인|가족/, ['/guide/divorce/consensual-vs-trial-divorce', '협의이혼 vs 재판이혼 차이 총정리']);
    case 'child-support':
      if (matches('past-support')) return focus('지난 양육 기간에 지출한 비용 중 어떤 항목을 소명할 수 있나요?', /영수|지출|양육/, ['/guide/child-support/retroactive-child-support-claim', '과거 양육비 소급 청구 가능 여부']);
      if (matches('reduction-defense')) return focus('감액 요청에 답할 때 자녀의 지출과 부모의 소득 변화를 어떻게 보여 주나요?', /소득|비용|명세/, ['/guide/child-support/child-support-ex-unemployed-reduction-refuse', '양육비 감액 요구 거부']);
      if (matches('no-agree','no-agreement','no-title','check-title') || (a['agreement-type'] && a['agreement-type']!=='법원 판결/조정')) return focus('지금 가진 합의 내용만으로 청구할 수 있나요? 별도 절차가 필요한가요?', /합의|판결|조정/, ['/guide/child-support/child-support-lawsuit-process', '양육비 청구 소송 절차와 기간']);
      if (a['agreement-type']==='법원 판결/조정' || matches('enforcement','unpaid-court')) return focus('판결문이나 조정조서와 미지급 내역으로 검토할 이행 방법은 무엇인가요?', /판결|조정|입금/, ['/guide/child-support/child-support-enforcement-method', '양육비 강제집행 방법과 절차']);
      return focus('양육비 약정과 실제 입금 기록을 대조한 뒤 어떤 방법으로 청구할 수 있나요?', /계좌|지급|합의/, ['/guide/child-support/child-support-claim-where-to-start', '양육비 청구 어디부터 시작해야 하나']);
    case 'neighbor-dispute':
      if (matches('water-leak','leak')) return focus('누수 원인과 수리비 부담을 구분하려면 누구의 확인이 필요한가요?', /사진|견적|수리/, ['/guide/neighbor-dispute/water-leak-damage-claim', '누수 피해 손해배상 청구 절차']);
      if (matches('boundary-fence','boundary')) return focus('경계선과 시설물 위치를 어떤 도면이나 측량 자료로 확인할까요?', /측량|도면|사진/, ['/guide/neighbor-dispute/boundary-wall-dispute', '옆집과 경계·담장 분쟁이 생겼는데 어떻게 해결하나요?']);
      if (matches('floor-noise','noise')) return focus('소음 발생 기록을 어느 기관에 어떤 형식으로 제시하나요?', /일지|소음|기록/, ['/guide/neighbor-dispute/floor-noise-dispute-response', '층간소음 피해 신고에서 조정까지 대응법']);
      if (matches('pet')) return focus('반려동물 관련 피해와 관리 요청 내역을 어떻게 남겨야 하나요?', /기록|사진/, ['/guide/neighbor-dispute/pet-noise-smell-legal-action', '반려동물 소음 악취 법적 대응']);
      if (matches('sunlight')) return focus('공사 전후 일조 환경 변화를 어떻게 비교해야 하나요?', /사진|도면/, ['/guide/neighbor-dispute/new-building-blocking-sunlight-response', '옆집 신축 건물 일조권 침해 대응법']);
      return focus('피해가 계속될 때 관리기관과 분쟁조정에 각각 무엇을 요청할 수 있나요?', /일지|사진|기록/, ['/guide/neighbor-dispute/neighbor-dispute-smell-pet-parking', '층간소음 외 이웃 분쟁 해결 — 악취·반려동물·주차']);
    case 'defamation':
      if (defending) return focus('발언의 맥락과 공개 범위, 상대방이 특정된 경위를 어떻게 설명할까요?', /원문|대화|게시/, matches('public-interest') ? ['/guide/defamation/public-interest-defamation-defense', '공익 목적 글인데 명예훼손 고소당했을 때'] : ['/guide/defamation/defamation-accused-response', '명예훼손으로 고소당했을 때 대응법']);
      if (matches('insult','victim-insult')) return focus('표현의 구체적 내용과 이를 본 사람의 범위를 어떻게 입증할까요?', /원문|캡처|게시/, ['/guide/defamation/online-insult-lawsuit-penalty', '온라인 모욕죄 고소 방법과 처벌 수위']);
      return focus('원문, 게시 시각과 작성자 정보 중 삭제 전에 기록할 것은 무엇인가요?', /원문|캡처|게시/, ['/guide/defamation/defamation-complaint-prep', '명예훼손 고소장 쓰기 전 준비할 것']);
    case 'real-estate-sale':
      if (role==='seller') return focus('매도인으로서 잔금 수령과 소유권 이전, 하자 설명 내역 중 무엇을 준비할까요?', /계약|등기|하자/, matches('registration-delay') ? ['/guide/real-estate-sale/ownership-transfer-registration', '매매계약 후 소유권 이전등기 절차'] : ['/guide/real-estate-sale/real-estate-contract-cancellation-penalty', '부동산 매매 계약 해제와 위약금 분쟁 해결']);
      if (matches('defect','defect-found')) return focus('하자를 발견한 시점과 매매 당시 설명을 어떤 자료로 비교할까요?', /사진|하자|견적/, ['/guide/real-estate-sale/real-estate-defect-damage-claim', '부동산 하자 발견 시 손해배상 청구 절차']);
      if (matches('agent','agent-negligence')) return focus('중개대상물 설명과 실제 권리관계가 다른 부분은 어떻게 확인하나요?', /중개|설명|등기/, ['/guide/real-estate-sale/real-estate-agent-liability', '부동산 중개사 과실 손해배상']);
      if (matches('register','registration-delay')) return focus('잔금을 보낸 뒤 소유권 이전에 어떤 서류와 협조가 필요한가요?', /잔금|등기/, ['/guide/real-estate-sale/ownership-transfer-registration', '매매계약 후 소유권 이전등기 절차']);
      if (matches('double','tax')) return focus('이 거래의 권리관계와 비용 중 계약서 외에 확인할 사항은 무엇인가요?', /계약|등기/);
      return focus('계약금과 잔금 지급 경위가 해제와 정산에 어떤 영향을 주나요?', /계약|잔금/, ['/guide/real-estate-sale/real-estate-contract-cancellation-penalty', '부동산 매매 계약 해제와 위약금 분쟁 해결']);
    case 'real-estate-auction':
      if (role==='creditor' || a.participant_role==='채권자' || matches('creditor','distribution')) return focus('채권자로서 배당요구와 배당표 확인에 필요한 서류와 기한은 무엇인가요?', /배당|채권|판결/, ['/guide/real-estate-auction/distribution-priority-and-claim', '경매 배당 순위와 배당요구 방법']);
      if (role==='debtor' || a.participant_role==='소유자' || matches('owner','dist')) return focus('소유자로서 집행 원인과 남은 채무를 확인한 뒤 어떤 절차를 검토할 수 있나요?', /결정|등기|채무/);
      if (a.participant_role==='임차인' || matches('tenant')) return focus('임차인으로서 보증금 회수를 위해 어떤 서류와 배당 일정을 확인해야 하나요?', /계약|전입|배당/, ['/guide/real-estate-auction/distribution-priority-and-claim', '경매 배당 순위와 배당요구 방법']);
      if (matches('after','post-winning-eviction')) return focus('낙찰 이후 점유자의 권원과 부동산 인도 절차를 어떻게 확인하나요?', /허가|점유|납부/, ['/guide/real-estate-auction/eviction-after-winning-bid', '경매 낙찰 후 명도 소송 절차']);
      return focus('입찰 전 매수인이 인수할 권리와 점유 위험을 어떤 순서로 살펴보나요?', /매각|등기|명세/, ['/guide/real-estate-auction/auction-rights-analysis-checklist', '경매 입찰 전 권리분석 필수 체크리스트']);
    case 'industrial-accident':
    case 'industrial-accident1':
    case 'industrial-accident2':
      if (matches('death-survivor','survivor','survivor-benefit') || /유족|장례/.test(a.benefit_type ?? '')) return focus('유족급여와 장례비를 누가 신청할 수 있고 어떤 관계 자료가 필요한가요?', /유족|장례|가족/, ['/guide/industrial-accident1/workers-comp-survivor-benefit', '산재 유족급여 신청 절차 자격']);
      if (matches('denied','refused','objection')) return focus('결정문을 받은 날짜와 불승인 사유를 기준으로 어떤 불복 절차를 검토하나요?', /결정|통지|불승인/, ['/guide/industrial-accident1/reapply-after-rejection', '산재 불승인 후 재심사 청구 방법']);
      if (matches('commute-accident')) return focus('통근 경로와 사고 당시 이동 목적을 어떻게 확인하나요?', /경로|교통|사고/, ['/guide/industrial-accident1/commute-accident-recognition', '출퇴근 중 사고 산재 인정 기준']);
      if (matches('disease','stress','occupational-disease')) return focus('업무 부담과 증상 발생 시점의 관련성을 어떤 기록으로 설명하나요?', /근무|진료|소견/, ['/guide/industrial-accident1/occupational-disease-recognition', '직업병 산재 인정 기준 절차']);
      if (matches('disability','disability-benefit')) return focus('치료 후 남은 증상에 대해 어떤 검사와 장해 자료가 필요한가요?', /장해|진단|소견/, ['/guide/industrial-accident1/disability-benefit-grade-process', '산재 장해급여 등급 판정 절차']);
      if (matches('temporary-disability') || a.benefit_type==='휴업급여') return focus('치료 중 일하지 못한 기간과 지급받은 임금을 어떻게 정리하나요?', /임금|휴업|진료/, ['/guide/industrial-accident1/workers-comp-leave-benefit', '산재 휴업급여 신청 조건 금액']);
      if (matches('medical-benefit','re-treatment') || a.benefit_type==='요양급여') return focus('치료 범위와 추가 진료의 필요성을 어떻게 확인하나요?', /진료|소견|의료/, ['/guide/industrial-accident1/workers-comp-claim-process', '산재보험 요양급여 신청 절차와 기한']);
      return focus('재해 경위와 신청 진행 상태를 바탕으로 다음에 제출할 자료는 무엇인가요?', /신청|진료|사고/, ['/guide/industrial-accident1/injured-where-to-start', '산재 당했는데 어디부터 해야 하나']);
    case 'unemployment':
      if (matches('voluntary','voluntary-quit')) return focus('직접 퇴사한 이유와 당시 사정을 어떤 기록으로 설명할 수 있나요?', /퇴사|이직|사직/, ['/guide/unemployment/voluntary-resignation-benefit-eligible-cases', '자진 퇴사했는데 실업급여 받을 수 있는 경우']);
      if (matches('recommended-resignation') || a['fc-u-v1']==='권고사직') return focus('회사의 퇴사 권유와 이직확인서에 적힌 사유가 다르면 어떻게 확인하나요?', /이직|사직/, ['/guide/unemployment/recommended-resignation-unemployment-benefit', '권고사직 당했을 때 실업급여 받는 법']);
      if (matches('contract-expiry') || a['fc-u-v1']==='계약만료') return focus('계약 만료와 재계약 제안 여부를 어떻게 확인해야 하나요?', /계약|이직/, ['/guide/unemployment/contract-expiry-benefit-eligibility', '계약만료 후 실업급여 수급 가능 여부']);
      if (matches('during-benefits')) return focus('수급 중 달라진 근무나 소득을 언제 어떻게 알리면 되나요?', /수급|구직/);
      return focus('피보험 단위기간과 실제 이직 사유는 어떤 자료로 확인하나요?', /이직|고용/, ['/guide/unemployment/unemployment-benefit-requirements', '실업급여 수급 조건과 금액 기준']);

    case 'digital-sex-crime':
      if (defending) return focus('수사기관이 확인하려는 행위와 기기 관련 요청에 어떻게 대응해야 하나요?', /통지|조사|경위/, matches('filming','illegal-filming','hidden-camera') ? ['/guide/digital-sex-crime/filming-accusation-defense', '불법촬영 혐의 대응 전략'] : undefined);
      if (key.includes('deepfake')) return focus('합성물의 게시 위치만으로 삭제 지원과 재유포 대응을 요청할 수 있나요?', /주소|계정|시각/, ['/guide/digital-sex-crime/deepfake-pornography-report-removal', '딥페이크 음란물 신고 및 삭제 절차']);
      if (matches('distribution','victim-spread') || a['spread-status']==='유포됨') return focus('영상을 저장하지 않고 삭제와 재유포 점검을 요청하려면 무엇이 필요한가요?', /주소|계정|시각/, ['/guide/digital-sex-crime/illegal-filming-deletion-support', '불법촬영물 삭제 지원 신청 방법과 절차']);
      return focus('촬영물을 복제하지 않고 신고와 보호를 요청하는 방법은 무엇인가요?', /주소|장소|기록/, ['/guide/digital-sex-crime/hidden-camera-evidence-report', '불법촬영 피해 발견 시 증거 확보와 신고']);
    case 'sex-crime':
      if (defending) return focus('조사 전 혐의 내용과 제 기억이 다른 부분을 어떻게 정리해야 하나요?', /경위|통지|조사/, matches('quasi-rape') ? ['/guide/sex-crime/quasi-rape-charge-response', '준강간 혐의 받았을 때 대응 방법'] : ['/guide/sex-crime/sex-crime-common-mistakes', '성범죄 혐의 받을 때 흔히 하는 실수']);
      if (matches('camera')) return focus('영상 복제 없이 게시 위치를 알리고 삭제 지원을 받을 방법은 무엇인가요?', /장소|주소/, ['/guide/digital-sex-crime/illegal-filming-deletion-support', '불법촬영물 삭제 지원 신청 방법과 절차']);
      return focus('신원 노출을 줄이면서 진술 지원과 법률 상담을 받을 방법은 무엇인가요?', /상담|진료|신고/, ['/guide/sex-crime/sexual-assault-public-defender', '성폭력 피해자 국선변호사 신청 방법']);
    case 'sexual-harassment':
      if (defending) return focus('내부 조사에서 문제된 언행과 당시 맥락을 어떤 방식으로 소명하나요?', /경위|통지|대화/, ['/guide/sexual-harassment/harassment-accusation-defense', '성희롱 혐의 대응 방법']);
      if (a.retaliation && a.retaliation!=='없음') return focus('신고 뒤 근무 여건이 달라졌다면 어떤 기록으로 보호를 요청할 수 있나요?', /인사|신고|발령/, ['/guide/sexual-harassment/workplace-harassment-retaliation-protection', '직장 내 성희롱 신고 후 보복 방지 대처법']);
      return focus('공식 신고와 근무지 분리를 요청할 때 어떤 사실을 전달해야 하나요?', /신고|경위|일지/, ['/guide/sexual-harassment/workplace-harassment-first-check', '직장 내 성희롱 피해 시 먼저 확인할 것']);
    case 'stalking':
      if (defending) return focus('접촉 제한을 지키면서 기존 연락 기록으로 경위를 설명하려면 어떻게 하나요?', /결정|연락|통지/, ['/guide/stalking/stalking-accused-response', '스토킹 고소당했을때']);
      return focus('직접 연락하지 않고 반복 접근을 알리며 보호를 요청할 방법은 무엇인가요?', /신고|접근|접수/, matches('cyber','victim-online') ? ['/guide/stalking/cyber-stalking-repeated-dm', '온라인 DM 반복 전송 사이버 스토킹 처벌 기준'] : ['/guide/stalking/stalking-report-and-restraining-order', '스토킹 피해 신고 절차와 접근금지 신청법']);
    case 'assault':
      if (defending) return focus('쌍방의 행동 순서와 당시 상황을 확인할 자료를 어떻게 제출해야 하나요?', /영상|CCTV|경위/, matches('self-defense') ? ['/guide/assault/self-defense-evidence-requirements', '정당방위 인정받으려면 어떤 증거가 필요한지'] : ['/guide/assault/assault-accusation-defense', '폭행 혐의를 받았을 때 대응법']);
      if (matches('victim-threat')) return focus('위협이 반복될 때 안전을 확보하며 어떤 기록을 전달하면 되나요?', /신고|문자|기록/);
      return focus('진료 내역과 현장 기록 중 먼저 보존을 요청할 것은 무엇인가요?', /진단|진료|CCTV/, matches('domestic') ? ['/guide/assault/assault-family-parent-sibling-domestic-violence', '가족 간 폭행 가정폭력특례법'] : ['/guide/assault/assault-evidence-collection', '폭행 피해 증거 모으는 법']);
    case 'child-sex-crime':
      if (defending) return focus('조사 요청의 범위와 기존 자료 제출 방법을 변호인과 어떻게 확인하나요?', /조사|경위|통지/, ['/guide/child-sex-crime/child-crime-accusation-investigation-response', '아동성범죄 혐의 수사 대응']);
      return focus('아이에게 반복해 묻지 않고 전문기관의 진술·치료 지원을 받으려면 어떻게 하나요?', /신고|상담|치료/, key.includes('grooming') ? ['/guide/child-sex-crime/online-grooming-warning-signs', '온라인 그루밍 피해 의심 징후와 대응법'] : matches('peer-perpetrator') ? ['/guide/child-sex-crime/peer-sexual-violence-parent-response', '아이가 또래에게 성폭력 당했을 때 부모 대응'] : ['/guide/child-sex-crime/mandatory-reporting-procedure', '아동성범죄 피해 발견 시 신고 의무와 절차']);
    case 'school-violence':
      if (defending) return focus('자녀가 다투는 사실과 학교가 통지한 내용을 어떤 절차로 소명할 수 있나요?', /통지|경위|의견/, denied ? ['/guide/school-violence/school-violence-false-report-evidence', '학교폭력 허위신고 반박 증거'] : ['/guide/school-violence/school-violence-accused-parent-response', '학폭위에서 가해자로 지목됐을 때 부모 대응법']);
      return focus('자녀의 보호와 학교 조치를 요청할 때 무엇을 언제까지 제출하나요?', /통지|신고|진단/, key.includes('cyber') ? ['/guide/school-violence/school-violence-social-media-bullying', 'SNS 사이버 학교폭력 피해 대처법'] : ['/guide/school-violence/school-violence-where-to-start', '아이가 학교폭력 당했다면 어디부터 시작하나']);
    case 'fraud':
      if (defending) return focus('거래 당시의 설명과 이후 이행 내역을 구분해 어떤 자료를 준비하나요?', /계약|이체|대화/, ['/guide/fraud/fraud-suspect-interrogation-mistakes', '사기 피의자 조사에서 흔한 실수 5가지']);
      if (matches('voice-phishing','victim-voice') || a.fraud_type==='보이스피싱') return focus('지급정지 접수 여부와 피해구제 신청에 필요한 추가 서류는 무엇인가요?', /송금|이체|접수/, ['/guide/fraud/voice-phishing-immediate-5steps', '보이스피싱 당했을 때 즉시 해야 할 5가지']);
      if (matches('investment','victim-invest')) return focus('투자 제안 당시 설명과 자금 이동을 어떤 자료로 대조해야 하나요?', /계약|송금|투자/, ['/guide/fraud/investment-fraud-checklist', '투자 사기 의심될 때 먼저 확인할 3가지']);
      if (matches('online-trade','victim-online','shopping')) return focus('판매 게시글과 대화, 결제 내역 중 상대방과 거래를 연결할 기록은 무엇인가요?', /게시|대화|거래/, ['/guide/fraud/used-market-fraud-evidence', '중고거래 사기 당했을 때 증거 모으는 법']);
      return focus('거래 약속과 피해액을 확인한 뒤 신고와 금전 회수를 어떻게 준비하나요?', /계약|이체|송금/, ['/guide/fraud/fraud-complaint-preparation', '사기죄 고소장 쓰기 전에 정리할 것']);
    case 'dui':
      if (matches('refusal')) return focus('측정 요구 당시의 상황과 처분 내역을 어떻게 구분해서 확인하나요?', /측정|통지/, ['/guide/dui/dui-breathalyzer-refusal', '음주측정 거부했을 때 어떻게 되나요']);
      if (matches('measurement-dispute')) return focus('측정 시각과 측정기 관련 자료는 어떻게 확인하고 의견을 내나요?', /측정|결과/, ['/guide/dui/breathalyzer-error-response', '음주측정기 오류 대응 방법']);
      if (denied) return focus('당시의 운전 여부를 확인할 수 있는 이동 기록을 어떻게 제출하나요?', /영상|기록|결제/);
      return focus('면허 관련 통지와 형사 조사에서 각각 어떤 기한을 확인해야 하나요?', /통지|면허|측정/, matches('dui-accident') ? ['/guide/dui/dui-traffic-accident-response', '음주운전 교통사고 발생 시 대처법'] : ['/guide/dui/dui-license-revocation', '음주운전 적발 후 면허 취소 기준과 대응']);
    case 'traffic-accident':
      if (defending) return focus('보험 처리와 형사절차에서 확인할 내용은 각각 무엇인가요?', /보험|영상|블랙박스/, denied ? ['/guide/traffic-accident/traffic-accident-criminal-civil-procedure', '교통사고 형사 민사 절차 비교'] : ['/guide/traffic-accident/traffic-accident-offender-criminal-charge-response', '교통사고 가해자 형사처벌 기소 전 대응 4단계']);
      if (matches('bereaved')) return focus('유족이 보험사와 수사기관에 각각 확인할 내용은 무엇인가요?', /사망|가족|보험/, ['/guide/traffic-accident/traffic-accident-criminal-civil-procedure', '교통사고 형사 민사 절차 비교']);
      if (matches('hit-and-run')) return focus('상대 차량을 확인하기 위해 어떤 현장 기록을 보존해야 하나요?', /영상|블랙박스|CCTV/, ['/guide/traffic-accident/hit-and-run-victim-response', '뺑소니 사고 피해자 대응 방법']);
      if (matches('uninsured') || a['fc-ta-v3']==='아니오') return focus('상대방 보험이 없을 때 제 보험과 다른 보상 경로를 어떻게 확인하나요?', /보험|사고/, ['/guide/traffic-accident/traffic-accident-uninsured-driver-victim', '무보험 차량 사고 피해자 보상']);
      if (a['fc-ta-v5']==='예') return focus('제시된 과실비율과 사고 영상이 맞지 않으면 어떤 자료로 이의를 제기하나요?', /영상|블랙박스/, ['/guide/traffic-accident/traffic-accident-fault-dispute-evidence', '교통사고 과실비율 다툼 방법과 증거 확보']);
      return focus('치료가 진행 중이라면 합의 전에 어떤 비용과 향후 치료를 확인해야 하나요?', /진단|치료|진료/, ['/guide/traffic-accident/accident-settlement-checklist', '교통사고 합의 전 확인해야 할 체크리스트']);
    case 'drug-crime':
      if (matches('false-positive') || a['possible-cause']==='처방약 복용') return focus('검사 결과와 처방·복용 기록을 어떤 절차로 확인할 수 있나요?', /검사|처방/, ['/guide/drug-crime/positive-urine-test-response', '마약 소변검사 양성 시 대응법']);
      return focus('조사 요청 내용과 검사 기록을 확인하고 변호인 참여를 준비하려면 어떻게 하나요?', /통지|검사|조사/, ['/guide/drug-crime/drug-investigation-response', '마약 혐의 수사 연락 받았을 때 대응법']);
    case 'prostitution':
      if (defending) return focus('통지받은 조사 사유와 실제 관여 범위를 어떤 자료로 구분할 수 있나요?', /경위|조사|통지/, matches('procurement','suspect-arrange') ? ['/guide/prostitution/solicitation-investigation-to-trial', '성매매 알선 혐의 수사부터 재판까지 절차 총정리'] : ['/guide/prostitution/prostitution-charge-defense-method', '성매매 혐의 방어 방법']);
      return focus('상대방과 접촉하지 않고 안전한 거처와 의료·법률 지원을 어떻게 요청하나요?', /상담|접수|신고/, ['https://www.mogef.go.kr/cc/wcc/cc_wcc_f001.do', '여성긴급전화 1366 지원 안내']);
    default: return neutral;
  }
}


export function consultationFor(context: ConsultContext) {
  const { domain, result, answers, role } = context;
  const topic = selectFocus(context);
  const index: GuideLink = ['/guide/' + domain, '이 분야 가이드 전체 보기'];
  const indexOnly = !topic.guide;
  const guide = topic.guide ?? index;
  // 혐의를 다투는 이용자에게 사실 인정을 전제한 서류를 자동 권하지 않는다.
  const sorted = (items: DocumentItem[]) => items.filter(d => !/^반성문/.test(d.label)).sort((x, y) =>
    Number(topic.priority.test(y.label)) - Number(topic.priority.test(x.label)));
  const required = result.checklist_priority ?? [];
  const optional = result.checklist_optional ?? [];
  const fallback = (result.documents ?? []).map((d): DocumentItem =>
    typeof d === 'string' ? { label: d, status: 'need' } : d);
  const primary = sorted(required.length || optional.length ? required : fallback);
  const additional = sorted(optional);
  const docs = [...primary, ...additional];
  const safety = !!context.safety || (['stalking', 'child-sex-crime', 'digital-sex-crime'].includes(domain) && answers.perspective === '피해') || (domain === 'prostitution' && (role === 'victim' || answers.perspective === '피해'));
  const restricted = ['digital-sex-crime','child-sex-crime'].includes(domain) || (domain === 'sex-crime' && context.subtype === 'camera');
  const tip = restricted ? '영상은 복제하거나 전달하지 마세요. 이미 알고 있는 게시 주소와 시각만 안전하게 기록하세요.'
    : safety ? '자료를 구하려고 상대방에게 연락하거나 위험한 곳으로 돌아가지 마세요. 자료 없이도 도움을 요청할 수 있어요.'
    : '가지고 있는 자료만 표시하세요. 표시한 내용은 아래 질문과 저장할 요약에 바로 반영돼요.';
  return { domain, guide, indexOnly, primary, additional, docs, question: topic.question, tip, safety, restricted,
    disputed: role === 'falsely_accused' || ['사실과다름', 'false_claim'].includes(answers.perspective),
    defense: (role === 'offender' && domain !== 'divorce') || answers.perspective === '혐의',
    neutral: topic === neutral };
}

export type ConsultPlan = ReturnType<typeof consultationFor>;

export function questionsFor(plan: ConsultPlan, ready: string[], todo: string[], deferred?: boolean) {
  const doc = todo[0];
  const proof = ready[0];
  const evidence = plan.restricted
    ? '자료를 새로 복사하거나 전송하지 않고 확인을 요청하려면 어떤 방식이 안전한가요?'
    : plan.safety
      ? '지금 가진 자료만으로 받을 수 있는 지원과 안전한 연락 방법은 무엇인가요?'
      : deferred && !proof
        ? '보유 자료를 아직 확인하지 못했는데 먼저 찾아볼 자료는 무엇인가요?'
        : proof
          ? '준비한 ‘' + proof + '’에서 특히 확인할 부분은 어디인가요?'
          : doc
            ? '‘' + doc + '’ 없이도 확인할 수 있는 다른 자료나 방법이 있나요?'
            : '기억나는 사실과 확인이 필요한 부분을 어떻게 구분해 설명할까요?';
  const next = plan.neutral ? '상담 전에 받은 문서 중 기한부터 확인할 것이 있나요?'
    : plan.disputed ? '다투는 사실과 인정하는 사실을 어떻게 구분해 설명하면 좋을까요?'
    : plan.defense ? '연락받은 기관에 답하기 전 확인할 절차와 주의할 점은 무엇인가요?'
    : plan.safety ? '연락처와 거주지가 상대방에게 노출되지 않도록 어떤 조치를 요청할 수 있나요?'
    : '제 상황에서 가장 먼저 챙길 기한은 언제부터 계산하고, 예상 비용은 얼마인가요?';
  return [plan.question, evidence, next];
}
