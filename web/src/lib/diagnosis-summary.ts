import type { FactCheck } from './diagnosis-routing';

// 단계형 선택지 중 분기용 코드로 저장되는 값만 표시 문구로 바꾼다.
const perspectives: Record<string, string> = {
  petitioner: '이혼을 원합니다',
  respondent: '이혼을 요구받고 있습니다',
  false_claim: '사실과 다른 주장을 받고 있습니다 (허위 가정폭력 등)',
};

export function factValue(field: string, value: string): string {
  if (field === 'perspective') return perspectives[value] ?? value;
  // 금액 등 단일 선택의 쉼표는 원문 그대로 보존한다.
  if (field !== 'existing_docs') return value.trim();
  return value.split(',').map(v => v.trim()).filter(v =>
    v && !['모름', '잘 모르겠어요', '선택 안 함', '해당없음'].includes(v)
  ).join(' · ');
}

// 한 분야에서도 같은 id로 서로 다른 질문을 하므로 요약용 이름은 해당 질문에 둔다.
const priorities: Record<string, string[]> = {
  wage: ['fc-w-v2', 'fc-w-v4'],
  'traffic-accident': ['fc-ta-v2', 'fc-ta-o2', 'fc-ta-v5'],
  'jeonse-fraud': ['deposit-amount', 'registration', 'mortgage'],
  stalking: ['threat-level', 'protective-order'],
  'digital-sex-crime': ['spread-status', 'deletion-request'],
  prostitution: ['current-safety', 'support-needed'],
  'child-sex-crime': ['child-age', 'child-state'],
  'real-estate-auction': ['distribution-stage', 'paid'],
};

// '예'와 '아니오'는 앞선 질문 없이도 의미가 드러나게 쓴다.
// 같은 질문 코드가 다른 분야에서도 쓰일 수 있어 실제 요약 표현을 기준으로 한다.
const binaryPhrases: Record<string, readonly [string, string]> = {
  '근로계약서 작성': ['근로계약서 작성', '근로계약서 미작성'],
  '1년 이상 근속': ['근속 1년 이상', '근속 1년 미만'],
  '산정 내역 수령': ['산정 내역 받음', '산정 내역 받지 못함'],
  '30일 전 예고': ['30일 전 예고 받음', '30일 전 예고 받지 못함'],
  '상시근로자 5인 이상': ['상시근로자 5인 이상', '상시근로자 5인 미만'],
  '사유 서면 통지': ['해고 사유 서면 통지', '해고 사유 서면 통지 안 함'],
  '징계위원회 개최': ['징계위원회 개최', '징계위원회 미개최'],
  '해고 회피 노력': ['해고 회피 노력 있음', '해고 회피 노력 없음'],
  '피보험 단위기간 180일 이상': ['피보험 단위기간 180일 이상', '피보험 단위기간 180일 미만'],
  '이직확인서 수령': ['이직확인서 받음', '이직확인서 받지 못함'],
  '강제집행 진행': ['강제집행 진행 중', '진행 중인 강제집행 없음'],
  '과거 파산 면책': ['과거 파산 면책 있음', '과거 파산 면책 없음'],
  '상대방 주소 파악': ['상대방 주소 알고 있음', '상대방 주소 모름'],
  '상속인 간 분쟁': ['상속인 간 분쟁 있음', '상속인 간 분쟁 없음'],
  '블랙박스 영상': ['블랙박스 영상 있음', '블랙박스 영상 없음'],
  '신고 상태': ['경찰 신고함', '경찰 신고 안 함'],
  '상대방 보험 가입': ['상대방 보험 가입', '상대방 보험 미가입'],
  '종합보험 가입': ['종합보험 가입', '종합보험 미가입'],
  '과실비율 다툼': ['과실비율에 이견 있음', '과실비율에 이견 없음'],
  '매매계약서 작성': ['매매계약서 작성', '매매계약서 미작성'],
  '계약금 지급': ['계약금 지급', '계약금 미지급'],
  '등기부 확인': ['등기부 확인함', '등기부 확인 전'],
  '기한 내 잔금 지급': ['기한 내 잔금 지급', '기한 내 잔금 미지급'],
  '권리분석 완료': ['권리분석 완료', '권리분석 전'],
  '입찰보증금 준비': ['입찰보증금 준비함', '입찰보증금 준비 전'],
  '매각대금 완납': ['매각대금 완납', '매각대금 완납 전'],
  '개시결정 수령': ['개시결정 받음', '개시결정 받지 못함'],
  '채무 총액 파악': ['채무 총액 파악함', '채무 총액 파악 전'],
  '집행권원 보유': ['집행권원 있음', '집행권원 없음'],
  '사업자등록': ['사업자등록함', '사업자등록 안 함'],
  '직접 사용 계획': ['직접 사용 계획 있음', '직접 사용 계획 없음'],
  '임대차 10년 경과': ['임대차 10년 경과', '임대차 10년 지나지 않음'],
  '관리사무소·기관 신고': ['관리사무소·기관 신고함', '관리사무소·기관 신고 안 함'],
  '산재 신청': ['산재 신청함', '산재 미신청'],
  '유족급여·장례비 청구': ['유족급여·장례비 청구함', '유족급여·장례비 미청구'],
  '장해등급 결정': ['장해등급 받음', '장해등급 받지 못함'],
};

function conciseAnswer(label: string, value: string) {
  if (value === '예' || value === '아니오') {
    const phrases = binaryPhrases[label];
    if (phrases) return phrases[value === '예' ? 0 : 1];
    if (label.endsWith(' 유무')) return label.slice(0, -2) + (value === '예' ? '있음' : '없음');
    return label + ' (' + value + ')';
  }
  if (label === '계약 만료') {
    if (value === '이미 만료' || value === '만료됨') return '계약 만료됨';
    if (value === '만료 전' || value === '자동갱신 중') return '계약 ' + value;
    return '계약 만료까지 ' + value;
  }
  if (label === '지역 기준' && value.startsWith('환산보증금')) return value;
  if (label === '신고 상태' && /신고|접수/.test(value)) return value;
  if (label === '진료 상태' && value.startsWith('진료')) return value;
  if (label === '소득' && value.includes('소득')) return value;
  if (label === '회사 협조' && value.endsWith('협조적')) return '회사 ' + value;
  if (label === '해고 통보' && value === '예 (서면)') return '서면 해고 통보';
  if (label === '중개사 이용') return value === '예 (공인중개사)' ? '공인중개사 이용' : value === '아니오 (직거래)' ? '직거래' : label + ' ' + value;
  if (value.startsWith(label + ' ')) return value;
  const noun = value.split(' ')[0];
  if (label.endsWith(' ' + noun)) return label.slice(0, -noun.length) + value;
  return label + ' ' + value;
}

export function summarizeFacts(domain: string, known: FactCheck[], answers: Record<string, string>): string {
  const first = priorities[domain] ?? [];
  const order = (q: FactCheck) => first.includes(q.id) ? first.indexOf(q.id) : first.length;
  return [...known].sort((a, b) => order(a) - order(b)).map(q => {
    const value = answers[q.id];
    const label = q.summaryLabel ?? q.question.replace(/[?？]$/, '');
    return conciseAnswer(label, value);
  }).join(' · ');
}

// 첫 행동은 이미 별도 영역에서 완결된 문장으로 표시한다.
// 같은 문장을 명사형 어미에 다시 끼워 넣거나 자료 보류를 부족으로 해석하지 않는다.
export function renderTemplate(template: string, answers: Record<string, string>): string {
  return template
    .replace(/\s*지금은 \{first_action_short\}이 도움이 됩니다\./g, '')
    .replace(/현재 보유 자료는 \{existing_docs\} 중심입니다\./g, () => {
      const docs = factValue('existing_docs', answers.existing_docs ?? '');
      if (!docs) return '보유 자료는 아직 확인하지 않았어요.';
      if (docs === '없음') return '보유한 자료가 없다고 답하셨어요.';
      return '선택한 자료는 ' + docs + '입니다.';
    })
    .replace(/\{(\w+)\}/g, (_, field) => factValue(field, answers[field] || '미확인'))
    .trim();
}
