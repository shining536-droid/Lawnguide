import annualRates from '@/data/annual-rates.json';
import { exploitation, followupChat, followupStep } from './diagnosis-followup';

/** 두 화면이 함께 쓰는 주의사항. 조건이 확인된 경우에만 해당 절차를 설명한다. */
const schoolAppeal = '결정통지서를 받으면 처분일과 처분을 안 날을 따로 적으세요. 취소심판은 원칙적으로 안 날부터 90일, 처분일부터 180일 안에 청구해야 합니다. 두 기한과 불복 고지, 예외를 즉시 확인하세요.';
const indecentAssault = '형법상 강제추행의 공소시효는 원칙적으로 10년입니다. 범행일과 피해자의 당시 나이, 시효 연장·배제 특례를 따로 확인하세요.';
const insult = '모욕죄 고소기간은 원칙적으로 범인을 알게 된 날부터 6개월입니다. 실명 확인 전에도 작성자를 특정할 수 있었는지 확인하고 그 날짜를 따로 적으세요.';
const wages = '정기임금의 소멸시효는 원칙적으로 각 지급일을 기준으로 3년입니다. 월별 지급일과 미지급액을 적고 시효가 임박했다면 즉시 법률상담을 받으세요.';
const minimum = '일한 연도별 시급과 최저임금에 포함되는 임금 항목을 대조하세요. ' +
  Object.entries(annualRates).slice(-2).reverse()
    .map(([year, rate]) => year + '년 시간당 ' + rate.hourly.toLocaleString('ko-KR') + '원').join(', ') + '입니다.';
const seizure = '집행 서류와 사건번호를 준비하고 법원에 중지·금지명령을 신청할 수 있는지 바로 상담하세요. 신청만으로 집행이 멈추지는 않습니다.';
const noIncome = '앞으로 계속 또는 반복해 받을 소득을 입증할 수 있는지 확인하고, 어렵다면 개인파산 등 다른 절차도 상담하세요.';
const violence = '지금 위험하면 안전한 곳으로 이동해 112에 신고하세요. 여성긴급전화 1366에서 상담과 보호시설 연계를 받을 수 있습니다.';
const stalking = '접근이나 위협이 계속되면 안전한 곳에서 즉시 112에 신고하세요. 상대방을 직접 만나 경고할 필요는 없습니다.';
const childSafety = '먼저 아이를 안전한 곳으로 옮기고 위험하면 112에 신고하세요. 반복해서 진술을 요구하지 말고 전문기관에 도움을 요청하세요.';
const recording = '영상이나 사진을 새로 내려받거나 복제하지 마세요. 다른 사람에게 보내지 말고 게시 주소(URL)·계정·시각만 적어 두세요. 기존 파일 처리는 수사기관에 문의하세요.';
const phishing = '돈을 보냈다면 금액과 관계없이 즉시 112와 금융회사에 연락해 지급정지를 요청하세요. 의심되는 기기 대신 안전한 전화기를 이용하세요.';
const assault = '단순폭행은 1심 판결 선고 전 명시한 처벌불원 의사가 중요합니다. 합의만으로 처벌이 면제되지는 않으며 상해·특수폭행에는 같은 규칙이 적용되지 않습니다.';
const forcedShare = '유류분 반환청구는 상속개시와 반환 대상 증여 또는 유증 사실을 모두 안 때부터 1년, 상속개시부터 10년의 시효를 함께 확인하세요.';
const succession = '사망 사실과 자신이 상속인이 된 사실을 모두 안 날을 기록하세요. 상속포기·한정승인은 원칙적으로 그날부터 3개월 이내에 가정법원에 신고합니다.';
const excessDebt = '재산 처분을 보류하세요. 중대한 과실 없이 기간 내 채무 초과를 몰랐다가 단순승인한 경우, 채무 초과를 안 날부터 3개월 내 특별한정승인이 가능한지 즉시 상담하세요.';
const taxReturn = '상속세 신고 대상이라면 원칙적으로 상속개시일이 속하는 달의 말일부터 6개월 이내입니다. 국외 주소 등 예외는 세무서에 확인하세요.';
const parenting = '미성년 자녀의 생활과 안전을 먼저 확인하고 양육자·양육비·면접교섭에 관해 합의된 점과 남은 쟁점을 나누어 적으세요.';
const pupil = '위험이 계속되면 안전한 곳에서 112에 신고하고 학교에 분리·보호조치와 상담 지원을 요청하세요.';
const distribution = '배당기일과 배당표를 확인하세요. 이의가 있으면 기일 전 상담하고, 이의 진술 후 필요한 소 제기와 배당기일부터 1주 이내 집행법원 증명서류 제출 요건을 확인하세요.';
const payment = '법원의 대금지급기한 통지서를 확인하세요. 원칙적으로 매각허가결정 확정일부터 1개월 안의 날로 법원이 정합니다.';

type Facts = Record<string, string>;

// 채무자회생법 제579조. 한쪽의 초과는 다른 쪽의 미확인보다 먼저 안내한다.
function debtLimits(unsecured?: string, secured?: string) {
  const limits = '개인회생 채무 한도는 무담보 10억원 이하, 담보부 15억원 이하입니다.';
  if (unsecured === '10억원초과' || secured === '15억원초과') {
    return limits + ' 선택한 금액이 한도를 넘습니다. 담보로 보장되는 금액을 다시 계산하고 일반회생 등 다른 절차도 상담하세요.';
  }
  if (unsecured !== '10억원이하' || !['15억원이하', '없음'].includes(secured ?? '')) {
    const missing = [unsecured !== '10억원이하' && '무담보', !['15억원이하', '없음'].includes(secured ?? '') && '담보부'].filter(Boolean);
    return limits + ' 확인되지 않은 잔액은 ' + missing.join('·') + ' 채무의 부채증명서로 확인하세요.';
  }
  return limits + ' 두 금액은 한도 이내입니다. 소득과 지급불능 등 다른 요건도 따로 확인하세요.';
}

function treatment(done: boolean) {
  return done ? '진료받은 날짜와 병원을 적고 진료기록 발급 방법을 확인하세요.' : '필요한 진료를 먼저 받으세요. 증거가 부족해도 도움을 요청할 수 있습니다.';
}

function investigation(facts: Facts) {
  const stage = facts['investigation-stage'];
  return stage
    ? '선택한 단계(' + stage + ')에 맞춰 받은 문서와 출석·제출 기한을 확인하고 변호인과 대응을 상의하세요.'
    : '통지받은 혐의와 사건 일시, 본인 설명을 구분해 정리하고 변호인과 상의하세요.';
}

export function needsDivorceSafety(subtype: string, facts: Facts) {
  return subtype === 'domestic-violence' || subtype === 'false-violence'
    || facts['spouse-claim'] === '폭력' || facts['false-claim-type'] === '가정폭력 허위 주장'
    || facts['spouse-attitude'] === '대화 불가 상태';
}

/** facts에는 사용자가 확인한 해당 문항의 답만 전달한다. */
export function chatGuidance(domain: string, role: string, subtype: string, facts: Facts): string[] {
  const victim = role === 'victim';
  const reported = ['신고 완료', '경찰 신고 완료', '사이버수사대 접수'].includes(facts['police-report']);
  const receipt = '담당 기관과 접수번호를 확인하고 추가 자료 제출 방법을 문의하세요.';
  const missing = facts.evidence === '없음';
  const camera = 'CCTV가 있다면 위치와 시각을 확인하고 보존 요청 방법을 문의하세요.';
  const contact = '상대방에게 직접 연락하지 말고 기존 기록을 변경 없이 보존하세요.';
  switch (domain) {
    case 'school-violence': {
      const stage = facts['committee-stage'];
      if (stage === '결과 통보됨') return [...(victim ? [pupil] : []), schoolAppeal, '통지서와 봉투, 전자 통지 내역을 가지고 불복 가능 여부를 상담하세요.'];
      const school = victim
        ? facts['school-report'] === '학교 신고 완료' ? '학교에 접수 내역과 분리·보호조치 진행 상황을 확인하세요.' : '학교에 피해 사실을 알리고 분리·보호가 필요한지 상담하세요.'
        : stage === '신고 접수됨' ? '학교에 신고 내용과 의견 제출 일정을 문의하고 자녀의 설명과 확인된 사실을 나눠 적으세요.' : '심의 일정과 의견서 제출 기한을 확인하고 자녀의 설명과 관련 자료를 정리하세요.';
      return [school, ...(facts.admission === '부인함' ? ['주장과 다른 부분, 목격자와 당시 위치를 확인할 자료를 정리하세요.'] : []), schoolAppeal];
    }
    case 'sex-crime': {
      const actions = victim ? ['위험하면 안전한 곳에서 112에 신고하세요. 해바라기센터에 의료·상담 지원을 문의하세요.', treatment(facts.hospital === '진료 완료')] : [contact, investigation(facts)];
      if (subtype === 'camera') {
        actions.unshift(recording);
        if (victim && facts['spread-status'] === '유포됨') actions.push('1366에 삭제 지원을 요청하고 재유포 여부 확인을 문의하세요.');
      }
      if (subtype === 'indecent-assault') actions.push(indecentAssault);
      if (reported) actions.push(receipt);
      return actions;
    }
    case 'defamation': {
      if (role === 'falsely_accused') {
        return [facts['defense-type'] === '공익 목적(형법 제310조)'
          ? '표현의 근거와 공개 목적, 공익과 관련된 내용을 정리하세요.'
          : '사실을 말한 부분과 의견을 표현한 부분을 구분하고 전체 문맥을 확인하세요.',
          missing ? '원문이 게시된 곳과 읽은 사람, 발언 시점을 먼저 적으세요.' : investigation(facts)];
      }
      const context = victim
        ? facts.anonymity === '신원 파악됨' ? '작성자를 알게 된 경위와 날짜, 원문이 공개된 범위를 적으세요.' : '게시 주소·계정·작성 시각과 전체 문맥을 확보하고 작성자 확인 방법을 상담하세요.'
        : '표현 전후의 대화와 공개 범위, 누구를 가리켰는지 확인할 자료를 정리하세요.';
      return [context, ...(subtype === 'insult' || facts['content-type'] === '욕설/모욕' ? [insult] : []), ...(victim ? [] : [investigation(facts)])];
    }
    case 'rehabilitation': {
      const result = [debtLimits(facts['fc-rh-d1']?.replaceAll(' ', ''), facts['secured-balance']?.replaceAll(' ', ''))];
      if (facts['fc-rh-d3'] === '예') result.unshift(seizure);
      if (facts['fc-rh-d2'] === '소득 없음') result.push(noIncome);
      if (subtype === 'repayment-plan') result.push('최근 소득과 생계비를 정리하고 법원의 변제계획안 제출 기한을 확인하세요.');
      if (subtype === 'discharge') result.push('변제 수행 내역과 미납액을 확인하고 법원에 면책 신청 방법을 문의하세요.');
      return result;
    }
    case 'wage':
      return [wages, ...(subtype === 'minimum-wage-violation' ? [minimum] : []),
        ...(subtype === 'post-resignation-unpaid' ? ['퇴직 시 금품청산은 원칙적으로 퇴직 후 14일 이내입니다. 특별한 사정과 기일 연장 합의 여부를 확인하세요.'] : []),
        ...(subtype === 'unpaid-overtime' && facts['fc-w-v3'] === '5인 미만' ? ['상시 근로자 수와 근로계약을 확인하고 가산수당 규정이 적용되는지 상담하세요.'] : []),
        facts['fc-w-v1'] === '아니오' || facts['fc-w-v4'] === '없음'
          ? '계약서나 명세서가 없어도 근무표·업무 지시 메시지·입금 내역을 모아 고용노동부 1350에 문의하세요.'
          : '약정액과 실제 입금액을 대조하고 사업장 관할 노동관서에 진정 방법을 문의하세요.'];
    case 'fraud':
      if (!victim) return [investigation(facts), '약정 당시의 설명과 실제 거래·변제 내역을 시간순으로 정리하세요.'];
      if (subtype === 'voice-phishing') return [reported
        ? '신고한 사건의 지급정지 접수 여부를 즉시 확인하세요. 미접수라면 112와 금융회사에 지급정지를 요청하세요.'
        : phishing, '금융회사에 피해구제 신청과 후속 서류 제출 기한을 확인하세요.'];
      return [];
    case 'divorce': {
      const consent = facts['spouse-attitude'] ?? facts['agree-divorce'];
      if (needsDivorceSafety(subtype, facts)) {
        return [violence, '직접 만남을 피하고 안전하게 연락할 방법과 보호조치, 가정법원 절차를 상담하세요.',
          ...(facts.children && facts.children !== '없음' ? ['자녀의 안전과 임시 양육, 안전한 인도 방법을 함께 상담하세요.'] : []),
          ...(missing ? ['추가 자료를 구하려고 위험을 감수하지 마세요. 자료 없이도 상담을 요청할 수 있습니다.'] : [])];
      }
      if (role === 'falsely_accused') return [missing ? '상대방의 주장과 다른 사실을 날짜순으로 적고 확인 가능한 자료를 상담하세요.' : '상대방 주장과 다른 부분을 표시하고 적법하게 확보한 자료와 법원 서류를 대조하세요.'];
      const care = facts.children && facts.children !== '없음' ? [parenting] : [];
      if (consent === '동의함') return [...care, '양쪽 모두 동의하는지 확인하고 가정법원에 협의이혼 의사확인 절차와 필요한 서류를 문의하세요.'];
      return [...care, consent === '반대함' ? '이혼에 이견이 있으므로 조정이나 재판 절차에 필요한 자료를 상담하세요.' : '합의된 사항과 이견을 나누고 법원 서류가 있다면 답변 기한을 확인하세요.'];
    }
    case 'child-sex-crime':
      return [childSafety, recording, reported ? receipt : '해바라기센터에 아동 진료와 심리 지원을 문의하세요.',
        '성폭력범죄의 19세 미만 피해자에게 변호사가 없다면 검사에게 피해자 국선변호사 선정 절차를 문의하세요.'];
    case 'digital-sex-crime':
      if (!victim) return [recording, investigation(facts)];
      return [...(facts['spread-status']?.includes('협박') ? ['당장 위협을 받으면 112에 신고하고 상대방의 추가 요구에 응하지 마세요.'] : []),
        recording, facts['deletion-request'] === '요청 완료' ? '삭제 지원 접수 내역과 재유포 모니터링 여부를 확인하세요.' : '1366에 디지털성범죄 피해 상담과 삭제 지원을 문의하세요.'];
    case 'stalking':
      if (!victim) return [contact, '접근·연락 제한 결정이 있다면 내용과 기간을 확인해 지키세요.',
        missing ? '연락한 날짜와 목적, 접촉을 중단한 시점을 기억나는 범위에서 적어 두세요.' : investigation(facts)];
      return [stalking, ...(facts['threat-level'] === '심각한 위협/공포' ? ['현재 위치와 상대방의 접근 상황을 112에 알리고 긴급 보호를 요청하세요.'] : []), facts['protective-order'] === '신청 완료' ? '신청한 보호조치의 결정 여부와 위반 시 신고 방법을 확인하세요.' : '경찰에 긴급응급조치 등 접근·연락 제한과 보호를 요청하세요.',
        ...(reported ? [receipt] : [])];
    case 'assault':
      return victim ? ['위험하면 안전한 곳에서 112에 신고하세요. ' + treatment(facts.hospital === '진료 완료'),
        ...(facts.cctv === '있음' ? ['영상이 지워지기 전에 촬영 위치와 시각을 적고 관리인에게 보존을 요청하세요.'] : []), assault]
        : [facts['police-report'] === '출석요구 받음' ? '출석요구서에서 조사 일시와 혐의를 확인하고 변호인과 상의하세요.' : investigation(facts),
          ...(facts.cctv === '있음' ? [camera] : []), subtype === 'self-defense' ? '공격과 대응의 순서, 당시 위험과 대응을 멈춘 시점을 구분해 적으세요.' : contact, assault];
    case 'inheritance': {
      const steps = [succession];
      if (facts['fc-i-h3'] === '빚이 더 많음') steps.push(excessDebt);
      if (subtype === 'forced-share') steps.push(forcedShare);
      if (subtype === 'inheritance-tax') steps.push(taxReturn);
      if (facts['fc-i-h4'] === '예' || subtype === 'property-dispute') steps.push('가족관계증명서, 유언장과 생전 증여 자료를 준비하세요.');
      return steps;
    }
    case 'real-estate-auction':
      if (role === 'debtor') return [facts['fc-ra-d1'] === '예' ? '개시결정문에서 사건번호와 집행 원인, 매각 일정을 확인하세요.' : '등기사항증명서와 채권 잔액을 확인하세요.', '경매 중지·취소에 필요한 서류와 제출 시점을 집행법원에 문의하세요.'];
      if (role === 'creditor') {
        const stage = facts['distribution-stage'];
        if (subtype === 'distribution-objection' || stage === '배당기일 통지' || stage === '배당기일 경과') {
          return [distribution, ...(stage === '배당기일 경과' ? ['이의 진술 여부와 기일 날짜를 확인하고 즉시 상담하세요.'] : [])];
        }
        return [stage === '배당요구 완료' ? '접수증을 확인하고 배당기일 통지와 채권계산서 제출 안내를 확인하세요.'
          : '집행법원에서 배당요구 종기와 배당요구가 필요한 채권인지 확인하고 채권 증빙자료를 준비하세요.'];
      }
      if (subtype === 'post-winning-eviction') return [facts.paid === '예' ? '대금 완납일을 확인하고 등기 촉탁 서류와 인도명령 신청 기한을 확인하세요.' : payment, '점유자의 권원과 인도명령 신청 요건을 확인하세요. 임의로 퇴거시키지 마세요.'];
      return [facts['fc-ra-b1'] === '예' ? '분석한 권리와 최신 매각물건명세서를 대조하세요.' : '입찰 전 등기사항증명서와 매각물건명세서로 인수할 권리를 확인하세요.',
        ...(facts['fc-ra-b2'] === '예' ? ['점유자의 전입일, 확정일자와 배당요구 여부를 확인하세요.'] : [])];
    default: return followupChat(domain, role, subtype, facts);
  }
}

function payReview(a: Facts) {
  const current = a.progress_stage === '진정제기'
    ? '이미 제출한 진정의 접수번호와 담당 근로감독관의 보완 요청을 먼저 확인하세요.'
    : a.progress_stage === '법적절차'
      ? '받은 법원 서류의 사건번호, 기일과 제출 기한을 먼저 확인하세요.'
      : '';
  const evidence = a.contract_type === '특수형태'
    ? '계약 명칭만으로 근로자 여부를 정할 수 없습니다. 업무 지시 방식과 근무시간을 누가 정했는지 기록해 상담하세요.'
    : a.evidence_status === '없음' ? '명세서가 없다면 근무표·업무 메시지와 입금 내역부터 복원해 1350에 문의하세요.'
    : a.evidence_status === '일부있음' ? '자료가 빠진 달과 누락된 명세서 항목을 따로 표시하세요.' : '';
  return [current, wages, evidence].filter(Boolean);
}

export function stepGuidance(domain: string, answers: Facts): string[] {
  const victim = answers.perspective === '피해';
  switch (domain) {
    case 'school-violence': return [
      ...(victim && answers.severity === '심각' ? [pupil] : []),
      ...(answers.progress_stage === '결과통보' ? [schoolAppeal] : []),
    ];
    case 'sex-crime':
      return answers.crime_subtype === '강제추행'
        ? [...(victim && answers.urgency === '긴급' ? ['안전한 곳에서 즉시 112에 신고하고 필요한 진료를 받으세요.'] : []), indecentAssault] : [];
    case 'defamation': return answers.defamation_type === '모욕' ? [insult] : [];
    case 'rehabilitation': return [
      ...(['압류중', '소송중'].includes(answers.creditor_pressure) ? [seizure] : []),
      debtLimits(answers.debt_scale, answers.secured_debt),
      ...(answers.income_status === '소득없음' ? [noIncome] : []),
        ...(answers.problem_type === '기타' && answers.secured_debt === '15억원이하' && answers.debt_scale !== '10억원초과'
          && ['추심중', '아직없음'].includes(answers.creditor_pressure) && answers.income_status !== '소득없음'
          ? ['담보물 가치와 대출 잔액을 대조해 담보로 보장되지 않는 부분이 있는지 확인하세요.'] : []),
    ];
    case 'wage':
      if (answers.problem_type === '기타' && answers.wage_issue_type === '기타') return payReview(answers);
      return [wages, ...([answers.problem_type, answers.wage_issue_type].includes('최저임금위반') ? [minimum] : []),
      ...(answers.evidence_status === '없음' ? ['업무 지시나 근무표, 입금 내역으로 근무 사실을 정리해 1350에 문의하세요.'] : [])];
    case 'fraud':
      if (victim && answers.fraud_type === '보이스피싱') {
        return answers.report_filed === '신고함' ? ['신고 접수번호와 금융회사 지급정지 접수 여부를 즉시 확인하세요. 미접수라면 112와 금융회사에 요청하세요.'] : [phishing];
      }
      return [];
    case 'child-sex-crime': return victim ? [childSafety, recording] : [recording];
    case 'digital-sex-crime': return [recording, ...(victim ? ['1366에 삭제 지원과 재유포 모니터링을 문의하세요.'] : [])];
    case 'stalking': return victim ? [stalking, ...(answers.protection_order === '있음' ? ['기존 보호조치의 기간과 내용을 확인하고 위반 시 112에 알리세요.'] : [])] : [];
    case 'assault': {
      const emergency = victim && answers.injury_level === '중상'
        ? ['응급상황이면 즉시 119에 구조를 요청하고, 위협이 계속되면 안전한 곳에서 112에 신고하세요.'] : [];
      if (answers.assault_type === '협박') return emergency;
      return victim ? [...emergency, treatment(['치료받음', '치료중'].includes(answers.medical_treatment)), assault] : [assault];
    }
    case 'inheritance': {
      const actions: string[] = [];
      if (answers.debt_status !== '채무없음' || ['기타', '채무상속'].includes(answers.problem_type)
        || ['한정승인검토', '상속포기검토'].includes(answers.renunciation_interest)) {
        actions.push(succession);
        if (answers.debt_status === '채무있음') actions.push(excessDebt);
        if (['3~6개월', '6개월이상'].includes(answers.death_timing)) {
          actions.push('사망 후 경과 기간만으로 기한이 지났다고 판단하지 마세요. 통지서와 수령일을 가지고 오늘 바로 132에 상담하세요.');
        }
      }
      if (answers.problem_type === '상속분쟁') actions.push(forcedShare);
      if (answers.problem_type === '상속절차') actions.push(taxReturn);
      return actions;
    }
    case 'divorce': {
      if (answers.domestic_violence === '있음') return [];
      const actions = ['모름', '보류'].includes(answers.domestic_violence) ? [violence] : [];
      if (answers.children === '있음') {
        actions.push(parenting);
        if (answers.progress_stage === '소송중') actions.push('법원 기일과 제출 기한을 확인하고, 양육비나 자녀 보호가 급하면 가정법원에 양육에 관한 사전처분을 문의하세요.');
      }
      if (answers.perspective === 'petitioner' && answers.spouse_agreement === '합의됨'
        && answers.children === '없음' && answers.divorce_type !== '협의이혼') {
        if (answers.property_status === '재산분할필요') {
          actions.push('이혼 의사와 재산분할 합의는 별개입니다. 남은 재산·채무와 각자 원하는 분할 방법을 적으세요.');
        } else if (answers.petition_filed === '신청함' || answers.progress_stage === '소송중') {
          actions.push('이미 접수한 문서의 명칭과 진행 상황부터 확인하고 같은 신청을 중복하지 마세요.');
        }
      }
      return actions;
    }
    case 'real-estate-auction':
      if (answers.participant_role === '채권자' && ['낙찰후', '배당·명도'].includes(answers.auction_stage)) return [distribution];
      return [];
    default: return followupStep(domain, answers);
  }
}

export function safetyNotice(domain: string | null, victim: boolean, subtype?: string | null) {
  if (domain === 'divorce') return { text: '지금 안전한가요? 위험하면 답변을 멈추고 안전한 곳에서 도움을 요청하세요.', support: true };
  if (!victim) return;
  if (domain === 'prostitution') return { text: exploitation, support: true };
  if (domain === 'fraud' && subtype === 'voice-phishing') return { text: phishing, support: false };
  if (domain === 'stalking') return { text: stalking, support: true };
  if (domain === 'child-sex-crime') return { text: childSafety + ' 의심 영상은 복제하거나 전송하지 마세요.', support: true };
  if (domain === 'digital-sex-crime' || (domain === 'sex-crime' && subtype === 'camera')) {
    return { text: '영상을 복제하거나 전달하지 말고 게시 주소와 시각을 기록하세요. 1366에 삭제 지원을 문의할 수 있습니다.', support: true };
  }
}

// 입장과 세부 유형에 대응하는 절차만 연결한다. 누락 시 첫 번째 절차를 대신 쓰지 않는다.
export const procedureIds: Readonly<Record<string, string>> = {
  'neighbor-dispute:victim:floor-noise': 'noise-pre-mediation',
  'sangga:tenant:key-money-recovery': 'sangga-premium-recovery',
  'sangga:tenant:renewal-refusal': 'sangga-renewal-rejection',
  'child-support:victim:non-payment': 'csa-overall-flow',
  'child-support:victim:enforcement': 'csa-overall-flow',
};
