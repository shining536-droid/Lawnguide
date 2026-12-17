import type { FAQ, SpokePage, SpokeSection } from './spoke-pages';

// 같은 고용보험 관련 통지라도 다투는 처분에 따라 절차가 달라진다.
const days = '처분이 있음을 안 날부터 90일 이내';
const review = '심사 결정에 이의가 있으면 그 결정이 있음을 안 날부터 90일 이내에 고용보험심사위원회에 재심사를 청구할 수 있습니다.';
const benefit = `고용보험법 제87조 제2항에 따라 실업급여 심사청구는 ${days}에 해야 합니다. 처분한 고용센터를 거쳐 고용보험심사관에게 청구서를 제출하세요.`;
const insurance = '고용보험법 제17조에 따른 피보험자격 취득·상실 확인에 대해서는 그 확인이 있음을 안 날부터 90일 이내에 근로복지공단을 거쳐 고용보험심사관에게 심사를 청구할 수 있습니다.';
const record = '처분서와 수령 기록을 보관하세요. 처분을 알게 된 날짜, 다투는 내용, 원하는 결과와 그 근거를 적으세요. 담당자에게 문의하거나 정정을 요청하는 동안에도 청구 기한을 따로 관리하세요.';
const administrative = '일반 행정심판은 원칙적으로 처분이 있음을 알게 된 날부터 90일 이내에 청구해야 하며, 처분이 있었던 날부터 180일이 지나면 원칙적으로 청구할 수 없습니다. 기간 예외와 불복 안내의 누락 여부는 별도로 확인하세요.';
export const lawsuit = '취소소송은 원칙적으로 처분을 안 날부터 90일 이내, 처분이 있은 날부터 1년 이내에 제기합니다. 적법한 행정심판을 거쳤다면 재결서 정본을 송달받은 날과 재결이 있은 날을 각각 기준으로 기간을 확인하세요. 특별 규정과 기간 예외도 확인해야 합니다.';

function route(title: string, paragraphs: string[], question: string, answer: string) {
  const section: SpokeSection = { title, content: paragraphs.map(text => `<p>${text}</p>`).join('') };
  const faq: FAQ = { question, answer };
  return { section, faq };
}

export const benefitReview = route(
  '실업급여 처분에 이의가 있을 때',
  [benefit, review, record],
  '급여 신청과 심사청구는 기한이 같은가요?',
  `심사청구는 이미 받은 처분에 이의를 제기하는 절차입니다. ${benefit} ${review}`,
);

const parental = `육아휴직급여 부지급 처분은 ${days}에 처분한 고용센터를 거쳐 고용보험심사관에게 심사를 청구할 수 있습니다.`;
export const parentalReview = route(
  '육아휴직급여 부지급을 다투는 기한',
  [parental, review, record],
  '이의는 어디에 언제 제기하나요?',
  parental + ' ' + review,
);

export const insuranceReview = route(
  '피보험자격 확인과 급여 처분을 구분하세요',
  [insurance, benefit, review, record],
  '가입 기록과 구직급여 불인정을 모두 다투려면 어떻게 하나요?',
  `두 통지의 내용과 각각 알게 된 날을 기록하세요. ${insurance} ${benefit} ${review}`,
);

export const appointmentReview = route(
  '가입 신청 반려와 피보험자격 확인은 어떻게 구분하나요?',
  ['통지서의 제목과 근거 조문을 확인하세요. 가입 신청 자체를 반려한 처분에는 일반 행정심판이나 취소소송이 가능한지 우선 확인하세요.', administrative, lawsuit, insurance, benefit, review],
  '임용 후 가입 신청 기한과 불복 기한은 어떻게 다른가요?',
  '가입 신청은 원칙적으로 임용일부터 3개월 이내입니다. 가입 신청 반려, 피보험자격 확인, 급여 불인정은 각각 다른 판단입니다. 통지별로 처분을 안 날과 적용 절차를 확인하세요.',
);

export const grantReview = route(
  '사업주 장려금 환수에 대한 불복 기한',
  ['고용보험법 제35조에 따른 사업주 지원금 반환명령은 제87조의 실업급여 심사청구 대상에 포함되지 않습니다. 처분서에서 지원사업명, 근거 법률, 처분청과 불복 안내를 확인하세요.', administrative, lawsuit, record],
  '고용보험심사관에게 먼저 심사를 청구해야 하나요?',
  '사업주 장려금 반환명령에는 실업급여 심사·재심사 절차를 적용하지 않습니다. 특별한 규정이 없으면 행정심판을 거치지 않고 취소소송을 제기할 수도 있습니다. 통지서를 받은 즉시 각 절차의 기한을 따져 보세요.',
);

export const employeeEligibility = '일반 근로자는 원칙적으로 이직일 이전 18개월 동안 피보험 단위기간이 합계 180일 이상이어야 합니다. 보수 지급의 기초가 된 날을 세므로 달력상 재직 일수와 다를 수 있습니다. 일용근로자·초단시간근로자 등은 별도 요건이나 기준기간을 확인하세요. 일할 의사와 능력이 있고 실업 상태에서 적극적으로 재취업을 위해 노력해야 합니다.';
export const benefitPeriod = '구직급여는 원칙적으로 이직일 다음 날부터 12개월 안에서 정해진 급여일수 한도까지 지급됩니다. 늦게 신청하면 남은 급여일수를 다 쓰지 못할 수 있습니다. 퇴직 후 지체 없이 구직신청과 수급자격 인정신청을 하세요. 실업 신고는 원칙적으로 고용센터에 출석해서 합니다. 이후 지정된 실업인정일에 재취업 활동을 증명하세요.';
export const postponement = '당장 취업이 어렵다면 고용센터에 수급기간 연기 대상인지 확인하세요. 법정 사유로 취업할 수 없는 사실을 수급기간 중 신고하면 해당 기간을 더할 수 있고, 전체 수급기간은 최장 4년입니다. 연기 중 구직급여가 자동으로 지급되는 것은 아닙니다.';
export const medicalNotice = '고용보험법 제48조 제3항 제2호에는 별도 특례가 있습니다. 질병·부상으로 3개월 이상 요양이 필요해 퇴직했고 그동안 취업활동이 어려웠음이 주치의의 구체적인 소견과 사업주의 의견으로 확인되면 최초 요양일에 연기 신고를 한 것으로 봅니다. 이 요건은 퇴직 사유 자체를 판단하는 기준과 구분하세요.';
export const earlyClaim = '조기재취업수당 청구서는 원칙적으로 재취업하거나 사업을 시작한 날부터 12개월 이후에 제출합니다. 이직 당시 65세 이상으로 65세 전부터 65세가 될 때까지 피보험자격을 유지한 사람은 재취업일이나 사업 시작일부터 청구할 수 있습니다. 이 경우 6개월 이상 계속 고용되거나 사업을 계속할 것으로 인정되는지 등 특례 요건을 확인하세요.';
export const dailyAmount = '일반 근로자는 원칙적으로 마지막 이직 때의 평균임금을 바탕으로 기초일액을 정합니다. 통상임금과의 비교, 예외 산정, 상한·하한을 거치므로 통장에 입금된 월급만으로 일액을 확정할 수 없습니다. 고용센터에 적용 임금과 1일 소정근로시간을 확인하세요.';
export const sanction = '반환액과 추가징수액은 따로 계산합니다. 고용보험법 제62조에 따른 추가징수 한도는 부정하게 받은 구직급여액의 2배이고, 사업주와 공모한 경우에는 5배까지입니다. 사업주의 거짓 신고나 증명 등 사업주에게 책임이 있는 사정이 부정수급에 포함됐는지 확인하세요. 통지서에서 대상 기간과 공모를 인정한 근거, 산정 내역을 구분하세요.';

export const diagnosisLink = '<p><a href="/chat?domain=unemployment" style="display:inline-block;margin-top:12px;padding:10px 20px;background:#f4c430;color:#1a1a1a;border-radius:6px;font-weight:bold">실업급여 상담 준비사항 점검하기 →</a></p>';

type Source = NonNullable<SpokePage['sources']>[number];

export function law(article: string, name = '고용보험법'): Source {
  return { label: `${name} 제${article}`, url: `https://www.law.go.kr/법령/${name.replace(/ /g, '')}/제${article}` };
}

export const departureReasons: Source = {
  label: '고용보험법 시행규칙 별표 2 · 정당한 이직 사유',
  url: 'https://www.law.go.kr/flDownload.do?bylClsCd=110201&flSeq=160133181&gubun=',
};
export const appealSources = [law('87조'), law('90조')];
export const administrativeSources = [law('27조', '행정심판법'), law('18조', '행정소송법'), law('20조', '행정소송법')];
export const wageSources = [law('45조'), law('46조')];
export const employeeSources = [law('40조'), law('41조'), law('42조'), law('48조'), law('58조'), departureReasons];

// 모든 항목은 독자가 처분 사유와 실제 기록을 대조할 수 있도록 질문별로 선택한다.
export const faq = {
  reason: {
    question: '이직확인서의 사유가 실제와 다르면 어떻게 하나요?',
    answer: '회사에 정정을 요청하고 고용센터에 실제 이직 사유와 근거를 제출하세요. 요청한 날짜와 회신을 남기고 실업 신고도 함께 진행하세요.',
  },
  days: {
    question: '입사한 지 6개월이면 180일이 되나요?',
    answer: '보수를 지급하는 기초가 된 날을 합산합니다. 무급으로 쉰 날이 있다면 달력상 6개월과 차이가 납니다. 이직확인서의 피보험 단위기간을 확인하세요.',
  },
  installment: {
    question: '당장 전액을 납부하기 어렵다면요?',
    answer: '고지서의 납부 기한 전에 담당 기관에 분할 납부가 가능한지 확인하세요. 납부 일정 협의와 처분을 다투는 기한을 모두 관리해야 합니다.',
  },
  criminal: {
    question: '반환만 하면 다른 절차도 끝나나요?',
    answer: '지급 제한, 반환, 추가징수는 각각 확인해야 합니다. 부정수급에 관한 형사절차가 별도로 진행될 수도 있어 출석 요청 등 추가 통지를 확인하세요.',
  },
  abroad: {
    question: '본국에서 이미 보험료를 냈다면요?',
    answer: '어느 나라의 어떤 보험인지와 국내 근무 형태를 확인하세요. 파견·채용 관계와 가입 기록을 제출해 국내 고용보험 적용 여부를 따로 확인해야 합니다.',
  },
  mixed: {
    question: '폐업 전 근로자로 일한 기간도 있어요.',
    answer: '근로자와 자영업자의 자격 취득·상실 이력과 이전 급여 수급 기록을 함께 제시하세요. 적용할 수급자격과 기간 계산을 구분해 문의하세요.',
  },
  selfperiod: {
    question: '폐업 후 세금 신고가 끝날 때까지 기다려야 하나요?',
    answer: '폐업 후 지체 없이 고용센터에 실업 신고를 진행하고 제출 가능한 장부와 추후 보완할 자료를 확인하세요. 수급기간은 원칙적으로 폐업일 다음 날부터 12개월입니다.',
  },
  travel: {
    question: '편도 90분을 꼭 넘어야 하나요?',
    answer: '기준은 출근과 퇴근을 합한 왕복 3시간 이상입니다. 방향별 소요시간이 다를 수 있으니 실제 출퇴근 시각에 맞춰 각각 기록하세요.',
  },
  late: {
    question: '회사 신고가 늦어지면 수급기간도 늦게 시작되나요?',
    answer: '원칙적인 기준은 실제 이직일 다음 날입니다. 회사의 신고를 기다리기보다 고용센터에 지금 신청할 방법과 추가할 자료를 문의하세요.',
  },
  ordinary: {
    question: '평균임금이 통상임금보다 낮으면요?',
    answer: '제45조 제1항에 따른 금액이 통상임금에 못 미치면 통상임금을 기초일액으로 삼습니다. 마지막 이직 당시 일용근로자였다면 이 비교 규정은 적용되지 않습니다.',
  },
  amount: {
    question: '기초일액을 그대로 받나요?',
    answer: '일반 근로자의 구직급여일액은 원칙적으로 기초일액의 60%입니다. 상한과 최저구직급여일액 적용 여부를 살펴야 합니다. 이직 전 1일 소정근로시간도 확인하세요.',
  },
  promise: {
    question: '실업 신고 전부터 채용이 약속돼 있었다면요?',
    answer: '실업 신고 전 채용을 약속한 사업주에게 고용된 경우 조기재취업수당 지급에서 제외됩니다. 채용 제안과 확정 시점이 드러나는 기록을 준비하세요.',
  },
  notify: {
    question: '수당 심사 중에는 재취업 신고를 미뤄도 되나요?',
    answer: '실업인정 기간 중 취업 여부는 별도 신고 사항입니다. 실제 업무를 시작하면 바로 센터에 알리고 신고 방법을 확인하세요.',
  },
  grantamount: {
    question: '지원금 전액이 반환 대상인가요?',
    answer: '대상 근로자와 지급 회차별로 위반 사실, 지급 근거와 환수 근거를 비교하세요. 구직급여 부정수급의 추가징수 기준을 사업주 장려금에 그대로 적용할 수 없습니다.',
  },
  lawsuit: {
    question: '같은 날 여러 처분을 받았다면요?',
    answer: '각 처분의 명칭과 처분청, 처분을 안 날, 다툴 금액과 취소를 구하는 범위를 구분해 두세요. 일부만 다투다 다른 처분의 기한을 놓치지 않도록 주의하세요.',
  },
  penalty: { question: '이미 받은 급여에 대해 추가징수 통지가 왔어요.', answer: sanction },
  extend: { question: '당분간 취업할 수 없다면 어떻게 하나요?', answer: postponement },
  bully: {
    question: '어떤 행동이 직장 내 괴롭힘에 해당하나요?',
    answer: '직장에서의 지위나 관계상 우위를 이용해 업무상 적정 범위를 넘어 신체적·정신적 고통을 주거나 근무환경을 악화시키는 행위인지 살핍니다.',
  },
  officer: {
    question: '기관에 문의만 해도 가입 신청이 되나요?',
    answer: '의사 확인과 가입 신청 접수는 구분됩니다. 직접 신청하는 경우에도 접수처와 접수일을 확인하고 제출한 서류와 접수증을 보관하세요.',
  },
  officerbenefit: {
    question: '가입이 인정되면 구직급여도 자동으로 지급되나요?',
    answer: '가입 인정 기간과 피보험 단위기간, 이직 경위와 현재 구직 가능 여부 등을 고용센터에서 따로 심사합니다. 퇴직했다면 실업 신고를 서두르세요.',
  },
  otherwork: {
    question: '같은 일은 못 해도 다른 일은 할 수 있어요.',
    answer: '현재 가능한 근무시간과 직무 범위를 구체적으로 설명하세요. 해당 범위에서 실제로 구직한 자료를 준비하고 이전 업무와 무엇이 다른지 밝히세요.',
  },
} satisfies Record<string, FAQ>;

export function checklist(steps: string[], link = true): SpokeSection {
  return {
    title: `지금 확인할 ${steps.length}단계`,
    content: '<ol style="list-style:decimal;padding-left:1.5em">' + steps.map(step => `<li>${step}</li>`).join('') + '</ol>' + (link ? diagnosisLink : ''),
  };
}

export function employeeChecklist(action: string): SpokeSection {
  return checklist([
    '이직확인서에서 이직일과 신고된 사유를 확인하세요.',
    '피보험 단위기간과 현재 구직할 수 있는 상태인지 확인하세요.',
    action,
    '실제 퇴사 경위를 보여 주는 자료를 날짜순으로 모으세요.',
    '퇴직 후 지체 없이 실업을 신고하고 첫 실업인정일을 확인하세요.',
  ]);
}

export function documents(items: string[], ...notes: string[]): SpokeSection {
  return {
    title: '준비할 자료와 확인할 기준',
    content: '<ul style="list-style:disc;padding-left:1.5em">' + items.map(item => `<li>${item}</li>`).join('') + '</ul>' +
      notes.map(text => `<p>${text}</p>`).join(''),
  };
}
