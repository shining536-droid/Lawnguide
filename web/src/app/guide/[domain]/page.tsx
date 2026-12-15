import { TopicDirectory } from '@/components/GuideSeries';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { isValidDomain, getDomainMeta, DOMAINS } from '@/lib/domains';
import { RICH_GUIDES } from '@/data/rich-hub-guides';
import { getSpokePagesByDomain } from '@/data/spoke-pages';
import { getLawyerAdCandidates } from '@/lib/lawyer-ads';
import LawyerAdList from '@/components/lawyer/LawyerAdList';

// 31개 도메인 검색어형 허브 제목 — "{도메인명} 준비사항 안내" 대신 사용자 검색어 중심
const HUB_SEARCH_TITLES: Record<string, string> = {
  jeonse: '전세보증금 반환·계약갱신 준비 가이드',
  'jeonse-fraud': '전세사기 피해 신고·지원 준비 가이드',
  sangga: '상가임대차 보증금·권리금 분쟁 준비 가이드',
  wage: '임금체불 신고·청구 준비 가이드',
  retirement: '퇴직금 계산·미지급 청구 준비 가이드',
  dismissal: '부당해고 대응·구제신청 준비 가이드',
  'small-claims': '소액소송·지급명령 절차 준비 가이드',
  rehabilitation: '개인회생 신청·변제계획 준비 가이드',
  bankruptcy: '개인파산 면책 신청 준비 가이드',
  inheritance: '상속·유류분·한정승인 준비 가이드',
  divorce: '협의이혼·재산분할·양육권 준비 가이드',
  'child-support': '양육비 산정·이행확보 준비 가이드',
  'neighbor-dispute': '층간소음·이웃 분쟁 대응 가이드',
  defamation: '명예훼손 고소·대응 준비 가이드',
  'real-estate-sale': '부동산 매매 계약·하자·해제 가이드',
  'real-estate-auction': '부동산 경매 입찰·명도 준비 가이드',
  'industrial-accident': '산재·산업재해 종합 가이드',
  'industrial-accident1': '산재 신청·요양급여 준비 가이드',
  'industrial-accident2': '산재 장해급여·유족급여 준비 가이드',
  unemployment: '실업급여 수급자격·신청 절차 가이드',
  'digital-sex-crime': '디지털 성범죄 증거·삭제·신고 가이드',
  'sex-crime': '성범죄 피해 신고·증거 보전 가이드',
  'sexual-harassment': '직장내 성희롱 신고·대응 가이드',
  stalking: '스토킹 신고·접근금지 준비 가이드',
  assault: '폭행·상해 고소·합의 준비 가이드',
  'child-sex-crime': '아동 성범죄 신고·보호 준비 가이드',
  'school-violence': '학교폭력 신고·심의 준비 가이드',
  fraud: '사기 피해 고소·증거 준비 가이드',
  dui: '음주운전 행정심판·양형 준비 가이드',
  'traffic-accident': '교통사고 합의·보험·과실 준비 가이드',
  'drug-crime': '마약 혐의 조사·변호 준비 가이드',
  prostitution: '성매매 피해·혐의 대응 준비 가이드',
};

function getHubTitle(domainId: string, fallbackName: string): string {
  return HUB_SEARCH_TITLES[domainId] || `${fallbackName} 준비사항 안내`;
}

interface PageProps {
  params: { domain: string };
}

interface GuideContent {
  intro: string;
  situations: { title: string; desc: string }[];
}

const DOMAIN_GUIDES: Record<string, GuideContent> = {
  jeonse: {
    intro: '주택임대차는 전입신고, 확정일자, 보증금 반환 등 임차인의 권리를 보호하기 위한 제도입니다. 계약 전부터 퇴거 후까지 각 단계에서 확인해야 할 사항이 다릅니다.',
    situations: [
      { title: '보증금을 돌려받지 못하고 있어요', desc: '계약 종료 후 보증금 미반환 시 임차권등기명령, 지급명령, 소송 등의 방법을 확인할 수 있습니다.' },
      { title: '이사를 해야 하는데 보증금이 안 돌아와요', desc: '퇴거 전 반드시 임차권등기명령 신청 여부를 확인하세요. 대항력 상실을 방지할 수 있습니다.' },
      { title: '집주인과 연락이 안 돼요', desc: '내용증명 발송, 공시송달, 경찰 신고 등 단계별 대응을 정리합니다.' },
      { title: '경매/공매 통지를 받았어요', desc: '배당요구 종기일, 소액보증금 우선변제 등 긴급 확인 사항을 안내합니다.' },
      { title: '보증보험에 가입했는데 절차가 궁금해요', desc: '보증기관별 반환 청구 절차와 필요 서류를 정리합니다.' },
    ],
  },
  'jeonse-fraud': {
    intro: '전세사기 피해가 의심되면 신속하게 신고하고 피해자 지원 제도를 활용하는 것이 중요합니다. 전세사기 피해자 지원 특별법에 따른 다양한 지원이 있습니다.',
    situations: [
      { title: '전세사기가 의심돼요', desc: '임대인 잠적, 다중 피해, 허위 설명 등 사기 정황이 있을 때 신고 절차를 안내합니다.' },
      { title: '피해자 인정을 받고 싶어요', desc: '전세사기 피해자 지원 특별법에 따른 피해자 인정 신청 절차를 확인합니다.' },
      { title: '긴급 주거지원이 필요해요', desc: 'LH 긴급 주거지원, 임시 주거 제공 등 주거 안정 지원을 안내합니다.' },
      { title: '다른 피해자도 있는 것 같아요', desc: '공동 대응, 피해자 모임, 법률구조공단 무료 소송대리 등을 안내합니다.' },
    ],
  },
  sangga: {
    intro: '상가건물 임대차는 주택과 다른 보호 기준이 적용됩니다. 보증금, 권리금, 계약갱신 거절 등 상가 임차인의 권리를 확인할 수 있습니다.',
    situations: [
      { title: '보증금을 못 돌려받고 있어요', desc: '상가건물 임대차보호법에 따른 보증금 보호와 반환 절차를 안내합니다.' },
      { title: '권리금을 회수하고 싶어요', desc: '권리금 회수 기회 보호, 임대인의 방해 금지 의무 등을 확인합니다.' },
      { title: '계약 갱신이 거절됐어요', desc: '10년 계약갱신요구권, 갱신 거절 사유의 정당성 등을 정리합니다.' },
      { title: '차임 인상이 과도해요', desc: '차임 증액 상한, 증액 청구 절차 등을 안내합니다.' },
      { title: '사업자등록 전인데 보호를 받을 수 있나요', desc: '확정일자, 대항력 취득 요건 등 보호 시작 시점을 확인합니다.' },
    ],
  },
  wage: {
    intro: '임금 체불은 근로기준법 위반입니다. 체불 금액, 기간, 사업장 규모에 따라 활용할 수 있는 제도가 다릅니다.',
    situations: [
      { title: '월급을 못 받고 있어요', desc: '체불 임금 청구, 고용노동부 진정, 지급명령 등의 절차를 정리합니다.' },
      { title: '퇴직금을 못 받았어요', desc: '퇴직금 산정 기준, 청구 방법, 관련 기관 연락처를 안내합니다.' },
      { title: '회사가 폐업했어요', desc: '대지급금 제도, 체당금 청구 등 사업주 지급 능력이 없을 때의 대응을 안내합니다.' },
      { title: '근로계약서를 받지 못했어요', desc: '근로계약서 미교부 시 대응 방법과 증거 확보 요령을 정리합니다.' },
    ],
  },
  retirement: {
    intro: '퇴직급여는 퇴직금 또는 퇴직연금으로 받을 수 있습니다. 근무 기간, 연금 유형, IRP 계좌 등에 따라 수령 방법이 다릅니다.',
    situations: [
      { title: '퇴직금이 얼마인지 모르겠어요', desc: '퇴직금 산정 방법(평균임금 × 근속연수)과 계산 도구를 안내합니다.' },
      { title: '퇴직연금을 중도인출하고 싶어요', desc: '중도인출 사유, 한도, 절차를 확인합니다.' },
      { title: '퇴직금을 받지 못했어요', desc: '체불 퇴직금 청구, 고용노동부 진정, 소송 등의 절차를 정리합니다.' },
      { title: 'IRP 계좌로 받아야 하나요', desc: 'IRP 의무이전 대상, 예외 사유, 수령 방법을 안내합니다.' },
    ],
  },
  dismissal: {
    intro: '부당한 해고를 당했다면 해고일로부터 3개월 이내에 구제신청을 할 수 있습니다. 해고 유형, 절차, 사업장 규모에 따라 대응 방법이 달라집니다.',
    situations: [
      { title: '갑자기 해고 통보를 받았어요', desc: '해고 예고, 서면 통지, 부당해고 구제신청 등 확인 사항을 정리합니다.' },
      { title: '사직서를 쓰라고 압박받고 있어요', desc: '권고사직의 부당성, 거부 방법, 증거 확보 요령을 안내합니다.' },
      { title: '경영상 해고(정리해고)를 당했어요', desc: '긴박한 경영상 필요, 해고 회피 노력, 합리적 기준 등 요건을 확인합니다.' },
      { title: '계약 만료 후 갱신이 거절됐어요', desc: '기간제 근로자 보호, 갱신 기대권, 차별 금지 등을 확인합니다.' },
      { title: '출산/육아휴직 중인데 해고됐어요', desc: '해고 제한 규정, 구제 방법, 긴급 법률 지원을 안내합니다.' },
    ],
  },
  'small-claims': {
    intro: '소액사건재판은 3,000만원 이하의 청구에 대해 간편하고 신속한 절차로 진행됩니다. 지급명령, 이행권고결정, 소액재판 중 상황에 맞는 절차를 선택할 수 있습니다.',
    situations: [
      { title: '빌려준 돈을 받고 싶어요', desc: '차용증 유무, 금액, 상대방 반응에 따라 지급명령 또는 소송 절차를 안내합니다.' },
      { title: '지급명령 신청을 검토하고 있어요', desc: '지급명령 신청 방법, 필요 서류, 비용, 처리 기간을 정리합니다.' },
      { title: '판결을 받았는데 돈을 안 줘요', desc: '강제집행 방법(재산조회, 급여압류, 부동산경매)을 안내합니다.' },
      { title: '증거가 부족한데 어떻게 하나요', desc: '계좌이체 내역, 문자, 녹취 등 활용 가능한 증거 확보 방법을 정리합니다.' },
    ],
  },
  rehabilitation: {
    intro: '개인회생은 정기적인 소득이 있는 채무자가 법원의 인가를 받아 3~5년간 변제계획에 따라 채무를 갚고 나머지를 면책받는 제도입니다.',
    situations: [
      { title: '채무가 감당이 안 돼요', desc: '개인회생 신청 자격(채무 한도, 소득 요건)을 확인합니다.' },
      { title: '채권추심이 너무 심해요', desc: '개인회생 신청 시 금지명령으로 추심을 중단시킬 수 있습니다.' },
      { title: '신용회복과 개인회생 중 뭐가 나을까요', desc: '신용회복위원회 워크아웃과 개인회생의 차이, 장단점을 비교합니다.' },
      { title: '소득이 불규칙한데 신청할 수 있나요', desc: '영업소득자의 개인회생 신청 요건과 절차를 안내합니다.' },
      { title: '변제계획안을 어떻게 작성하나요', desc: '변제계획안 작성 방법과 법원 인가 기준을 정리합니다.' },
    ],
  },
  bankruptcy: {
    intro: '개인파산은 채무를 갚을 수 없는 상태의 채무자가 법원에 파산을 신청하고, 면책결정을 받아 채무를 탕감받는 절차입니다.',
    situations: [
      { title: '빚을 도저히 갚을 수 없어요', desc: '파산 신청 요건, 절차, 필요 서류를 안내합니다.' },
      { title: '파산하면 재산을 다 잃나요', desc: '자유재산(생활필수품, 소액 금융자산 등) 보전 범위를 확인합니다.' },
      { title: '면책이 안 되는 경우가 있나요', desc: '도박, 사치 등 면책 불허가 사유와 대응 방법을 정리합니다.' },
      { title: '회생과 파산 중 뭘 해야 하나요', desc: '소득 유무, 채무 규모에 따른 적합한 절차를 비교 안내합니다.' },
    ],
  },
  inheritance: {
    intro: '상속은 피상속인의 사망으로 시작되며, 상속 순위, 상속분, 상속세, 상속포기/한정승인 등 여러 법적 절차가 관련됩니다.',
    situations: [
      { title: '상속 순위와 비율이 궁금해요', desc: '배우자, 직계비속, 직계존속 등 상속 순위와 법정상속분을 확인합니다.' },
      { title: '빚이 더 많아서 상속포기를 하고 싶어요', desc: '상속포기 기한(3개월), 한정승인과의 차이, 신청 방법을 안내합니다.' },
      { title: '상속세 신고를 해야 해요', desc: '상속세 신고 기한(6개월), 공제 항목, 세율 등을 정리합니다.' },
      { title: '유언장이 있는데 효력이 궁금해요', desc: '유언의 종류, 효력 요건, 검인 절차를 확인합니다.' },
      { title: '상속재산 분할에 합의가 안 돼요', desc: '상속재산 분할 심판, 유류분 반환 청구 등 분쟁 해결 방법을 안내합니다.' },
    ],
  },
  divorce: {
    intro: '이혼은 협의이혼과 재판이혼으로 나뉘며, 자녀 양육, 재산분할, 위자료 등 정리할 사항이 많습니다. 각 상황에 따라 절차와 준비사항이 달라집니다.',
    situations: [
      { title: '협의이혼을 진행하고 싶어요', desc: '협의이혼 절차(의사확인, 숙려기간), 필요 서류를 안내합니다.' },
      { title: '상대방이 이혼에 동의하지 않아요', desc: '재판이혼 사유, 소장 작성, 증거 준비 등을 정리합니다.' },
      { title: '양육권과 양육비를 정하고 싶어요', desc: '양육권 결정 기준, 양육비 산정표, 면접교섭권 등을 확인합니다.' },
      { title: '재산분할이 걱정돼요', desc: '재산분할 비율, 대상 재산, 기여도 산정 방법을 안내합니다.' },
      { title: '가정폭력으로 긴급히 보호가 필요해요', desc: '접근금지 가처분, 피해자 보호시설, 긴급 신고 방법을 안내합니다.' },
    ],
  },
  'child-support': {
    intro: '양육비는 이혼 후 비양육 부모가 자녀의 양육을 위해 부담하는 비용입니다. 합의, 조정, 심판 등 다양한 방법으로 정할 수 있으며, 미지급 시 이행확보 수단이 있습니다.',
    situations: [
      { title: '양육비를 안 주고 있어요', desc: '양육비 이행명령, 감치, 강제집행 등 이행확보 수단을 안내합니다.' },
      { title: '양육비 금액을 정하고 싶어요', desc: '양육비 산정기준표, 조정/심판 절차, 필요 서류를 확인합니다.' },
      { title: '상대방과 연락이 안 돼요', desc: '양육비이행관리원을 통한 추적, 법적 조치를 안내합니다.' },
      { title: '양육비 증액/감액이 필요해요', desc: '소득 변동, 자녀 연령 변화 등에 따른 변경 심판 절차를 정리합니다.' },
    ],
  },
  'neighbor-dispute': {
    intro: '이웃 간 분쟁은 층간소음, 반려동물, 경계 분쟁 등 다양한 형태로 발생합니다. 직접 대화, 조정, 소송 등 단계별 해결 방법이 있습니다.',
    situations: [
      { title: '층간소음이 너무 심해요', desc: '층간소음 이웃사이센터 상담, 환경분쟁조정, 법적 조치 등을 안내합니다.' },
      { title: '이웃집 반려동물 때문에 피해를 보고 있어요', desc: '동물보호법, 지자체 신고, 손해배상 청구 등을 정리합니다.' },
      { title: '토지 경계 문제가 있어요', desc: '지적측량, 경계확인, 분쟁 조정 등의 절차를 확인합니다.' },
      { title: '건물 하자로 피해를 입었어요', desc: '하자 사진 촬영, 감정 의뢰, 손해배상 청구 절차를 안내합니다.' },
    ],
  },
  defamation: {
    intro: '명예훼손과 모욕은 온라인·오프라인을 불문하고 형법과 정보통신망법에 의해 규율됩니다. 표현이 있었던 장소, 내용의 진실 여부, 확산 정도에 따라 대응 방법이 다릅니다.',
    situations: [
      { title: '인터넷/SNS에서 명예훼손을 당했어요', desc: '게시물 캡처, 삭제 요청, 임시조치 신청, 형사고소 절차를 안내합니다.' },
      { title: '오프라인에서 모욕·명예훼손을 당했어요', desc: '발언 시점·장소·목격자 정리, 녹취 확보, 고소 절차를 안내합니다.' },
      { title: '명예훼손/모욕 혐의를 받고 있어요', desc: '표현의 맥락·시점 정리, 위법성 조각사유 확인, 진술 준비를 안내합니다.' },
      { title: '허위사실이 유포되고 있어요', desc: '정보통신망법 위반 고소, 손해배상 청구, 임시조치 신청을 정리합니다.' },
      { title: '게시물이 빠르게 퍼지고 있어요', desc: '긴급 삭제 요청, 방송통신심의위원회 신고, 가처분 신청 등을 안내합니다.' },
    ],
  },
  'real-estate-sale': {
    intro: '부동산 매매 과정에서 계약 해제, 하자, 중개 분쟁, 등기 문제 등이 발생할 수 있습니다. 거래 단계에 따라 대응 방법이 다릅니다.',
    situations: [
      { title: '매매 계약을 해제하고 싶어요', desc: '계약금 배액배상, 위약금, 해제 통지 방법 등을 정리합니다.' },
      { title: '매매 후 하자를 발견했어요', desc: '하자담보책임 기간, 손해배상 청구, 계약 해제 가능 여부를 확인합니다.' },
      { title: '중개인이 잘못된 정보를 줬어요', desc: '공인중개사 손해배상 청구, 한국공인중개사협회 신고를 안내합니다.' },
      { title: '소유권 이전 등기가 안 되고 있어요', desc: '등기부등본 확인, 소유권이전등기 청구, 가처분 등의 절차를 안내합니다.' },
      { title: '이중 계약이 의심돼요', desc: '경찰 신고, 가처분 신청, 손해배상 청구 등 긴급 대응을 정리합니다.' },
    ],
  },
  'real-estate-auction': {
    intro: '부동산 경매는 법원이 진행하는 강제매각 절차입니다. 매수인, 임차인, 채권자 등 참여 유형에 따라 확인해야 할 사항이 다릅니다.',
    situations: [
      { title: '경매 입찰에 참여하고 싶어요', desc: '권리분석, 입찰 절차, 보증금, 주의사항 등을 안내합니다.' },
      { title: '세입자인데 경매가 진행되고 있어요', desc: '배당요구, 대항력 확인, 보증금 보호 방법을 정리합니다.' },
      { title: '낙찰 후 명도가 안 돼요', desc: '인도명령, 명도소송, 강제집행 절차를 확인합니다.' },
      { title: '유치권이나 법정지상권 문제가 있어요', desc: '특수 권리의 효력, 대응 방법, 전문가 상담 필요성을 안내합니다.' },
    ],
  },
  'industrial-accident': {
    intro: '업무상 재해·질병으로 산재를 신청하려면 업무와 상병 사이의 관련성을 어떤 자료로 보여줄지가 핵심입니다. 과로로 인한 뇌심혈관 질병, 출퇴근 재해, 반복작업으로 인한 근골격계 질환처럼 인정 기준이 나뉘는 유형별로 준비할 자료를 정리해두면 상담과 신청이 수월해집니다.',
    situations: [
      { title: '과로로 뇌출혈·심근경색이 왔어요', desc: '발병 전 12주 업무시간 산정, 만성 과중업무 판단 기준과 준비 자료를 확인합니다.' },
      { title: '출퇴근길에 사고가 났어요', desc: '통상적 경로 인정 범위, 경로 일탈·중단으로 다툼이 되는 지점을 정리합니다.' },
      { title: '반복작업으로 몸이 망가졌어요', desc: '근골격계 질환 업무 관련성, 작업환경 자료와 진단 기록 준비를 안내합니다.' },
      { title: '소음·분진 작업으로 병이 생겼어요', desc: '소음성 난청·진폐 등 직업병 인정 기준과 특수검진 이력 확보를 확인합니다.' },
      { title: '업무 스트레스로 정신질환이 생겼어요', desc: '업무상 스트레스 인정 요건, 진료 기록과 사건 경위 정리 방법을 안내합니다.' },
      { title: '산재가 불승인됐어요', desc: '심사청구·재심사청구 기한과 불승인 사유별 보완 자료를 정리합니다.' },
    ],
  },
  'industrial-accident1': {
    intro: '산업재해를 입었을 때 산재보험을 통해 치료비, 휴업급여, 장해급여 등을 받을 수 있습니다. 사업주가 신고를 거부해도 근로자가 직접 신청할 수 있습니다.',
    situations: [
      { title: '작업 중 다쳤어요', desc: '산재 신청 절차, 요양급여/휴업급여 청구 방법을 안내합니다.' },
      { title: '사업주가 산재 처리를 거부해요', desc: '근로자 직접 신청 방법, 사업주 확인서 없이 신청하는 절차를 정리합니다.' },
      { title: '출퇴근 중 사고가 났어요', desc: '출퇴근 재해 인정 기준, 통상적 경로 입증 방법을 확인합니다.' },
      { title: '직업병이 의심돼요', desc: '업무 관련성 입증, 역학조사 신청, 직업환경의학과 진단을 안내합니다.' },
      { title: '사망 산재 처리가 필요해요', desc: '유족급여, 장제비 청구, 긴급 법률구조 등을 안내합니다.' },
    ],
  },
  'industrial-accident2': {
    intro: '산재보험급여는 요양급여, 휴업급여, 장해급여, 유족급여 등 여러 종류가 있습니다. 치료 후 재활과 직장복귀 지원도 받을 수 있습니다.',
    situations: [
      { title: '산재 보험급여를 청구하고 싶어요', desc: '급여 종류별 청구서, 구비서류, 처리 기간을 안내합니다.' },
      { title: '장해등급 판정을 받아야 해요', desc: '장해등급 판정 절차, 장해보상 연금/일시금 선택 기준을 정리합니다.' },
      { title: '불승인되어 불복하고 싶어요', desc: '심사청구(90일 이내), 재심사청구, 행정소송 절차를 확인합니다.' },
      { title: '직장복귀를 준비하고 있어요', desc: '직업재활 프로그램, 직장복귀지원금, 전환배치 등을 안내합니다.' },
    ],
  },
  unemployment: {
    intro: '실업급여는 비자발적으로 이직한 근로자가 재취업 활동을 하는 동안 생활 안정을 위해 지급되는 급여입니다. 수급 자격, 신청 절차, 급여 기간 등을 확인할 수 있습니다.',
    situations: [
      { title: '실업급여를 받을 수 있는지 모르겠어요', desc: '수급 자격 요건(이직 사유, 가입 기간, 구직 의사)을 확인합니다.' },
      { title: '권고사직을 당했어요', desc: '비자발적 이직 인정 여부, 이직확인서 확인, 신청 절차를 안내합니다.' },
      { title: '자발적으로 퇴직했는데 받을 수 있나요', desc: '정당한 이직 사유(임금체불, 근로조건 위반 등)에 해당하는지 확인합니다.' },
      { title: '신청 기한이 궁금해요', desc: '퇴직 후 12개월 이내 신청, 대기기간, 실업인정일 등을 정리합니다.' },
      { title: '자영업자/특수고용인데 받을 수 있나요', desc: '자영업자, 예술인, 특수형태근로종사자의 고용보험 가입과 수급 요건을 안내합니다.' },
    ],
  },
  'digital-sex-crime': {
    intro: '디지털 성범죄는 불법촬영, 유포·재유포, 딥페이크, 사이버 성폭력 등 디지털 매체를 이용한 성범죄를 포함합니다. 피해 상황에 따라 긴급 삭제, 증거 보전, 신고 절차가 달라집니다.',
    situations: [
      { title: '불법촬영 피해를 입었어요', desc: '증거 보전, 경찰 신고, 디지털성범죄피해자지원센터 연계를 안내합니다.' },
      { title: '촬영물이 유포되고 있어요', desc: '긴급 삭제 요청, 유포 차단, 방송통신심의위원회 신고를 정리합니다.' },
      { title: '딥페이크 피해를 입었어요', desc: '디지털 합성물 관련 법적 대응과 삭제 절차를 확인합니다.' },
      { title: '신고를 당했거나 혐의를 받고 있어요', desc: '사실관계 정리, 진술 준비, 법률 지원을 안내합니다.' },
    ],
  },
  'sex-crime': {
    intro: '성범죄는 성폭행, 성추행, 강제추행 등을 포함합니다. 피해 상황, 신고 여부, 증거 확보 정도에 따라 절차와 지원이 달라집니다.',
    situations: [
      { title: '성폭행/성추행 피해를 입었어요', desc: '안전 확보, 증거 보전, 해바라기센터·경찰 신고를 안내합니다.' },
      { title: '신고 후 절차가 궁금해요', desc: '수사 절차, 진술 준비, 피해자 보호 제도를 정리합니다.' },
      { title: '신고를 당했거나 혐의를 받고 있어요', desc: '사실관계 정리, 진술 전 준비, 법률구조공단 지원을 안내합니다.' },
      { title: '보호자로서 확인하고 싶어요', desc: '보호자 권리, 피해자 지원 제도, 기관 연결 경로를 확인합니다.' },
    ],
  },
  'sexual-harassment': {
    intro: '성희롱은 직장 내 성희롱, 공공장소 성희롱, 온라인 성희롱 등 다양한 유형이 있습니다. 발생 장소와 고용 관계에 따라 대응 방법과 관할 기관이 다릅니다.',
    situations: [
      { title: '직장 내 성희롱을 당했어요', desc: '사내 신고, 고용노동부 진정, 국가인권위 진정 절차를 안내합니다.' },
      { title: '신고했는데 불이익을 받고 있어요', desc: '2차 피해 방지, 불이익조치 금지, 구제 방법을 정리합니다.' },
      { title: '성희롱 신고를 당했어요', desc: '사실관계 정리, 소명 준비, 법률 지원을 안내합니다.' },
      { title: '증거를 어떻게 모아야 하나요', desc: '녹음, 문자, 목격자 진술 등 증거 확보 방법을 정리합니다.' },
    ],
  },
  stalking: {
    intro: '스토킹은 상대방의 의사에 반하여 반복적으로 접근하거나 연락하는 행위입니다. 스토킹처벌법에 따라 경찰에 신고하고 긴급응급조치·접근금지를 요청할 수 있습니다.',
    situations: [
      { title: '누군가 반복적으로 따라다니거나 연락해요', desc: '경찰 신고, 긴급응급조치, 접근금지 요청을 안내합니다.' },
      { title: '온라인에서 스토킹을 당하고 있어요', desc: '사이버스토킹 증거 보전, 신고 절차, 접근 차단을 정리합니다.' },
      { title: '접근금지 명령을 받고 싶어요', desc: '접근금지 신청 절차, 위반 시 대응 방법을 확인합니다.' },
      { title: '스토킹 혐의를 받고 있어요', desc: '사실관계 정리, 진술 준비, 법률 지원을 안내합니다.' },
    ],
  },
  assault: {
    intro: '폭행·상해·협박은 형법에 의해 처벌되는 범죄입니다. 피해 정도, 증거 확보, 합의 여부에 따라 대응 방법이 달라집니다.',
    situations: [
      { title: '폭행/상해를 당했어요', desc: '진단서 발급, 경찰 신고, 손해배상 청구 절차를 안내합니다.' },
      { title: '협박을 받고 있어요', desc: '증거 확보, 경찰 신고, 접근금지 신청을 정리합니다.' },
      { title: '폭행/상해 혐의를 받고 있어요', desc: '사실관계 정리, 정당방위 확인, 법률 지원을 안내합니다.' },
      { title: '합의를 검토하고 있어요', desc: '합의 절차, 합의금 기준, 주의사항을 확인합니다.' },
    ],
  },
  'child-sex-crime': {
    intro: '아동·청소년 대상 성범죄는 가중 처벌됩니다. 피해 아동의 보호와 지원이 최우선이며, 보호자·법정대리인의 역할이 중요합니다.',
    situations: [
      { title: '아이가 성범죄 피해를 입었어요', desc: '아동보호전문기관 신고, 해바라기센터 연계, 보호조치를 안내합니다.' },
      { title: '온라인 성착취 피해가 있어요', desc: '디지털 증거 보전, 경찰 신고, 긴급 삭제를 정리합니다.' },
      { title: '보호자로서 어떻게 대응해야 하나요', desc: '법정대리인 고소권, 국선변호사 지원, 피해아동 보호조치를 확인합니다.' },
      { title: '혐의를 받고 있어요', desc: '사실관계 정리, 진술 전 준비, 법률구조공단 지원을 안내합니다.' },
    ],
  },
  'school-violence': {
    intro: '학교폭력은 학교폭력예방법에 따라 학교폭력대책심의위원회를 통해 처리됩니다. 물리적 폭력, 언어폭력, 사이버폭력, 따돌림, 금품갈취 등이 포함됩니다.',
    situations: [
      { title: '아이가 학교폭력을 당하고 있어요', desc: '학교 신고, 117 전화, 학교폭력대책심의위원회 절차를 안내합니다.' },
      { title: '사이버폭력/따돌림 피해가 있어요', desc: '증거 보전, Wee센터 상담, 학교 대응 요청을 정리합니다.' },
      { title: '학교폭력 가해 혐의를 받고 있어요', desc: '사실관계 정리, 심의위원회 절차, 보호자 의견진술권을 안내합니다.' },
      { title: '심의위원회 결과에 이의가 있어요', desc: '재심 청구, 행정심판, 행정소송 절차를 확인합니다.' },
    ],
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return DOMAINS.map((d) => ({ domain: d.id }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const meta = getDomainMeta(params.domain);
  if (!meta) return {};
  const rich = RICH_GUIDES[params.domain];
  const description = rich
    ? `${meta.name} 피해·혐의 상황별 준비사항, FAQ, 판례를 확인하세요.`
    : `${meta.name} 관련 문제가 있을 때 신고·상담 전에 필요한 준비사항을 안내합니다.`;
  const base: Metadata = {
    title: `${getHubTitle(params.domain, meta.name)} | 로앤가이드`,
    description,
    alternates: {
      canonical: `https://www.lawnguide.co.kr/guide/${params.domain}`,
    },
    openGraph: {
      title: `${getHubTitle(params.domain, meta.name)} | 로앤가이드`,
      description,
      url: `https://www.lawnguide.co.kr/guide/${params.domain}`,
      siteName: '로앤가이드',
      type: 'article',
    },
  };
  return base;
}

export default function GuideHubPage({ params }: PageProps) {
  if (!isValidDomain(params.domain)) notFound();

  const meta = getDomainMeta(params.domain)!;
  const guide = DOMAIN_GUIDES[params.domain];
  const rich = RICH_GUIDES[params.domain];

  if (rich) {
    const linkToOverview = rich.topQuestions?.some(q => q.href === '#guide-overview');
    const faqJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: rich.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    };

    const breadcrumbJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: 'https://www.lawnguide.co.kr' },
        { '@type': 'ListItem', position: 2, name: '법률 가이드', item: 'https://www.lawnguide.co.kr/guide' },
        { '@type': 'ListItem', position: 3, name: `${meta.name} 가이드`, item: `https://www.lawnguide.co.kr/guide/${params.domain}` },
      ],
    };

    return (
      <div className="bg-gray-50 py-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <div className="container-narrow">
          {/* Header */}
          <div className="mb-8 text-center">
            <span className="text-4xl">{meta.icon}</span>
            <h1 className="mt-3 text-2xl font-bold text-navy-700 md:text-3xl">{getHubTitle(params.domain, meta.name)}</h1>
            <p className="mt-2 text-gray-600">{meta.description}</p>
          </div>

          <TopicDirectory domain={params.domain} />

          {/* Top Questions - 많이 찾는 상황 */}
          {rich.topQuestions && rich.topQuestions.length > 0 && (
            <section className="mb-8 rounded-xl border-2 border-primary-200 bg-primary-50 p-6">
              <h2 className="mb-3 text-base font-bold text-primary-800">📌 많이 찾는 상황</h2>
              <div className="space-y-2">
                {rich.topQuestions.map((q, i) => (
                  <Link
                    key={i}
                    href={q.href ?? `/guide/${params.domain}/${q.slug}`}
                    className="block rounded-lg bg-white px-4 py-3 text-sm font-medium text-gray-800 shadow-sm transition-colors hover:bg-primary-100 hover:text-primary-700"
                  >
                    {q.question} →
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* 1. Overview */}
          <section
            id={linkToOverview ? 'guide-overview' : undefined}
            className={`mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8${linkToOverview ? ' scroll-mt-20' : ''}`}
          >
            <h2 className="mb-3 text-lg font-bold text-gray-900">개요</h2>
            <p className="text-sm leading-relaxed text-gray-700">{rich.overview}</p>
          </section>

          {/* 2. Perspective-based guidance */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-gray-900">상황별 확인 포인트</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {rich.perspectives.map((p, i) => (
                <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold text-navy-700">
                    <span className="mr-1.5">{p.emoji}</span>{p.label}
                  </h3>
                  <ul className="space-y-2">
                    {p.checks.map((c, j) => (
                      <li key={j} className="flex gap-2 text-sm text-gray-600">
                        <span className="mt-0.5 shrink-0 text-primary-500">{'\u2713'}</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Key preparation points */}
          <section className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-4 text-lg font-bold text-gray-900">핵심 준비사항 5가지</h2>
            <div className="space-y-4">
              {rich.preparations.map((p, i) => (
                <div key={i} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">{p.title}</h3>
                    <p className="mt-0.5 text-sm text-gray-600">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 4. FAQs */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-gray-900">자주 묻는 질문</h2>
            <div className="space-y-2">
              {rich.faqs.map((f, i) => (
                <details
                  key={i}
                  open={i < 2}
                  className="group rounded-xl border border-gray-200 bg-white shadow-sm"
                >
                  <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-gray-900 marker:[content:''] [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center justify-between">
                      <span>Q. {f.question}</span>
                      <span className="ml-2 text-gray-400 transition-transform group-open:rotate-180">{'\u25BC'}</span>
                    </span>
                  </summary>
                  <div className="border-t border-gray-100 px-5 py-4">
                    <p className="text-sm leading-relaxed text-gray-600">{f.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>

          {/* 5. Spoke links - categorized or flat */}
          {(() => {
            const allSpokes = getSpokePagesByDomain(params.domain);

            if (rich.spokeCategories && rich.spokeCategories.length > 0) {
              // Categorized view
              const categorizedSlugs = new Set(
                rich.spokeCategories.flatMap(cat => cat.spokes.map(s => s.slug))
              );
              const extraSpokes = allSpokes.filter(s => !categorizedSlugs.has(s.slug));

              return (
                <section className="mb-8">
                  <h2 className="mb-4 text-lg font-bold text-gray-900">관련 글 더 보기</h2>
                  <div className="space-y-6">
                    {rich.spokeCategories.map((cat, ci) => (
                      <div key={ci}>
                        <h3 className="mb-2 text-sm font-bold text-navy-700">
                          <span className="mr-1.5">{cat.emoji}</span>{cat.label}
                        </h3>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {cat.spokes.map((s, si) => (
                            <Link
                              key={`cat-${ci}-${si}`}
                              href={s.href ?? `/guide/${params.domain}/${s.slug}`}
                              className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 transition-colors hover:border-primary-300 hover:text-primary-600"
                            >
                              {s.title} {'\u2192'}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  {extraSpokes.length > 0 && (
                    <details className="mt-4">
                      <summary className="text-sm font-medium text-gray-500 cursor-pointer hover:text-gray-700">
                        {meta.name} 관련 글 {extraSpokes.length}개 더보기
                      </summary>
                      <div className="grid gap-2 sm:grid-cols-2 mt-3">
                        {extraSpokes.map((s) => (
                          <Link
                            key={s.slug}
                            href={`/guide/${params.domain}/${s.slug}`}
                            className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-600 transition-colors hover:border-primary-300 hover:text-primary-600"
                          >
                            {s.questionKeyword || s.keyword} {'\u2192'}
                          </Link>
                        ))}
                      </div>
                    </details>
                  )}
                </section>
              );
            }

            // Fallback: flat spokeLinks (existing behavior)
            const manualSlugs = new Set(rich.spokeLinks.map((s) => s.slug));
            const extraSpokes = allSpokes.filter((s) => !manualSlugs.has(s.slug));
            return (
              <section className="mb-8">
                <h2 className="mb-4 text-lg font-bold text-gray-900">관련 글 더 보기</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {rich.spokeLinks.map((s, i) => (
                    <Link
                      key={`manual-${i}`}
                      href={`/guide/${params.domain}/${s.slug}`}
                      className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 transition-colors hover:border-primary-300 hover:text-primary-600"
                    >
                      {s.title} {'\u2192'}
                    </Link>
                  ))}
                </div>
                {extraSpokes.length > 0 && (
                  <details className="mt-4">
                    <summary className="text-sm font-medium text-gray-500 cursor-pointer hover:text-gray-700">
                      {meta.name} 관련 글 {extraSpokes.length}개 더보기
                    </summary>
                    <div className="grid gap-2 sm:grid-cols-2 mt-3">
                      {extraSpokes.map((s) => (
                        <Link
                          key={s.slug}
                          href={`/guide/${params.domain}/${s.slug}`}
                          className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-600 transition-colors hover:border-primary-300 hover:text-primary-600"
                        >
                          {s.questionKeyword || s.keyword} {'\u2192'}
                        </Link>
                      ))}
                    </div>
                  </details>
                )}
              </section>
            );
          })()}

          {/* 6. CTA — 다음 행동 (공통 토큰: 하늘색 구역 + 진한 청색 버튼) */}
          <div className="card-sky mb-8 px-6 py-8 text-center">
            <h2 className="section-title">내 상황 준비사항 확인하기</h2>
            <p className="section-desc">
              간단한 질문에 답하면 상황에 맞는 준비사항과 연락처를 정리해드립니다
            </p>
            <Link href={`/diagnosis/${params.domain}`} className="btn-primary btn-lg mt-5">
              준비사항 확인하기 {'\u2192'}
            </Link>
          </div>

          {/* 6-1. 이 분야 변호사 광고 — 등록된 광고주가 있을 때만(없으면 블록 자체 비노출) */}
          <LawyerAdList
            className="mb-8"
            candidates={getLawyerAdCandidates()}
            placement="category"
            field={params.domain}
            columns={2}
            title={`${meta.name} 분야 변호사 · 광고`}
            description="이 분야를 선택한 광고 변호사입니다. 연락은 사무소로 직접 연결됩니다."
            emptyMode="hide"
            moreHref={`/lawyers?field=${params.domain}`}
          />

          {/* 7. Case references */}
          {rich.caseRefs.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-4 text-lg font-bold text-gray-900">대표 사례</h2>
              <div className="space-y-3">
                {rich.caseRefs.map((c, i) => (
                  <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-700"><span className="font-semibold text-navy-700">상황:</span> {c.scene}</p>
                    <p className="mt-1 text-sm text-gray-700"><span className="font-semibold text-navy-700">쟁점:</span> {c.issue}</p>
                    <p className="mt-1 text-sm text-primary-700"><span className="font-semibold">준비:</span> {c.prep}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 8. Disclaimer */}
          <div className="mb-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-xs text-amber-800">
              이 정보는 법적 효력을 갖는 유권해석이 아닙니다. 정확한 법률 판단은 전문가 상담을 받으시기 바랍니다.
              데이터 출처: 법제처
            </p>
          </div>

          {/* Related hubs - 사건 흐름형 관련 분야 */}
          {rich.relatedHubs && rich.relatedHubs.length > 0 && (
            <section className="mb-8">
              <h2 className="mb-4 text-lg font-bold text-gray-900">함께 확인하면 좋은 분야</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {rich.relatedHubs.map((h, i) => {
                  const hubMeta = getDomainMeta(h.domain);
                  return hubMeta ? (
                    <Link
                      key={i}
                      href={`/guide/${h.domain}`}
                      className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-primary-300"
                    >
                      <span className="text-sm font-bold text-navy-700">{hubMeta.icon} {h.label}</span>
                      <p className="mt-1 text-xs text-gray-500">{h.reason}</p>
                    </Link>
                  ) : null;
                })}
              </div>
            </section>
          )}

          {/* Other domains */}
          <div className="mt-12">
            <h2 className="mb-4 text-lg font-bold text-gray-900">다른 분야 안내</h2>
            <div className="flex flex-wrap gap-2">
              {DOMAINS.filter((d) => d.id !== params.domain && !(rich.relatedHubs || []).some(rh => rh.domain === d.id)).map((d) => (
                <Link
                  key={d.id}
                  href={`/guide/${d.id}`}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 hover:border-primary-300 hover:text-primary-600"
                >
                  {d.icon} {d.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Simple layout for non-rich domains
  return (
    <div className="bg-gray-50 py-8">
      <div className="container-narrow">
        {/* Header */}
        <div className="mb-8 text-center">
          <span className="text-4xl">{meta.icon}</span>
          <h1 className="mt-3 text-2xl font-bold text-navy-700">{getHubTitle(params.domain, meta.name)}</h1>
          <p className="mt-2 text-gray-600">{meta.description}</p>
        </div>

        <TopicDirectory domain={params.domain} />

        {/* Introduction */}
        {guide && (
          <section className="mb-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-lg font-bold text-gray-900">개요</h2>
            <p className="text-sm leading-relaxed text-gray-700">{guide.intro}</p>
          </section>
        )}

        {/* Common Situations */}
        {guide && guide.situations.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-bold text-gray-900">자주 겪는 상황</h2>
            <div className="space-y-3">
              {guide.situations.map((sit, i) => (
                <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <h3 className="mb-1 text-sm font-semibold text-navy-700">{sit.title}</h3>
                  <p className="text-sm text-gray-600">{sit.desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Dynamic Spoke Links */}
        {(() => {
          const allSpokes = getSpokePagesByDomain(params.domain);
          if (allSpokes.length === 0) return null;
          const shown = allSpokes.slice(0, 6);
          const rest = allSpokes.slice(6);
          return (
            <section className="mb-8">
              <h2 className="mb-4 text-lg font-bold text-gray-900">관련 글 더 보기</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {shown.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/guide/${s.domain}/${s.slug}`}
                    className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 transition-colors hover:border-primary-300 hover:text-primary-600"
                  >
                    {s.questionKeyword || s.keyword} {'\u2192'}
                  </Link>
                ))}
              </div>
              {rest.length > 0 && (
                <details className="mt-4">
                  <summary className="text-sm font-medium text-gray-500 cursor-pointer hover:text-gray-700">
                    {meta.name} 관련 글 {rest.length}개 더보기
                  </summary>
                  <div className="grid gap-2 sm:grid-cols-2 mt-3">
                    {rest.map((s) => (
                      <Link
                        key={s.slug}
                        href={`/guide/${s.domain}/${s.slug}`}
                        className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-600 transition-colors hover:border-primary-300 hover:text-primary-600"
                      >
                        {s.questionKeyword || s.keyword} {'\u2192'}
                      </Link>
                    ))}
                  </div>
                </details>
              )}
            </section>
          );
        })()}

        {/* CTA — 다음 행동 */}
        <div className="card-sky px-6 py-8 text-center">
          <h2 className="section-title">상담 전에 필요한 준비를 정리해드립니다</h2>
          <p className="section-desc">
            간단한 질문에 답하면 상황에 맞는 준비사항과 연락처를 안내합니다
          </p>
          <Link href={`/diagnosis/${params.domain}`} className="btn-primary btn-lg mt-5">
            준비사항 확인하기 {'\u2192'}
          </Link>
        </div>

        {/* 이 분야 변호사 광고 — 등록된 광고주가 있을 때만 */}
        <LawyerAdList
          className="mt-8"
          candidates={getLawyerAdCandidates()}
          placement="category"
          field={params.domain}
          columns={2}
          title={`${meta.name} 분야 변호사 · 광고`}
          description="이 분야를 선택한 광고 변호사입니다. 연락은 사무소로 직접 연결됩니다."
          emptyMode="hide"
          moreHref={`/lawyers?field=${params.domain}`}
        />

        {/* Other domains */}
        <div className="mt-12">
          <h2 className="mb-4 text-lg font-bold text-gray-900">다른 분야 안내</h2>
          <div className="flex flex-wrap gap-2">
            {DOMAINS.filter((d) => d.id !== params.domain).map((d) => (
              <Link
                key={d.id}
                href={`/guide/${d.id}`}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600 hover:border-primary-300 hover:text-primary-600"
              >
                {d.icon} {d.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-xs text-amber-800">
            이 정보는 법적 효력을 갖는 유권해석이 아닙니다. 정확한 법률 판단은 전문가 상담을 받으시기 바랍니다.
            데이터 출처: 법제처
          </p>
        </div>
      </div>
    </div>
  );
}
