import type { DomainMeta } from './domains-client';

/** 홈의 분야 검색과 가이드 목록·필터는 같은 분류를 사용한다. */
export const GROUPS = [
  { id: 'labor', filter: '노동', label: '노동 · 산재', ids: ['wage', 'retirement', 'dismissal', 'unemployment', 'industrial-accident', 'industrial-accident1', 'industrial-accident2', 'sexual-harassment'] },
  { id: 'criminal', filter: '형사', label: '형사 · 범죄', ids: ['fraud', 'assault', 'defamation', 'drug-crime', 'school-violence'] },
  { id: 'safety', filter: '성범죄·안전', label: '성범죄 · 안전', ids: ['sex-crime', 'digital-sex-crime', 'child-sex-crime', 'stalking', 'prostitution'] },
  { id: 'family', filter: '가족', label: '가족 · 상속', ids: ['divorce', 'child-support', 'inheritance'] },
  { id: 'housing', filter: '부동산', label: '주거 · 부동산', ids: ['jeonse', 'jeonse-fraud', 'sangga', 'real-estate-sale', 'real-estate-auction', 'neighbor-dispute'] },
  { id: 'traffic', filter: '교통', label: '교통', ids: ['dui', 'traffic-accident'] },
  { id: 'debt', filter: '채무·민사', label: '채무 · 민사', ids: ['small-claims', 'rehabilitation', 'bankruptcy'] },
];

/** 검색 보조 키워드 — 사용자가 실제로 치는 표현을 분야 이름·설명 외에 추가로 매칭한다. */
const SEARCH_KEYWORDS: Record<string, string> = {
  jeonse: '전세 월세 임대차 보증금 전세금 전세보증금 전월세 반환 임대인 집주인 계약갱신 임차권등기',
  'jeonse-fraud': '전세사기 깡통전세 보증금 전세금 피해지원 HUG',
  sangga: '상가 상가임대차 상가보증금 상가임대료 권리금 임대차 갱신 명도',
  wage: '임금 임금체불 체불임금 월급 월급날 급여체불 급여 수당 야근수당 연장근로수당 야근 최저임금 포괄임금 노동청 진정',
  retirement: '퇴직금 퇴직급여 퇴직연금 DB DC 중간정산',
  dismissal: '해고 해고통보 부당해고 회사에서잘렸 권고사직 징계 노동위원회 구제신청 사직서',
  'small-claims': '소액 소액분쟁 소액소송 소액사건 지급명령 민사소송 대여금 떼인돈 빌려준돈 빌려줬 빌려주고 돈을빌려줬 돈빌려줬 돈을안갚 돈안갚 돈을못받 돈을돌려받 차용증',
  rehabilitation: '개인회생 회생 채무 빚 변제계획 신용회복',
  bankruptcy: '개인파산 파산 면책 빚 탕감',
  inheritance: '상속 상속재산 유류분 상속포기 한정승인 유언 상속세',
  divorce: '이혼 협의이혼 재판이혼 재산분할 위자료 양육권 외도 불륜',
  'child-support': '양육비 양육비미지급 이행명령 감치 양육비이행관리원',
  'neighbor-dispute': '이웃 층간소음 누수 경계 아파트 반려동물',
  defamation: '명예훼손 모욕 악플 댓글 허위사실 고소',
  'real-estate-sale': '부동산매매 매매계약 아파트매매 계약해제 하자 중개 잔금 계약금',
  'real-estate-auction': '경매 부동산경매 배당 명도 낙찰 유치권',
  'industrial-accident': '산재 산업재해 업무상재해 일하다다쳤 회사에서다쳤 요양급여 근로복지공단 출퇴근',
  'industrial-accident1': '산재 산업재해 업무상재해 산재인정 요양',
  'industrial-accident2': '산재 산재보험급여 장해급여 유족급여 보험급여',
  unemployment: '실업급여 구직급여 고용보험 자진퇴사 권고사직 수급자격',
  'digital-sex-crime': '디지털성범죄 불법촬영 몰카 유포 딥페이크 리벤지포르노 사진 영상',
  'sex-crime': '성폭행 성추행 강제추행 성범죄 고소 무고',
  'sexual-harassment': '성희롱 직장 상사 회식',
  stalking: '스토킹 따라다녀 따라다님 연락 접근금지 잠정조치',
  assault: '폭행 상해 협박 싸움 쌍방폭행 맞았어요 합의 폭행합의',
  'child-sex-crime': '아동성범죄 청소년성범죄 아동 청소년 성범죄 미성년자',
  'school-violence': '학교폭력 학교에서맞 학폭 학폭위 심의위원회 따돌림',
  fraud: '사기 사기피해 보이스피싱 중고거래 중고거래사기 투자사기 코인 고소',
  dui: '음주운전 면허취소 면허정지 행정심판 윤창호법',
  'traffic-accident': '교통사고 차사고 접촉사고 합의 합의금 교통사고합의금 보험 과실비율 뺑소니 후유증',
  'drug-crime': '마약 대마 필로폰 투약 소지',
  prostitution: '성매매 조건만남 알선',
};

/** 띄어쓰기와 구두점은 무시한다. 검색어는 브라우저 안에서만 사용한다. */
const compact = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]/g, '');

// 조사·어미가 붙은 문장은 분야별 핵심어로 찾는다. '합의' 등 공통 단어가 더 구체적인
// 표현('교통사고 합의금')을 밀어내지 않도록 짧은 단서는 단독 검색에만 쓴다.
const standalone = new Set(['합의', '합의금', '보험', '상해', '고소', '아동', '청소년', '반환', '연락', '직장', '사진', '영상', '채무', '임대차', 'db', 'dc']);

export function searchGuides(domains: DomainMeta[], value: string): DomainMeta[] {
  if (!value.trim()) return domains;
  const query = compact(value);
  if (!query) return [];
  const parts = value.split(/[,/·]/).map(compact).filter(Boolean);

  const hits = domains.map(domain => {
    const group = GROUPS.find(g => g.ids.includes(domain.id));
    const name = compact(domain.name);
    const words = (SEARCH_KEYWORDS[domain.id] ?? '').split(' ').map(compact);
    const fields = [name, compact(domain.description), ...words];
    let score = 0;
    if (name === query) score = 100;
    else if (words.includes(query) || name.startsWith(query)) score = 80;
    else if (parts.every(part => fields.some(field => field.includes(part)))) score = 60;
    else if (group && compact(group.label) === query) score = 50;
    // '성폭행'에서 '폭행', '전세사기'에서 '사기'만 잘라 별도 분야로 추천하지 않는다.
    const phrases = parts.length === 1
      ? [name, ...words].filter(word => word.length >= 2 && !standalone.has(word) && query.includes(word))
      : [];
    return { domain, score, phrases };
  });
  const matched = hits.flatMap(hit => hit.phrases);
  for (const hit of hits) {
    if (hit.score) continue;
    for (const word of hit.phrases) {
      if (!matched.some(other => other !== word && other.includes(word))) {
        hit.score = Math.max(hit.score, word.length);
      }
    }
  }
  const results = hits.filter(hit => hit.score > 0).sort((a, b) => b.score - a.score);
  if (results.length) return results.map(hit => hit.domain);

  const group = GROUPS.find(g => g.label.split('·').map(compact).includes(query) ||
    query.startsWith(compact(g.filter)));
  return group ? domains.filter(d => group.ids.includes(d.id)) : [];
}
