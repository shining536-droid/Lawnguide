/** 법적 판단 대신 답변에 맞는 확인 사항을 제시한다. 모르는 답변은 부정 응답으로 해석하지 않는다. */
import annualRates from '@/data/annual-rates.json';

type Facts = Record<string, string>;

const housing = '주택 인도와 주민등록을 모두 갖춘 다음 날부터 대항력이 생기는 것이 원칙입니다. 우선변제를 위해 확정일자와 선순위 권리도 확인하세요.';
const moving = '임대차가 끝나고 보증금을 못 받았다면 임차권등기명령을 검토하세요. 이사나 전입 이전 전에 등기부에서 임차권등기가 완료됐는지 확인하세요.';
const guarantee = '보증기관에 약관상 사고 통지와 이행청구 기한을 바로 확인하세요.';
const auction = '법원 경매라면 사건번호로 배당요구 종기와 배당요구가 필요한지 즉시 확인하세요. 피해자 결정 신청만으로 경매가 멈추지는 않습니다.';
const premium = '원칙적으로 종료 6개월 전부터 종료일까지 신규 임차인 주선 및 거절 경위를 보관하세요. 권리금 회수 방해 손해배상 시효는 임대차 종료일부터 3년입니다.';
const rent = '지역별 환산보증금과 적용 범위를 먼저 확인하세요. 기준 초과 계약에는 5% 증액 상한이 일률적으로 적용되지 않습니다.';
const severance = '법정 퇴직급여는 원칙적으로 계속근로 1년 이상이고 4주 평균 주 소정근로시간이 15시간 이상인지 확인합니다. 계약 갱신과 근무시간 변동도 확인하세요.';
const payout = '퇴직금은 원칙적으로 지급사유 발생일부터 14일 이내 지급합니다. 특별한 사정으로 당사자가 지급기일 연장에 합의했는지 확인하세요.';
const remedy = '상시 5명 이상 사업장이라면 부당해고가 있었던 날부터 3개월 이내에 관할 지방노동위원회에 구제신청을 검토하세요.';
const smallFirm = '상시 5명 미만이면 근로기준법상 노동위원회 부당해고 구제 절차는 원칙적으로 적용되지 않습니다. 해고예고와 민사상 구제 가능성은 별도로 확인하세요.';
const sizeUnknown = '근무표와 입퇴사 기록으로 상시근로자 수를 확인하세요. 규모가 불분명해도 기한이 지나기 전에 1350에 적용 범위를 문의하세요.';
const notice = '계속근로 3개월 미만 등 예외를 제외하고 해고는 적어도 30일 전 예고하거나 30일분 이상의 통상임금을 지급해야 합니다.';
const renewal = '계약서의 갱신 조항, 이전 갱신 관행과 회사 설명을 모아 갱신기대권과 거절 사유를 확인하세요.';
const small = '소액사건은 제소 당시 소가 3,000만원 이하의 금전 등 지급 청구입니다. 원금과 이자를 나누어 정리하세요.';
const large = '소가가 3,000만원을 초과하면 일반 민사소송을 검토하세요. 소액사건 절차를 이용하기 위해 청구를 쪼개지 마세요.';
const order = '지급명령에는 소액사건과 같은 금액 상한이 없습니다. 국내에서 공시송달 없이 송달할 수 있어야 하며 채무자는 송달일부터 2주 이내 이의할 수 있습니다.';
const insolvency = '파산 신청만으로 압류나 추심이 자동으로 멈추지는 않습니다. 법원 서류의 사건번호와 대응 기한을 확인하고 바로 법률상담을 받으세요.';
const discharge = '파산선고와 면책은 별개입니다. 조세, 양육비 등 면책되지 않는 채무를 따로 표시하세요.';
const support = '정기금 양육비 집행권원이 있고 정당한 이유 없이 2회 이상 미지급했다면 급여를 지급하는 원천징수의무자에 대한 직접지급명령을 가정법원에 문의하세요.';
const title = '구두 약속이나 일반 합의서만으로 바로 압류할 수 없습니다. 가정법원에 양육비 청구와 집행권원 확보 방법을 문의하세요.';
const defect = '하자 발견일과 사진, 계약 특약을 정리하세요. 민법상 매도인 하자담보책임에 따른 권리는 원칙적으로 매수인이 하자를 안 날부터 6개월 안에 행사해야 합니다.';
const deposit = '다른 약정이 없고 어느 쪽도 이행에 착수하기 전인지 확인하세요. 해약금 해제는 교부자의 계약금 포기 또는 수령자의 배액 상환이 원칙입니다.';
const direct = '사업주의 동의 없이 근로복지공단에 직접 신청할 수 있습니다. 사업주의 신고와 본인의 급여 신청은 별개입니다.';
const reviewDeadline = '보험급여 결정이 있음을 안 날부터 90일 이내에 결정한 소속 기관을 거쳐 근로복지공단에 심사청구할 수 있습니다.';
const appeal = reviewDeadline + ' 행정소송 기한도 별도로 확인하세요.';
// 상담용 예시. 이직 연도와 근무형태가 불명확할 때 개인 수급액을 단정하지 않는다.
const rate = annualRates['2027'];
const estimate = Math.round(rate.hourly * 8 * rate.workerBaseFactor * 0.6 / 10) * 10;
const dailyGuide = '2027년 이직한 일반 근로자의 구직급여는 하루 상한이 약 ' + estimate.toLocaleString('ko-KR')
  + '원이고, 1일 소정근로시간이 8시간이면 하한은 ' + rate.floor8h.toLocaleString('ko-KR')
  + '원입니다. 이직일과 근로시간에 따른 실제 금액은 고용센터에 확인하세요.';
const days = '일반 근로자는 원칙적으로 이직 전 18개월 중 보수 지급의 기초가 된 피보험 단위기간이 합계 180일 이상인지 확인하세요. 유급휴일과 이전 직장 이력도 대조하세요.';
const period = '구직급여 수급기간은 원칙적으로 이직일 다음 날부터 12개월입니다. 퇴직 후 지체 없이 실업을 신고하세요. 늦으면 지급일수가 줄 수 있으니 연장 사유가 있다면 고용센터에 바로 확인하세요.';
const workplace = '직장 내 성희롱을 알게 된 사업주는 지체 없이 조사해야 합니다. 신고자나 피해근로자 등에 대한 불리한 처우는 금지됩니다.';
const repeat = '횟수만으로 재범 가중 여부를 정할 수 없습니다. 대상 위반으로 벌금 이상 형이 확정된 날부터 10년 안에 다시 위반했는지 확인하세요.';
const licence = '면허 처분은 형사사건과 별개입니다. 취소심판은 원칙적으로 처분을 안 날부터 90일, 처분일부터 180일입니다. 도로교통법상 처분을 다투는 소송은 원칙적으로 행정심판 재결을 먼저 거쳐야 합니다.';
const crash = '사고 직후에는 즉시 정차하고 다친 사람을 구호하세요. 부상이나 위험이 있으면 119와 112에 연락하고 인적 사항을 제공하세요.';
const crashVictim = '사고 현장이 위험하거나 다친 사람이 있으면 안전한 곳에서 119와 112에 연락하세요.';
const insured = '보험이나 합의만으로 형사절차가 끝난다고 단정할 수 없습니다. 사망·중상해, 도주, 음주 등 예외와 실제 보장 범위를 확인하세요.';
const custody = '체포·구속된 피의자는 적부심사, 기소 후 구속된 피고인은 보석을 검토할 수 있습니다. 지금 단계와 체포·구속 시각을 변호인에게 알리세요.';
export const exploitation = '감금·협박 등으로 위험하면 답변을 멈추고 안전한 곳에서 112에 신고하세요. 증거를 구하려고 가해자를 다시 만나지 마세요.';
const protectedVictim = '법률상 성매매피해자의 성매매는 처벌하지 않습니다. 강요·채무 관계와 보호 필요성을 피해상담소에 알리고 지원을 요청하세요.';

function dismissal(a: Facts) {
  const actions: string[] = [];
  if (a.protection_status === '산재요양' || a.protection_status === '출산전후') {
    const reason = a.protection_status === '산재요양' ? '업무상 부상·질병 요양을 위한' : '법정 출산전후휴가에 따른';
    actions.push(reason + ' 휴업 기간과 그 후 30일은 원칙적으로 해고가 금지됩니다. 휴업일과 해고일을 대조하고 법정 예외를 1350에 확인하세요.');
  } else if (a.protection_status === '육아휴직') {
    actions.push('육아휴직을 이유로 한 해고나 불이익은 금지됩니다. 휴직 중에는 사업을 계속할 수 없는 경우를 제외하고 해고할 수 없습니다.');
  }
  if (a.company_size === '모름') actions.push(sizeUnknown);
  actions.push(a.company_size === '5인 미만' ? smallFirm : remedy);
  if (a.problem_type === '계약만료') actions.push(renewal);
  if (a.advance_notice === '아니요') {
    actions.push(a.service_period === '3개월 미만'
      ? '계속근로기간이 실제로 3개월 미만이면 해고예고 의무의 예외입니다. 해고 제한과는 별도로 판단합니다.' : notice);
  }
  return actions;
}

function benefit(kind?: string) {
  switch (kind) {
    case '요양급여': return '진료기록과 재해 경위 자료를 준비하세요. 3일 이내 요양으로 치유될 수 있는 경우 요양급여는 지급되지 않습니다.';
    case '휴업급여': return '요양 때문에 일하지 못한 날과 임금 지급 내역을 대조하세요. 취업하지 못한 기간이 3일 이내이면 휴업급여는 지급되지 않습니다.';
    case '장해급여': return '치유 후 남은 장해에 관한 진단서와 등급 결정 내용을 확인하세요. 장해급여 청구권의 시효는 5년입니다.';
    case '유족급여': return '사망 경위와 가족관계, 생계 유지 관계를 정리하세요. 유족급여 청구권의 시효는 5년입니다.';
    case '간병급여': return '치유 후에도 간병이 필요하다는 의학적 소견과 실제 간병 내역을 준비하세요.';
    case '재활': return '근로복지공단에 직업훈련과 직장복귀 지원의 신청 주체와 요건을 구분해 문의하세요.';
    default: return '급여별로 필요한 서류와 청구 시효의 시작일을 근로복지공단에 확인하세요.';
  }
}

function neighbor(kind?: string) {
  switch (kind) {
    case '층간소음': return '공동주택의 층간소음은 시간대와 지속 시간을 기록하고 관리주체에 중재를 요청하세요.';
    case '반려동물': return '반려동물로 인한 소음, 안전 문제, 물림 피해를 구분하고 일시와 장소를 기록하세요.';
    case '하자·누수': return '누수 위치를 기록하고 관리주체나 점검 업체에 원인이 공용부분인지 전유부분인지 확인을 요청하세요.';
    case '경계분쟁': return '지적도와 기존 측량 자료를 대조하고 경계복원측량을 문의하세요. 담장을 임의로 옮기지 마세요.';
    case '공사소음': return '공사 현장 위치와 시간대별 소음을 기록하고 지자체 환경 부서에 측정을 문의하세요.';
    default: return '원하는 해결 방법과 지금까지의 대응 기록을 정리해 분쟁조정 가능성을 문의하세요.';
  }
}

function landlordAdvice(domain: string, sub: string, f: Facts): string[] {
  if (domain === 'jeonse-fraud') {
    if (sub === 'false-fraud-report') {
      const proof = f['fc-jf-lff2'];
      const allegation = f['fc-jf-lff1'];
      const focus = allegation === '보증금을 돌려줬는데 안 받았다고 주장'
        ? '반환했다고 보는 금액과 날짜를 신고 내용과 대조하세요.'
        : allegation === '근저당 고지를 했는데 안 했다고 주장'
          ? '계약 전후에 근저당을 설명한 시점과 방법을 구분해 적으세요.'
          : '신고 내용과 다른 점을 항목별로 정리하세요.';
      const record = proof === '계좌이체 내역' ? '은행에서 수취인·송금액·입금일이 표시된 이체확인증을 발급받으세요.'
        : proof === '카카오톡/문자 기록' ? '대화 상대와 시간, 앞뒤 내용이 함께 보이도록 대화 원본을 보관하세요.'
          : proof === '녹음' ? '보유 중인 녹음 원본을 편집하지 말고 관련 발언이 나오는 시점을 표시하세요.'
            : '반박 자료의 원본과 작성 일시를 확인하세요.';
      return [focus, record];
    }
    if (sub === 'fraud-accusation') return ['계약 당시 권리관계와 반환 자금 계획, 고지 내역을 정리하세요.', f['fc-jf-lfa2'] === '선임함' ? '선임한 변호인에게 조사 통지와 계약 자료를 전달하세요.' : '조사 일정을 확인하고 진술 전에 변호인과 상담하세요.'];
    return [sub === 'deposit-return-auction' ? '법원 사건번호와 배당 일정을 확인하세요.' : '계약 당시와 현재의 권리관계를 비교하세요.', f['fc-jf-l2'] === '즉시 반환 가능' ? '반환 금액과 수령 기록을 서면으로 남기세요.' : '미반환 잔액과 자금 조달 계획을 정리하세요.'];
  }
  const shop = domain === 'sangga';
  switch (sub) {
    case 'key-money': return [premium, f['fc-sg-lkm1'] === '직접 사용 예정' ? '직접 사용 계획만으로 거절이 정당해지지는 않습니다. 신규 계약 거절 전에 상담하세요.' : '신규 임차인과 협의한 조건과 답변을 보존하세요.'];
    case 'rent-arrears': return [shop ? '해지 전 연체액이 3기 차임액에 이르는지 계산하세요.' : '해지 전 연체액이 2기 차임액에 이르는지 계산하세요. 관리비와 월세는 구분하세요.',
      (f['fc-jeonse-lr2'] ?? f['fc-sg-lra2']) === '내용증명 발송' ? '발송본과 도달 여부, 이후 변제 내역을 대조하세요.' : '청구한 날짜와 연체액을 입금 기록과 비교하세요.'];
    case 'restoration': case 'deposit-deduction': case 'deposit-return':
      return ['통상적인 마모와 훼손을 구분하고 공제 내역과 잔액을 항목별로 정리하세요.',
        [f['fc-jeonse-lrs2'], f['fc-jeonse-ldd2'], f['fc-sg-ldr2']].some(x => x?.includes('있음')) ? '견적서와 입주·퇴거 당시 사진을 대조하세요.' : '공제 근거와 수리비 산출 자료를 확보하세요.'];
    case 'eviction': case 'contract-termination': {
      const sent = f['fc-jeonse-le2'] ?? f['fc-sg-le2'] ?? f['fc-jeonse-lct3'] ?? f['fc-sg-lct3'];
      return ['계약 종료 사유, 갱신 요구와 보증금 반환 준비를 확인하고 임의로 출입을 막지 마세요.', sent?.includes('발송') ? '통지서와 도달 기록을 보관하세요.' : '계약 종료를 알릴 수 있는 기간과 방식을 먼저 확인하세요.'];
    }
    default: return [shop ? '상가 계약과 사업자등록, 차임 납부 내역을 정리하세요.' : '계약 갱신과 주택 인도 내역을 확인하세요.',
      (shop ? f['fc-sg-l1'] === '3기 이상 연체' : f['fc-jeonse-l4'] === '미반환') ? '미정산 금액과 근거를 상대방에게 서면으로 알리세요.' : '서로 합의한 내용과 남은 쟁점을 구분하세요.'];
  }
}

export function followupChat(domain: string, role: string, sub: string, f: Facts): string[] {
  if (role === 'landlord' && ['jeonse', 'jeonse-fraud', 'sangga'].includes(domain)) return landlordAdvice(domain, sub, f);
  switch (domain) {
    case 'jeonse':
      return [sub === 'renewal-refusal' ? '원칙적으로 만료 6개월 전부터 2개월 전까지 갱신 요구가 도달했는지 확인하세요. 실거주를 이유로 거절한 경우 임대인이 실거주 의사를 증명해야 합니다.'
        : sub === 'repair' ? '수리가 필요한 부분을 사진으로 남기고 임대인에게 요청한 기록과 견적을 준비하세요.' : moving,
        f.registration === '둘 다 완료' ? '실제 인도일과 전입신고일, 확정일자를 등기부의 선순위 권리와 대조하세요.' : housing,
        ...(f.insurance === '가입함' ? [guarantee] : [])];
    case 'jeonse-fraud':
      return [sub === 'auction' ? auction : moving, f['special-law'] === '신청 완료' ? '피해자 결정 신청 접수번호로 보완 요청과 결정 통지를 확인하세요.' : '피해자 결정 신청과 경찰 신고는 별개입니다. 전세피해지원센터에서 신청 요건과 서류를 확인하세요.', housing];
    case 'sangga':
      return [sub === 'key-money-recovery' ? premium : sub === 'renewal-refusal' ? '원칙적으로 만료 6개월 전부터 1개월 전까지의 갱신 요구와 총 임대차 기간, 법정 거절 사유를 확인하세요.' : sub === 'rent-increase' ? rent : '점포 인도일과 사업자등록 신청일, 계약 종료 통지를 확인하세요.',
        f['fc-sg-t2'] === '예' ? '사업자등록 내역과 실제 영업 장소, 확정일자를 대조하세요.' : '사업자등록 신청 여부와 점포 인도 자료를 확인하세요.'];
    case 'retirement':
      return [severance, f['fc-r-v3'] === 'DC형' ? '퇴직연금 사업자에서 연도별 부담금 납입 내역을 받아 미납액을 확인하세요.' : sub === 'interim-settlement' ? '중간정산은 법정 사유와 사용자의 동의 여부를 확인하세요.' : payout, ...(f['fc-r-v2'] === '예' ? ['산정서와 임금명세서의 근무기간과 금액을 대조하세요.'] : [])];
    case 'dismissal':
      if (role === 'employer') return [f['fc-d-e1'] === '예' ? '서면에 해고 사유와 시기, 도달일이 확인되는지 점검하세요.' : '사업장 규모와 서면 통지 의무, 취업규칙상 절차를 확인하세요.', notice];
      return [...(!f['fc-d-v4'] ? [sizeUnknown] : []), f['fc-d-v4'] === '아니오' ? smallFirm : remedy, sub === 'contract-non-renewal' ? renewal : notice,
        ...(f['fc-d-v1'] === '구두 통보만 받음' ? ['통보 일시와 발언, 이후 출근 지시를 보관하고 서면 통지 의무 적용을 확인하세요.'] : [])];
    case 'small-claims':
      return [f['fc-sc-p1'] === '3,000만원 초과' ? large : small, f['fc-sc-p3'] === '아니오' ? '주소를 모르면 지급명령 송달에 어려움이 있습니다. 법원에 주소 보정과 소송 절차를 문의하세요.' : order];
    case 'bankruptcy':
      return [f['fc-bk-d4'] === '예' ? '이전 면책 확정일을 확인하세요. 파산면책 후 7년, 개인회생 면책 후 5년이 지나지 않았다면 면책허가에 영향을 줄 수 있습니다.' : discharge,
        f['fc-bk-d3'] === '도박/사치/투기' ? '재산 감소와 채무 증가 경위를 정리하고 법원의 재량면책 가능성을 상담하세요.' : '채권자와 재산, 소득, 가족의 생활비를 빠짐없이 정리하세요.'];
    case 'child-support':
      return [sub === 'past-support' ? '양육비를 미리 정하지 않은 경우 자녀가 성년이 된 때부터 과거 양육비 시효가 진행될 수 있습니다. 이미 정한 금액의 미지급분과 구분하세요.' : '매월 받아야 할 금액과 입금일, 미지급분을 표로 만드세요.',
        f['agreement-type'] === '법원 판결/조정' ? support
          : f['agreement-type'] === '협의이혼 시 합의' ? '법원에서 작성한 양육비부담조서가 있는지 확인하세요. 사적 합의서와 효력이 다릅니다.'
          : !f['agreement-type'] ? '양육비를 정한 자료를 찾아 법원이나 양육비이행관리원에 집행권원인지 먼저 확인하세요.' : title];
    case 'neighbor-dispute':
      return [neighbor(({ 'floor-noise':'층간소음', 'water-leak':'하자·누수', 'construction-noise':'공사소음', 'boundary-fence':'경계분쟁', pet:'반려동물' } as Facts)[sub]),
        f['fc-nd-v2'] === '예' ? '접수번호와 조치 이후 다시 발생한 날짜를 정리하세요.' : '날짜별 피해 일지와 기존 요청 내역을 준비하세요.'];
    case 'real-estate-sale':
      return [sub === 'defect-found' ? defect : sub === 'deposit-return' ? deposit : '등기사항증명서와 특약, 잔금일과 인도·등기 준비 내역을 대조하세요.',
        role === 'seller' ? (f['fc-rs-s2'] === '예' ? '잔금 수령증과 이전등기 서류의 교부 기록을 확인하세요.' : '본인의 이행 준비와 잔금 지급 요구가 도달했는지 확인하세요.')
          : f['fc-rs-b1'] === '예' ? '계약서 원본과 설명자료, 입금 내역을 확보하세요.' : '문자와 송금 내역에서 합의된 목적물과 매매대금을 확인하세요.'];
    case 'industrial-accident1':
      if (sub === 'death-survivor') return [benefit('유족급여'),
        f['fc-ia1-v1'] === '예' ? '유족급여와 장례비 각각의 접수 내역을 확인하세요.' : '근로복지공단에 유족급여와 장례비 청구인을 각각 문의하세요.',
        ...(f['fc-ia1-v2'] === '비협조적/방해' ? ['사업주가 협조하지 않아도 청구할 수 있습니다. 재해 경위를 확인할 다른 자료를 근로복지공단에 문의하세요.'] : [])];
      return [f['fc-ia1-v1'] === '예' ? '접수번호와 보완 기한을 확인하세요.' : direct, sub === 'commute-accident' ? '출퇴근 경로와 경유지, 경로를 벗어났다면 그 이유를 정리하세요.' : '업무 내용과 증상 발생 시점, 근무 기록을 준비하세요.', benefit('요양급여')];
    case 'industrial-accident2': {
      const status = f['fc-ia2-v1'];
      return [status === '불승인' ? appeal : status === '심사 중' ? '접수번호와 보완 기한을 확인하세요.' : status === '승인' ? '승인 범위와 기간, 급여 지급 내역을 확인하세요.' : '근로복지공단에 급여별 접수 여부와 청구 방법을 문의하세요.',
        ...(sub === 'survivor-benefit' && ['일부만 있음', '없음'].includes(f['survivor-records'])
          ? ['근로복지공단에 가족관계와 생계 유지 관계를 확인할 대체 자료를 문의하세요.'] : []),
        sub === 're-treatment' ? '치유 뒤 재발·악화와 적극적인 치료 필요성에 대한 소견을 준비하세요.' : benefit(({ 'medical-benefit':'요양급여', 'temporary-disability':'휴업급여', 'disability-benefit':'장해급여', 'survivor-benefit':'유족급여' } as Facts)[sub])];
    }
    case 'unemployment':
      return [sub === 'during-benefits' ? '실업인정일을 확인하고 일한 날짜와 소득 내역을 고용센터에 신고하세요.' : period,
        f['fc-u-v1'] === '자발적 퇴사' || sub === 'voluntary-quit' ? '불가피한 퇴직 경위와 이를 증명할 자료를 준비하고 고용센터에 정당한 이직 사유를 문의하세요.' : days,
        f['fc-u-v3'] === '예' ? '이직확인서의 사유와 보수 지급 기초일수를 대조하세요.' : '고용24에서 이직확인서 처리 여부를 확인하세요.',
        ...(sub === 'other' ? [dailyGuide] : [])];
    case 'sexual-harassment':
      if (role !== 'victim') return [f['company-investigation'] === '징계위원회 예정' ? '징계 사유와 소명 기한을 확인하세요.' : '통지받은 내용과 본인의 설명을 따로 정리하세요.', '신고자에게 직접 연락하지 말고 조사 담당자를 통해 자료를 제출하세요.'];
      return [workplace, f['company-report'] === '아직 안 함' ? '회사 신고 창구와 원하는 분리·보호 조치를 확인하세요.' : '신고 및 회사 조치 내역이 있다면 보관하고 1350에 상담하세요.',
        ...(f.retaliation && f.retaliation !== '없음' ? ['불이익 발생일과 신고 전후의 근무조건 변화를 기록하고 즉시 상담하세요.'] : [])];
    case 'dui':
      if (role === 'falsely_accused') return [f.evidence === '없음' ? '주변 CCTV 위치와 보존 요청 방법을 확인하세요.' : '측정 및 운전 여부에 관한 자료를 원본 그대로 보존하세요.', licence];
      return [...(f.accident && f.accident !== '사고 없음' ? [crash] : []),
        sub === 'license' ? licence : '측정 일시와 수치, 단속 통지서와 면허 처분서를 구분해 보관하세요.',
        f['prior-record'] && f['prior-record'] !== '초범' ? repeat : '측정 거부 여부와 측정 결과를 구분하고 적용 조항을 확인하세요.'];
    case 'traffic-accident': {
      const victim = role === 'victim';
      const video = victim ? f['fc-ta-v1'] : f['fc-ta-o1'];
      const records = video === '예' ? '블랙박스 원본이 덮어쓰기 되기 전에 보존하세요.'
        : video === '아니오' ? '주변 CCTV 위치와 시간대를 기록하고 보존을 요청하세요.'
          : '차량 영상 유무와 주변 CCTV 위치를 확인하고 보존을 요청하세요.';
      if (!victim) {
        const actions = [crash, records, insured];
        if (f['fc-ta-o2'] === '중상해' || f['fc-ta-o2'] === '사망') actions.push('조사 일정과 사고 관련 기록을 확인하고 변호인과 신속히 상담하세요.');
        if (f['fc-ta-o3'] === '예') actions.push('보험사에 사고 접수번호와 담당자, 보장 범위를 확인하세요.');
        if (f['fc-ta-o4'] === '합의 완료') actions.push('합의서 사본과 실제 지급 기록을 함께 보관하세요.');
        return actions;
      }
      const actions = [crashVictim];
      if (f['fc-ta-v2'] === '입원/수술 필요' || f['fc-ta-v2'] === '병원 치료 필요') actions.push('필요한 치료를 먼저 받고 진료기록과 진료비 영수증을 보관하세요.');
      actions.push(records);
      const claim = f['fc-ta-v3'] === '아니오' ? '본인 보험사에 무보험 사고의 보장 여부와 필요한 서류를 문의하세요.'
        : f['fc-ta-v3'] === '예' ? '상대방 보험사와 사고 접수번호, 담당자를 확인하세요.'
          : '상대방의 보험 가입 여부와 사고 접수 방법을 확인하세요.';
      actions.push(claim);
      if (f['fc-ta-v4'] === '예') actions.push('신고 시각과 접수한 경찰서, 사건번호를 적어 두세요.');
      if (f['fc-ta-v5'] === '예') actions.push('과실비율 산정 근거를 요청하고 신호·차선·충돌 위치를 사고 기록과 대조하세요.');
      return actions;
    }
    case 'drug-crime':
      return [f['investigation-stage'] === '긴급체포/구속' ? custody : '수사기관의 요청 내용, 조사 일정과 변호인 참여 방법을 확인하세요.',
        role === 'falsely_accused' ? (f['test-method'] === '아직 안 받음' ? '검사 절차와 처방약 제출 방법을 문의하세요.' : '검사 일시와 결과지, 복용한 처방약 내역을 정리하세요.') : '문서에 적힌 물질 분류와 혐의 행위를 구분하고 관련 자료를 보존하세요.'];
    case 'prostitution':
      if (role === 'victim') return [f['current-safety'] === '안전함' ? '현재 안전한 곳에서 1366에 필요한 의료·주거·법률 지원을 문의하세요.' : exploitation, protectedVictim];
      return [f['minor-involved'] === '미성년자' ? '사건 당시 연령과 경위를 확인하고 아동·청소년 보호 관련 법률의 적용을 변호인과 상의하세요.' : '조사 통지서의 혐의와 일시를 확인하고 변호인 참여 방법을 문의하세요.', '관련자에게 직접 연락하지 말고 기존 자료를 변경하지 마세요.'];
    default: return [];
  }
}

export function followupStep(domain: string, a: Facts): string[] {
  switch (domain) {
    case 'jeonse':
      return [...(a.auction_notice === '예' ? [auction] : []),
        ...(a.problem_type === '보증금 미반환' ? [moving] : []),
        ...(a.deposit_insurance === '예' && (a.problem_type === '보증금 미반환' || a.auction_notice === '예' || a.fraud_suspicion === '예') ? [guarantee] : []),
        ...(a.fraud_suspicion === '예' ? ['전세피해지원센터(1533-8119)에 피해자 결정 신청과 긴급 지원을 문의하세요.'] : []), housing];
    case 'jeonse-fraud':
      return [...(a.auction_status === '경매진행중' ? [auction] : []),
        ...(a.housing_need === '긴급주거필요' ? ['전세피해지원센터에 긴급 주거지원과 입주 가능 시점을 먼저 문의하세요.'] : []),
        a.victim_recognition === '신청함' ? '피해자 결정 신청 접수번호와 보완 요청, 결정 통지 여부를 확인하세요.' : '경찰 신고와 별개로 임차주택 소재지 관할 지자체에 피해자 결정 신청 절차를 문의하세요.'];
    case 'sangga': {
      const issues = [a.problem_type, a.issue_type];
      const actions = a.premium_issue === '권리금문제있음' || issues.includes('권리금') ? [premium] : [];
      if (issues.includes('차임증감')) actions.push(rent);
      return actions.length ? actions : ['점포 인도와 사업자등록 신청을 모두 갖춘 다음 날부터 대항력이 생기는 것이 원칙입니다.'];
    }
    case 'retirement':
      return [severance, ...(a.problem_type === '퇴직금 미지급' ? [payout] : []),
        ...(a.pension_type === 'DC' ? ['DC형은 연도별 임금총액과 회사 부담금 납입 내역을 먼저 대조하세요.'] : [])];
    case 'dismissal': return dismissal(a);
    case 'small-claims':
      return [a.claim_amount === '3000만원초과' ? large : small,
        ...(a.evidence_level === '부족' ? ['계약서가 없어도 대화와 이체 기록에서 지급 약속과 기한을 확인하세요.'] : [])];
    case 'bankruptcy':
      return [...(['압류중', '소송중', '추심중'].includes(a.creditor_action) ? [insolvency] : []), discharge];
    case 'child-support':
      if (a.has_execution_title === '모름') return ['가정법원이나 양육비이행관리원에서 보유한 문서가 집행권원인지 먼저 확인하세요.'];
      if (a.has_execution_title === '없음') return [title];
      return a.support_status === '미합의' ? ['양육비를 정한 문서가 있는지 먼저 확인하세요.'] : [support];
    case 'neighbor-dispute':
      return a.physical_harm === '있음' ? [] : [
        ...(['반려동물','층간소음','하자·누수','경계분쟁'].includes(a.dispute_type) ? [neighbor(a.dispute_type)] : []),
        ...(a.mediation_interest === '관심있음' ? ['조정을 원한다면 요청 사항과 기존 답변을 정리하고 관할 조정기관을 확인하세요.'] : [])];
    case 'real-estate-sale':
      if (a.problem_type === '하자' || a.problem_type === '기타' && a.issue_type === '하자') return [defect];
      return a.problem_type === '계약해제' ? [deposit] : [];
    case 'industrial-accident1':
      if (a.injury_severity === '사망') return [benefit('유족급여')];
      return [...(a.employer_report === '거부함' || a.employer_pressure === '압박있음' ? [direct] : []),
        ...(a.accident_type === '과로·스트레스' ? ['업무량 변화와 직장 내 괴롭힘 등 스트레스 요인, 발병 시점을 시간순으로 정리하세요.'] : []),
        ...(a.accident_type === '출퇴근재해' ? ['통상 경로와 사고 장소, 경로를 벗어난 이유를 기록하세요.'] : [])];
    case 'industrial-accident2':
      if (a.claim_status === '불승인' || a.claim_status === '승인' && a.objection_interest === '불복검토') {
        // 단계형은 결과 카드의 재심사 안내에 행정소송 기한도 포함된다.
        return a.benefit_type ? [reviewDeadline, benefit(a.benefit_type)] : [];
      }
      return [benefit(a.benefit_type)];
    case 'unemployment':
      if (a.special_case && a.special_case !== '해당없음') return [];
      return [a.application_timing === '아직퇴직전' ? '퇴직 전이라면 근로조건과 퇴직 사유를 확인할 자료를 보관하세요.' : period, days,
        ...(a.special_case === '해당없음' && a.application_timing !== '아직퇴직전' ? [dailyGuide] : [])];
    case 'sexual-harassment':
      return a.perspective === '피해' && a.harassment_type === '직장내'
        ? [workplace, ...(a.workplace_action === '불이익' ? ['신고 전후의 근무조건과 불이익이 발생한 날짜를 기록해 1350에 문의하세요.'] : [])] : [];
    case 'dui':
      return [...(a.progress_stage === '신고전' && a.accident_involved && a.accident_involved !== '사고없음' ? [crash] : []),
        ...(a.prior_offense === '2회이상' ? [repeat] : []),
        ...(a.license_status === '정지' || a.license_status === '취소' ? [licence] : [])];
    case 'traffic-accident':
      return [...(a.progress_stage === '사고직후' ? [a.perspective === '피해' ? crashVictim : crash] : []),
        ...(a.perspective === '혐의' ? [insured] : [])];
    case 'drug-crime':
      return a.detention_status === '구속' ? [custody] : [];
    case 'prostitution':
      return a.perspective === '피해' ? [exploitation, protectedVictim] : [];
    default: return [];
  }
}
