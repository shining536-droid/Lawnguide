import { needsDivorceSafety } from './diagnosis-guidance';

/**
 * 확정 답변에서 바로 실행할 수 있는 준비 작업 한 가지를 고른다.
 * 안전·기한·기존 절차보다 앞세우지 않고, 답을 보류한 경우 사실을 추측하지 않는다.
 */
export function preparationHint(
  domain: string, role: string, subtype: string, f: Record<string, string>,
): string | undefined {
  switch (domain) {
    case 'jeonse':
      if (f['landlord-contact'] === '연락 두절' || f['landlord-contact'] === '연락 거부') {
        return '마지막으로 연락한 날짜와 답변이 없었던 기록, 반송된 우편물 등을 따로 모아 두세요.';
      }
      if (f['contract-period'] === '이미 만료') return '계약 종료일과 실제 이사일, 열쇠를 넘긴 날짜를 구분해 적으세요. 아직 이사 전이면 예정일로 표시하세요.';
      if (f['contract-period']) return '계약서의 만료 예정일과 갱신 또는 종료 의사를 전달한 날짜를 나란히 적어 두세요.';
      if (f['fc-jeonse-le3'] === '반환 완료') return '보증금을 보낸 날짜와 금액, 받는 사람을 확인할 수 있는 이체확인증을 보관하세요.';
      if (f['fc-jeonse-ldd3'] === '거부함') return '세입자가 동의한 항목과 다투는 항목을 구분하고 각각의 계산 근거를 적어 두세요.';
      if (f['fc-jeonse-lr1']) return '미납 월세를 월별로 적고 관리비와 부분 납부액은 칸을 나누어 기록하세요.';
      break;
    case 'jeonse-fraud':
      if (f.registration && f.registration !== '둘 다 완료') return '전입신고와 확정일자 중 빠진 항목을 표시하고, 지금 보완할 수 있는지와 효력 발생 시점을 상담하세요.';
      if (f.mortgage === '근저당 있음') return '등기사항증명서에서 근저당 설정일과 채권최고액을 찾아 계약 당시 기록과 비교하세요.';
      if (f.mortgage === '확인 안 함') return '최근 등기사항증명서를 발급받아 을구의 근저당권 설정·말소 기록을 확인하세요.';
      if (f['landlord-contact'] === '연락 두절') return '연락이 끊긴 날짜와 마지막으로 받은 안내, 우편 반송 내역을 함께 정리하세요.';
      if (f['fc-jf-l4']) return '근저당 관련 설명을 언제, 어떤 방식으로 했는지 계약 전후로 나눠 기록하세요.';
      break;
    case 'sangga':
      if (subtype === 'key-money-recovery' && f['fc-sg-t4']) return f['fc-sg-t4'] === '예'
        ? '권리금 계약서에서 지급 조건과 예정일을 확인하고 새 임차인을 소개한 날짜와 대조하세요.'
        : '권리금 협의 당시의 문자와 매물 소개 기록, 제안 금액을 정리하세요.';
      if (f['fc-sg-t3']) return '최초 계약부터 갱신할 때마다 사용 기간과 보증금·월세가 바뀐 시점을 적으세요.';
      if (f['fc-sg-ldr3'] === '거부') return '공제 항목마다 임차인이 동의하지 않는 이유와 금액을 구분해 두세요.';
      if (f['fc-sg-le3'] === '있었음') return '갱신을 요구받은 날짜와 그에 답한 날짜를 각각 확인하세요.';
      break;
    case 'wage': {
      const period = f['fc-w-v2'];
      const proof = f['fc-w-v4'];
      if (!period && !proof) break;
      const ledger = period === '1개월 이내' ? '해당 급여일의 약정액과 입금액 차이를 적으세요.'
        : '지급일별로 약정액, 실제 받은 돈, 남은 금액을 한 줄씩 적으세요.';
      if (proof === '급여명세서 있음') return '급여명세서의 실수령액과 입금 내역을 비교하세요. ' + ledger;
      if (proof === '통장 입금 내역 있음') return '통장에서 회사 명의의 입금 내역을 찾아 표시하세요. ' + ledger;
      return ledger;
    }
    case 'retirement':
      if (f['fc-r-v1'] === '아니오') return '이전 계약과 갱신된 계약의 근무 기간, 중간에 일을 쉬었던 기간을 구분해 적어 두세요.';
      break;
    case 'dismissal':
      if (f['fc-d-v2'] === '아니오') return '처음 통보받은 날과 실제 마지막 근무일, 해고 효력 발생일을 따로 적어 두세요.';
      if (f['fc-d-v3'] === '통보받지 못함') return '통보받은 표현을 그대로 적고 사유가 기재된 별도 문서가 있는지 확인하세요.';
      if (f['fc-d-e2'] === '예') return '징계위원회 출석 통지, 회의록, 소명 자료와 결정 통지 기록을 날짜순으로 정리하세요.';
      break;
    case 'small-claims':
      if (f['fc-sc-p2'] === '이체 내역만 있음') return '송금 내역 외에 돈을 보낸 이유와 돌려받을 날짜를 확인할 수 있는 대화가 있는지 살펴보세요.';
      if (f['fc-sc-p2'] === '카톡/문자 있음') return '누가 언제 얼마를 갚기로 했는지 드러나는 대화 앞뒤를 함께 보관하세요.';
      if (f['fc-sc-p4'] === '내용증명 발송함') return '보낸 내용증명 사본과 도착일 또는 반송 여부를 확인할 수 있는 우편 기록을 모으세요.';
      break;
    case 'rehabilitation':
      if (f['fc-rh-d4'] === '보증') return '보증계약서와 대신 갚은 내역, 아직 갚지 않은 금액을 구분해 두세요.';
      if (f['fc-rh-d4'] === '사업 실패') return '사업용 대출과 생활비 대출을 나누고 폐업일과 남은 사업 자산을 확인하세요.';
      break;
    case 'bankruptcy':
      if (f['fc-bk-d2'] === '부동산 등 있음') return '보유 부동산별로 본인 지분과 담보 채무 잔액을 정리하세요.';
      if (f['fc-bk-d1'] === '소득 없음') return '소득이 중단된 시점과 현재 생활비를 충당하는 방법을 적으세요.';
      break;
    case 'inheritance':
      if (f['fc-i-h2'] === '예') return '유언장을 발견한 날짜와 장소를 적고, 봉인 상태를 바꾸지 말고 원본 처리 방법부터 상담하세요.';
      if (f['fc-i-h4'] === '예') return '상속인 사이에 다툼이 있는 재산과 각자 주장하는 내용을 표로 정리하세요.';
      break;
    case 'divorce':
      if (needsDivorceSafety(subtype, f)) break;
      if (f.property === '부동산') return '부동산별로 취득 시기와 명의, 남은 대출액을 본인이 확인할 수 있는 범위에서 적으세요.';
      if (f.property === '금융자산') return '본인이 확인할 수 있는 계좌와 보험 목록을 만들고 잔액의 기준일을 표시하세요.';
      if (f.property === '사업체') return '사업체 설립 시점과 출자 내역, 사업상 채무를 개인 채무와 구분해 적으세요.';
      break;
    case 'child-support':
      if (f['enforcement-tried'] && f['enforcement-tried'] !== '시도 안 함') return '이미 시도한 절차의 사건번호와 결정문, 그 뒤 실제로 받은 금액을 확인하세요.';
      if (f['unpaid-period'] === '1년 이상') return '오래된 미지급분부터 연도별로 나누고 중간에 받은 금액과 날짜를 표시하세요.';
      break;
    case 'neighbor-dispute':
      if (f['fc-nd-v3'] === '의료기록 있음') return '피해 일지에 진료 날짜와 당시 증상을 함께 표시하세요.';
      if (f['fc-nd-v3'] === '녹음/촬영 있음') return '원본 파일은 변경하지 않고 피해 일지에 해당 파일명과 시각을 적으세요.';
      break;
    case 'defamation':
      if (f['evidence-preserved'] === '이미 삭제됨') return '원문이 사라졌다면 남아 있는 알림, 게시 주소, 당시 직접 본 사람과 시각을 기록하세요.';
      if (f.platform === '대면 상황' || f.platform === '직장/학교') return '어떤 표현을 누가 직접 들었는지와 나중에 전해 들은 내용을 구분하세요.';
      if (f['target-specificity']) return '표현에 등장한 이름이나 단서와 당시 이를 볼 수 있었던 사람의 범위를 적으세요.';
      break;
    case 'real-estate-sale':
      if (f['fc-rs-b3'] === '아니오') return '계약서에 적힌 주소와 등기사항증명서의 부동산 표시, 소유자와 권리 제한을 확인하세요.';
      if (f['fc-rs-b2'] === '예') return '계약금 이체 날짜와 수취인을 계약서의 약정일·계좌와 대조하세요.';
      if (f['fc-rs-s3']?.startsWith('하자 있음')) return '하자를 처음 확인한 날짜와 매수인에게 설명한 기록이 있는지 확인하세요.';
      break;
    case 'real-estate-auction':
      if (f['fc-ra-b3'] === '아니오') return '해당 매각 공고에서 입찰보증금 액수와 제출 방법을 확인하세요.';
      if (f['fc-ra-d3'] === '예') return '임차인별 계약 기간과 보증금, 실제 점유 현황을 구분해 적으세요.';
      if (f['distribution-title'] === '예') return '판결문 등 집행에 사용할 문서의 채권액과 이미 변제받은 금액을 대조하세요.';
      break;
    case 'industrial-accident1':
      if (['방해', '비협조적'].includes(f['fc-ia1-v2'])) return '회사에 요청한 자료와 받은 답변을 기록하고 회사 외에 확인할 수 있는 자료를 근로복지공단에 문의하세요.';
      if (f['fc-ia1-v3'] === '장기 치료 필요') return '진료 계획과 실제로 일하지 못한 기간을 나누어 표시하세요.';
      break;
    case 'industrial-accident2':
      if (f['fc-ia2-v3'] === '예') return '장해등급 결정 통지서에서 등급과 결정 사유, 통지받은 날짜를 확인하세요.';
      if (f['fc-ia2-v2'] === '재요양 필요') return '기존 치료가 끝난 날짜와 증상이 다시 나타난 날짜를 구분해 진료기록과 대조하세요.';
      break;
    case 'unemployment':
      if (f['fc-u-v2'] === '아니오') return '이전 직장의 가입 이력과 보수 지급 기초일수가 빠지지 않았는지 고용센터에 확인하세요.';
      if (f['fc-u-v1'] === '계약만료') return '계약서상 만료일과 갱신 제안이 있었는지 확인할 수 있는 기록을 모으세요.';
      break;
    case 'digital-sex-crime':
    case 'sex-crime':
      if (role !== 'victim') {
        if (f.evidence === '기기 압수됨') return '압수목록과 영장 사본을 가지고 압수 범위와 이후 절차를 변호인과 확인하세요.';
        if (f.evidence === '대화 기록 있음') return '이미 갖고 있는 대화의 전후 맥락과 날짜를 적고 변호인과 제출 범위를 상의하세요.';
        break;
      }
      if (f['police-report'] === '디지털성범죄피해자지원센터 상담') return '기존 상담 날짜를 확인하고 같은 창구에 추가 피해를 알리는 방법을 문의하세요.';
      if (domain === 'digital-sex-crime' && ['경찰 신고 완료', '신고 완료'].includes(f['police-report'])) return '경찰 접수번호와 담당 부서를 적고 새 게시 주소를 알릴 방법을 확인하세요.';
      if (f['perpetrator-relation'] === '친족/가족') return '안전하게 연락받을 방법과 가족과 분리해 머물 곳이 필요한지 지원기관에 먼저 알려 주세요.';
      if (f['evidence-preserved'] === '아직 아무것도') return '자료가 없어도 상담을 요청할 수 있어요. 위험을 감수하며 추가로 자료를 구하지 마세요.';
      break;
    case 'sexual-harassment':
      if (f.frequency === '지속적') return '반복된 일을 날짜별로 나누고 장소, 당시 표현과 주변에 있던 사람을 적으세요.';
      if (f['accusation-content'] === '언어적 발언') return '문제가 된 표현과 전후 대화를 구분하고 당시 참석자를 적어 두세요.';
      break;
    case 'stalking':
      if (f['block-status'] === '차단했으나 우회 접근') return '차단을 풀지 말고 새로 접근한 계정·번호와 시각을 안전한 범위에서 기록하세요.';
      if (f.frequency === '매일') return '반복되는 시간대와 장소를 안전한 곳에서 정리해 경찰에 보호를 요청할 때 알려 주세요.';
      if (f['workplace-report'] === '인사팀 신고됨') return '직장에서 전달받은 분리 지시와 내부 조사 일정, 공식 연락 창구를 확인하세요.';
      break;
    case 'assault':
      if (f.witness === '있음') return '목격자가 있었던 위치와 직접 본 범위를 적어 두세요. 진술 내용을 맞추지 마세요.';
      if (f['police-report'] === '신고 완료') return '신고 날짜와 담당 부서를 확인하고 추가 자료를 낼 방법을 문의하세요.';
      if (f.evidence === 'CCTV 있음') return '영상의 위치와 필요한 시간대를 기록해 담당 기관에 보존 방법을 문의하세요.';
      break;
    case 'child-sex-crime':
      if (f['child-state'] === '말하지 않음') return '아이에게 설명을 재촉하지 말고 보호자가 직접 관찰한 변화만 지원기관에 알려 주세요.';
      if (f['child-state'] === '매우 불안/공포') return '아이가 불안을 느끼는 상황을 전문기관에 알리고 심리 지원을 요청하세요.';
      break;
    case 'school-violence':
      if (f.evidence === '진단서') return '진료 날짜와 결석·조퇴 기간을 구분하고 학교에 제출한 서류를 확인하세요.';
      if (f.evidence === '목격자') return '목격자가 있던 장소와 시각을 적고 학교에 알리세요. 학생에게 직접 진술을 요구하지 마세요.';
      if (f['record-concern'] === '매우 걱정') return '학교에 조치 내용에 따른 학생부 기재 여부와 확인 방법을 문의하세요.';
      break;
    case 'fraud':
      if (role !== 'victim') {
        if (f.evidence === '계약서 있음' || f.evidence === '둘 다 있음') return '계약서상 이행 날짜와 실제 이행한 날짜를 대조하고 변경 약속이 있었다면 함께 적으세요.';
        if (f.repayment === '전액 가능') return '변제 계획과 실제로 지급한 금액을 구분하고 안전한 전달 방법을 변호인과 상의하세요.';
      } else if (['online-trade', 'shopping'].includes(subtype) && f['time-elapsed'] === '오늘~1주일 이내') {
        return '거래 화면과 판매자 정보가 변경되기 전에 주문번호와 게시 주소를 기록해 두세요.';
      }
      break;
    case 'dui':
      if (f['dispute-reason'] === '운전한 적 없음') return '당시 이동 경로와 실제 운전자를 확인할 수 있는 승차·결제 기록을 정리하세요.';
      if (f['measurement-method'] === '호흡 측정') return '호흡 측정 시각과 결과를 통지받은 시각, 당시 받은 서류를 확인하세요.';
      break;
    case 'drug-crime':
      if (f['possible-cause'] === '처방약 복용') return '처방전과 약국 조제 내역에서 약 이름과 복용 기간을 확인하세요.';
      if (f.treatment === '이미 진행 중') return '치료 시작 날짜와 방문 일정을 정리하고 관련 자료 제출 범위를 상담하세요.';
      if (f.treatment === '관심 있음') return '상담 시 거주지에서 이용 가능한 치료·재활 기관과 첫 방문 절차를 문의하세요.';
      break;
    case 'prostitution':
      if (role === 'victim' && f['support-needed']) return '안전하게 통화할 수 있을 때 상담 담당자에게 ‘' + f['support-needed'] + '’ 연결을 요청하세요.';
      break;
  }
}
