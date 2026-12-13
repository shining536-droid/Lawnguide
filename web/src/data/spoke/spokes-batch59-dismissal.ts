import { SpokePage } from '../spoke-pages';

// batch59 dismissal — 5개 (2026-05-09)
//
// 고유 존재 이유:
// 1. 이 페이지는 입사 1년 미만 단기근속 근로자가 노동위 부당해고 트랙의 한계(짧은 기간·근속 단절 우려)를 인지하고, 임금체불 진정·해고예고수당·해고무효확인 민사 우회 트랙을 검토하도록 돕는 페이지다.
// 2. 이 페이지는 회사가 50일 사전 통보·근로자대표 협의 의무를 건너뛴 경영상 정리해고를 통보받은 근로자가 절차 위반·긴박한 경영상 필요성·해고회피 노력 4요건 다툼 트랙을 정리하도록 돕는 페이지다.
// 3. 이 페이지는 권고사직 동의서·사직서를 서명한 직후 강박·진의 부재를 이유로 의사표시를 철회·취소하려는 근로자가 진의 아닌 의사표시 다툼 트랙과 노동위 화해권고 트랙을 정리하도록 돕는 페이지다.
// 4. 이 페이지는 형식상 파견·도급 근로자였지만 사용사업주 지휘명령 하에서 일했던 사람이 묵시적 근로계약·직접고용의무 위반 다툼 트랙을 정리하도록 돕는 페이지다.
// 5. 이 페이지는 징계해고 통보 후 재심·소명 기회가 형식적이거나 인사위원회 구성이 사규에 어긋난 경우 절차적 하자만으로도 해고 무효를 다툴 수 있는 트랙을 정리하도록 돕는 페이지다.

export const spokesBatch59Dismissal: SpokePage[] = [
  // ─── 1. dismissal / dismissal-under-1year-wage-claim-bypass-track ───
  {
    domain: 'dismissal',
    slug: 'dismissal-under-1year-wage-claim-bypass-track',
    keyword: '1년 미만 단기근속 부당해고 우회',
    questionKeyword: '입사한 지 8개월밖에 안 됐는데 갑자기 해고됐어요. 근속이 짧으면 노동위 가도 큰 의미 없다는데 다른 길이 있나요?',
    ctaKeyword: '단기근속 해고 우회 트랙 정리',
    type: '절차형',
    perspective: 'victim',
    meta: {
      title: '1년 미만 해고 — 4가지 우회 청구 트랙 | 로앤가이드',
      description:
        '입사 8개월·11개월 단기근속 근로자가 부당해고 다툼만으로 한계가 있을 때 임금체불·해고예고수당·해고무효확인 4단계 우회 트랙을 지금 확인하세요.',
    },
    intro:
      "<p>입사한 지 8개월 만에 다음 주부터 나오지 말라는 메시지를 받았습니다. 근속 1년 미만이어도 해고의 정당성, 해고예고, 임금 정산을 구분해 확인할 수 있습니다. 먼저 통보를 받은 날과 실제 근로관계가 끝나는 날을 기록하세요.</p>",
    sections: [
      {
        title: "부당해고 구제신청은 언제까지인가요?",
        content:
          "<p>근로기준법 제23조 제1항과 제28조가 적용되는 사업장이라면 근속기간이 1년이 되지 않아도 해고의 정당성을 다툴 수 있습니다. 노동위원회 구제신청은 부당해고가 있었던 날부터 3개월 이내에 해야 합니다. 원칙적으로 상시 5명 이상인 사업장인지와 근로자에 해당하는지도 확인하세요.</p>",
      },
      {
        title: "해고예고와 예고수당 따져 보기",
        content:
          "<p>근로기준법 제26조에 따르면 원칙적으로 적어도 30일 전에 해고를 예고하거나, 그렇게 하지 않았다면 30일분 이상의 통상임금을 지급해야 합니다. 계속 근로한 기간이 3개월 미만이면 해고예고 의무의 예외에 해당합니다. 다른 법정 예외도 있고, 해고 자체가 정당한지는 별도로 살펴야 합니다.</p>\n<div style=\"margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px\">\n<p style=\"margin:0 0 8px;font-size:1.05em\"><strong>💬 부당해고 구제신청 순서, AI로 정리하기</strong></p>\n<p style=\"margin:0;font-size:0.95em\">단기근속 4갈래 우회 트랙을 AI가 안내해드립니다.</p>\n<a href=\"/chat?domain=dismissal\" style=\"display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold\">AI로 정리하기 →</a>\n</div>",
      },
      {
        title: "미지급 임금은 따로 정리하기",
        content:
          "<p>근무한 날짜와 실제 입금된 급여를 대조하세요. 정산되지 않은 돈은 지급일과 항목별로 구분합니다. 퇴직금의 계속근로기간 요건과 이미 일한 부분에 대한 임금 청구는 서로 다릅니다. 정산을 기다리는 동안 노동위원회 신청 기한도 놓치지 마세요.</p>",
      },
      {
        title: "법원에서 다투려면 무엇이 필요한가요?",
        content:
          "<p>해고의 효력을 법원에서 다투는 문제와 금액이 확정된 임금을 청구하는 문제는 다릅니다. 근로계약서, 근무표, 통보 내용, 회사가 밝힌 사유와 징계 규정을 함께 정리하세요. 상시근로자 수에 따라 적용 규정과 이용 가능한 절차가 달라집니다.</p>",
      },
    ],
    cases: [
      {
        title: '판례 — 1년도 안 된 근무기간 5차례 시말서 만으로 한 징계해고는 권한 남용·일탈',
        summary:
          '대법원 94누13053 사건(대법원, 1995.03.24 선고)에서 법원은 단체협약상 "시말서를 연 5회 이상 제출한 때"를 징계사유로 두고 1년도 안 된 짧은 근무기간 동안 5차례 시말서 제재처분을 받은 근로자에게 회사가 징계해고를 한 사안에서, 시말서 사유의 경미성·근로자가 받은 다른 처분과의 균형·전체 근무 양상 등을 종합하면 징계해고는 징계권 남용·일탈에 해당한다고 보아 원심을 파기하였습니다. 단기근속이라고 해고 정당성이 완화되지 않으며, 오히려 비례성 심사가 그대로 적용되는 영역입니다.',
        takeaway: '단기근속 근로자라도 권한 남용·일탈 다툼은 그대로 열려 있어, 시말서·경고장의 사소한 사유 누적만으로 한 해고는 정당사유 부재 정황으로 평가될 여지가 있는 사례가 일반적입니다.',
      },
    ],
    faq: [
      {
        question: "일한 지 1년이 안 되면 부당해고를 다툴 수 없나요?",
        answer:
          "<p>근속 1년이 노동위원회 부당해고 구제신청의 공통 요건은 아닙니다. 사업장 규모와 해고에 해당하는지, 신청 기한을 먼저 확인하세요.</p>",
      },
      {
        question: "수습이면 무조건 해고예고에서 제외되나요?",
        answer:
          "<p>수습이라는 명칭과 실제 계속근로기간은 구분해야 합니다. 계속 근로한 기간이 3개월 미만인지 등 법정 예외를 확인하세요.</p>",
      },
      {
        question: "예고수당을 받으면 해고 사유를 다툴 수 없나요?",
        answer:
          "<p>예고수당 지급 자체로 해고가 정당해지는 것은 아닙니다. 근로관계 종료에 따로 합의했는지와 해고 사유를 구분해 보세요.</p>",
      },
      {
        question: "시말서를 다섯 번 쓰면 해고가 정당한가요?",
        answer:
          "<p>횟수만으로 결정할 수 없습니다. 대법원은 94누13053 사건에서 징계권 남용이라고 본 원심을 파기환송했습니다. 징계 규정과 각 행위의 경위 등을 함께 살펴야 합니다.</p>",
      },
      {
        question: "문자메시지로 받은 통보도 남겨야 하나요?",
        answer:
          "<p>보낸 사람, 일시, 대화 전후 내용이 보이게 보관하세요. 근로기준법 제27조가 적용된다면 해고 사유와 시기를 서면으로 통지해야 하는 요건도 별도로 확인하세요.</p>",
      },
    ],
    cta: { text: '부당해고 구제신청 순서, AI로 정리하기', link: '/chat?domain=dismissal' },
    internalLinks: [
      { label: '1년 미만 부당해고 구제 자격', href: '/guide/dismissal/dismissal-under-1year-tenure-relief-eligibility' },
      { label: '5인 미만 부당해고 우회 경로', href: '/guide/dismissal/dismissal-small-business-under5-options' },
      { label: '해고예고수당 30일 미지급 청구', href: '/guide/dismissal/dismissal-notice-pay-30days-violation-claim' },
      { label: '해고무효확인 민사소송 트랙', href: '/guide/dismissal/dismissal-relief-period-expired-civil-route' },
      { label: '해고예고수당 일반 가이드', href: '/guide/dismissal/dismissal-notice-pay' },
    ],
  },

  // ─── 2. dismissal / dismissal-collective-redundancy-50days-consultation-violation ───
  {
    domain: 'dismissal',
    slug: 'dismissal-collective-redundancy-50days-consultation-violation',
    keyword: '경영상 정리해고 50일 협의 위반',
    questionKeyword: '회사가 갑자기 부서 폐지로 정리해고 통보를 했는데 사전 협의나 통보가 전혀 없었어요. 다툴 수 있나요?',
    ctaKeyword: '정리해고 절차 위반 점검',
    type: '절차형',
    perspective: 'victim',
    meta: {
      title: '정리해고 50일 협의 위반 — 4단계 다툼 정리 | 로앤가이드',
      description:
        '경영상 정리해고를 받았지만 회사가 50일 사전 통보·근로자대표 협의 의무를 건너뛰었다면 4가지 다툼 트랙을 지금 확인하세요.',
    },
    intro:
      '<p>"\'다음 달부터 부서가 통합되니 정리해고 대상\'이라며 어제 통보를 받았어요. 50일 전에 알려야 한다는데 그런 절차도 없었고, 노조나 근로자대표와 협의했다는 얘기도 들은 적이 없습니다." 경영상 이유에 의한 해고(정리해고)는 근로기준법 제24조에 따라 ① 긴박한 경영상 필요 ② 해고 회피를 위한 노력 ③ 합리적·공정한 해고 기준 ④ 근로자대표와의 50일 사전 협의 4가지 요건을 모두 갖춰야 정당성이 인정되는 영역입니다. 대전고법 2023나51568 사건은 회사가 경영상 정리해고로 통보했지만 절차적 요건도 갖추지 못했다는 이유로 해고를 무효라고 본 사례라, 4요건 중 하나라도 결여되면 다툼 트랙이 열리는 영역으로 평가될 여지가 있습니다. 해고일로부터 3개월 이내라면 노동위 부당해고 구제신청을 검토할 수 있습니다.</p>',
    sections: [
      {
        title: 'Q. 정리해고 4요건 점검 (근로기준법 제24조)',
        content:
          '<p><strong style="color:#1e3a5f">A. 긴박한 경영상 필요·해고회피 노력·합리적 기준·50일 협의 4단계 모두 충족되어야 합니다.</strong></p>\n<ul>\n<li><strong>① 긴박한 경영상 필요성</strong> — 도산 회피·재무구조 개선·경쟁력 회복을 위한 객관적 필요성. 단순 비용절감·경영효율화는 인정되기 어려운 사례가 있어, 회사 재무자료·경영지표 입증 부담은 사용자.</li>\n<li><strong>② 해고 회피 노력</strong> — 신규채용 중단·연장근로 축소·일시휴업·전직·희망퇴직 등 사전 조치. 이런 노력 없이 바로 해고로 넘어가면 절차 위반 정황입니다.</li>\n<li><strong>③ 합리적·공정한 해고 기준</strong> — 근속·연령·부양가족·평가 등 객관적 지표. 특정 부서·직원만 표적된 정황이면 다툼 자료.</li>\n<li><strong>④ 근로자대표 50일 사전 협의</strong> — 노동조합 또는 근로자대표에게 해고 50일 전 통보 + 협의. 통보만 있고 실질 협의 부재면 절차 무효 정황으로 평가될 여지가 있습니다.</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 4요건은 모두 사용자 입증 부담 영역. 대전고법 2023나51568은 절차적 요건 결여만으로도 해고 무효를 본 사례로, 50일 협의 부재가 단독으로 다툼 트랙이 될 수 있는 영역입니다.</blockquote>',
      },
      {
        title: '📌 이렇게 진행됩니다 — 정리해고 다툼 5단계',
        content:
          '<p><strong style="color:#1e3a5f">A. 노동위 부당해고 구제 절차를 기준으로 보면 다음 흐름으로 진행됩니다.</strong></p>\n<ol>\n<li><strong>1단계 — 통보·재무 자료 보존 (즉시)</strong> — 해고통보서·부서 폐지 안내·전체 회의 메일·재무공시·회사 채용공고·잔류자 명단.</li>\n<li><strong>2단계 — 회사에 4요건 입증자료 서면 요청 (3~7일)</strong> — 내용증명으로 "긴박한 경영상 필요·해고회피 노력·해고 기준·근로자대표 협의 자료 공개 요청". 회사 비협조 자체가 다툼 자료.</li>\n<li><strong>3단계 — 노동위 구제신청 (해고일 3개월 이내)</strong> — 5인 이상 사업장이면 사업장 관할 지방노동위. 4요건 결여 + 합리적 해고 기준 부재 두 트랙 주장.</li>\n<li><strong>4단계 — 심문회의 (접수일 60일 내외)</strong> — 입증부담은 회사 측. 50일 협의 부재·해고 기준 자의성·해고 회피 노력 부재 입증 자료가 핵심.</li>\n<li><strong>5단계 — 판정·민사 병행</strong> — 인용 시 원직복직 + 임금상당액. 정리해고 무효는 해고무효확인 민사 트랙도 동시 진행 가능 영역(대전고법 2023나51568 사례).</li>\n</ol>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 부당해고 구제신청 순서, AI로 정리하기</strong></p>\n<p style="margin:0;font-size:0.95em">정리해고 4요건 다툼 트랙을 AI가 안내해드립니다.</p>\n<a href="/chat?domain=dismissal" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">AI로 정리하기 →</a>\n</div>',
      },
      {
        title: '📋 준비서류 체크리스트 — 7가지',
        content:
          '<p><strong style="color:#1e3a5f">A. 절차 위반 입증 + 경영상 필요성 부재 입증 두 갈래로 정리하면 효율적입니다.</strong></p>\n<ul>\n<li><strong>해고통보서·정리해고 사유서</strong> — 통보 시점·해고 사유 명시. 50일 미만 통보는 절차 위반 직접 자료.</li>\n<li><strong>회사 재무공시·반기·연간 보고서</strong> — 긴박한 경영상 필요성 부재 정황. 동기간 임원 임금 인상·배당 자료가 결정적.</li>\n<li><strong>회사 신규 채용공고·다른 부서 인력 충원 자료</strong> — 해고 회피 노력 부재 입증. 해고와 동시 채용 정황이면 강력한 자료.</li>\n<li><strong>잔류자·해고자 명단·평가 자료</strong> — 해고 기준의 합리성·공정성 비교. 동등 평가자 잔류 정황이면 자의적 기준 다툼 자료.</li>\n<li><strong>근로자대표 또는 노조 협의 자료</strong> — 협의록·통보 메일·간담회 안내. 부재 자체가 절차 위반 자료.</li>\n<li><strong>근로계약서·취업규칙</strong> — 정리해고 절차 사규 명문 규정.</li>\n<li><strong>해고예고수당·미지급 임금 자료</strong> — 노동청 별도 진정 동시 진행 자료.</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">팁: 회사가 50일 협의 자료 공개를 거부하면 노동위 심문에서 입증 책임이 회사로 귀속되는 사례가 일반적이라, 회사 비협조 정황 자체를 자료로 남기는 것이 핵심 다툼 트랙입니다.</blockquote>',
      },
      {
        title: '⚠️ 다툼 포인트 + 🏛️ 신청·상담 경로',
        content:
          '<p><strong style="color:#1e3a5f">A. 회사 측 자주 주장과 무료 상담 기관을 정리하면 다음과 같습니다.</strong></p>\n<ul>\n<li><strong>"부서 폐지라 통상해고지 정리해고 아니다" 주장 반박</strong> — 일부 사업 폐지가 사업 전체 폐지와 같다고 볼 특별한 사정이 입증되어야 통상해고 인정 영역(대법원 2023두57876 법리). 형식 라벨 변경만으로 4요건 회피 어렵습니다.</li>\n<li><strong>"노조 없으니 협의 의무도 없다" 주장 반박</strong> — 노조 미가입 사업장이라도 근로자대표 선임·협의 의무가 있는 영역. 근로자대표 부재 자체가 절차 위반 자료.</li>\n<li><strong>"긴박한 경영상 필요는 회사 판단" 주장 반박</strong> — 객관적 입증 책임이 회사에 있는 영역. 동기간 임원 보수 인상·배당·신규투자 정황은 필요성 부재 다툼 자료.</li>\n<li><strong>"50일 미만이라도 통보는 했다" 주장 반박</strong> — 일방 통보가 아니라 협의 절차가 핵심. 답변 기회·대안 검토 부재면 통보=협의로 인정되기 어려운 사례.</li>\n<li><strong>해고무효확인 민사 별도 트랙</strong> — 노동위와 동시 진행 가능. 대전고법 2023나51568은 민사 트랙에서도 정리해고 무효 본 사례라 양 트랙 모두 검토할 수 있습니다.</li>\n</ul>\n<p><strong style="color:#1e3a5f">🏛️ 무료 상담·구제 기관</strong></p>\n<ul>\n<li><strong>대한법률구조공단 132</strong> — 정리해고·부당해고 무료 상담.</li>\n<li><strong>지방노동위원회 1644-2010</strong> — 구제신청 절차 안내.</li>\n<li><strong>고용노동부 1350</strong> — 대량고용변동 신고·해고예고수당 진정.</li>\n</ul>',
      },
    ],
    cases: [
      {
        title: '판례 — 정리해고 절차적 요건 결여만으로도 해고 무효',
        summary:
          '대전고법(청주) 2023나51568 사건(대전고법(청주))에서 법원은 입주자대표회의가 아파트 관리 방식을 자치에서 위탁으로 변경하기로 의결한 후 관리사무소장을 해고한 사안에서, 해당 해고는 근로기준법 제24조에서 정한 정리해고 요건을 갖추지 못했고 입주자대표회의 취업규칙에서 정한 절차적 요건도 갖추지 못했으므로 무효라고 판시했습니다. 정리해고는 ① 긴박한 경영상 필요성 ② 해고회피 노력 ③ 합리적·공정한 해고 기준 ④ 근로자대표 50일 사전 협의 4요건을 모두 충족해야 하며, 절차적 요건 결여만으로도 무효가 된다고 보았습니다.',
        takeaway: '4요건 중 50일 협의 부재·근로자대표 미선임만으로도 정리해고 무효 다툼이 단독으로 가능한 영역이라, 통보 시점·협의 부재 정황만 정리해도 다툼 트랙이 열리는 사례가 있습니다.',
      },
    ],
    faq: [
      {
        question: '회사가 "긴급해서 50일 못 채웠다"고 합니다',
        answer:
          '<strong>긴급성 입증 책임은 회사에 있는 영역입니다.</strong> 갑작스런 거래 단절·도산 위기 등 객관적 자료가 부재하면 50일 단축이 정당화되지 않는 사례가 일반적이라, 자료 요청·자료 부재 정황을 다투는 트랙이 열립니다.',
      },
      {
        question: '근로자대표가 누군지 모르겠어요',
        answer:
          '<strong>근로자대표 미선임 자체가 절차 위반 정황입니다.</strong> 회사가 근로자대표 선임 절차를 안내·운영하지 않은 점이 협의 부재 자료가 되어, 다툼 트랙에서 회사 측에 불리한 정황으로 평가될 여지가 있는 영역입니다.',
      },
      {
        question: '제 자리에 다른 사람이 채워졌어요',
        answer:
          '<strong>해고 회피 노력 부재 + 자의적 해고 기준 정황 자료입니다.</strong> 동등 직무에 신규 채용·다른 직원 배치가 있다면 4요건 중 두 가지가 동시에 결여되는 영역으로 평가될 여지가 있습니다.',
      },
      {
        question: '정리해고 통보 받은 직후 사직서 쓰라고 합니다',
        answer:
          '<strong>의원면직 위장 사례로 무효 다툼 가능 영역입니다.</strong> 정리해고 통보 후 사직서 종용은 진의 아닌 의사표시로 평가될 여지가 있어(대법원 2005다38270 법리), 사직서 서명 전 132 무료 상담 검토를 권장합니다.',
      },
      {
        question: '소규모 회사인데 정리해고 대상이 저 한 명이에요',
        answer:
          '<strong>1명도 정리해고 4요건 적용되는 영역입니다.</strong> 대상자 수가 적다고 4요건이 면제되지 않는 사례. 오히려 자의적 표적 정황이 더 강하게 다툼 자료가 되는 영역으로 평가될 여지가 있습니다.',
      },
    ],
    cta: { text: '부당해고 구제신청 순서, AI로 정리하기', link: '/chat?domain=dismissal' },
    internalLinks: [
      { label: '50명 이상 정리해고 1명 통보 누락', href: '/guide/dismissal/dismissal-collective-redundancy-50plus-one-omitted-notice' },
      { label: '경영상 임금삭감 거부 해고', href: '/guide/dismissal/dismissal-economic-layoff-paycut-refusal' },
      { label: '회사 합병 후 직무 폐지 해고', href: '/guide/dismissal/dismissal-company-merger-position-elimination' },
      { label: '구조조정 우선재고용권', href: '/guide/dismissal/dismissal-restructuring-recall-priority-rights' },
      { label: '구조조정 자의적 선정기준', href: '/guide/dismissal/dismissal-restructuring-unfair-criteria' },
    ],
  },

  // ─── 3. dismissal / dismissal-resignation-letter-signed-revoke-window ───
  {
    domain: 'dismissal',
    slug: 'dismissal-resignation-letter-signed-revoke-window',
    keyword: '권고사직 동의서 사직서 철회',
    questionKeyword: '권고사직 동의서에 서명했는데 다음 날 후회됩니다. 철회할 수 있는 시점이 있나요?',
    ctaKeyword: '사직서 철회 점검',
    type: 'Q&A형',
    perspective: 'victim',
    meta: {
      title: '권고사직 서명 후 철회 — 4가지 다툼 트랙 | 로앤가이드',
      description:
        '권고사직 동의서·사직서를 서명했지만 강박이나 진의 부재로 철회·취소하고 싶다면 4단계 다툼 트랙을 지금 확인하세요.',
    },
    intro:
      '<p>"인사팀이 \'오늘 안에 결정하라, 사인 안 하면 징계해고로 갈 수밖에 없다\'고 압박해서 권고사직 동의서에 서명했어요. 집에 와서 보니 너무 성급했습니다. 다음 날 회사에 \'없던 일로 해달라\'고 말했지만, 회사는 \'이미 처리됐다\'고 답합니다." 사직서·권고사직 동의서는 형식상 본인 의사표시지만, 사용자 강요·기망·즉시 결정 압박 하에서 작성되었다면 ① 진의 아닌 의사표시(민법 제107조) ② 강박에 의한 의사표시(민법 제110조) ③ 사용자 측 회수 거부 시 의원면직 위장 해고로 평가될 여지가 있는 영역입니다. 대법원 2005다38270 사건은 의원면직 형식을 취했으나 사직 의사 없는 근로자가 어쩔 수 없이 사직서를 작성·제출한 경우 해고에 해당한다고 판시했습니다. 즉 동의서 서명 직후라도 다툼 트랙이 닫힌 것이 아니어서, 회사 수리 전 또는 직후라면 의사표시 철회·취소 검토를 진행할 수 있습니다.</p>',
    sections: [
      {
        title: 'Q. 사직서·권고사직 동의서 철회 4단계 점검',
        content:
          '<p><strong style="color:#1e3a5f">A. 의사표시 도달·수리·진의·강박 4단계로 철회·취소를 검토할 수 있습니다.</strong></p>\n<ul>\n<li><strong>① 의사표시 도달 전 철회</strong> — 동의서·사직서가 회사에 도달하기 전이라면 자유롭게 철회 가능 영역(민법 제111조). 우편 발송 직후·이메일 미수신 정황이 핵심.</li>\n<li><strong>② 회사 수리 전 철회</strong> — 도달했어도 회사가 수리(승낙) 의사표시를 하기 전이라면 합의해지로 보아 철회 가능한 사례. 인사팀·대표 결재 시점 확인이 핵심.</li>\n<li><strong>③ 진의 아닌 의사표시 (민법 제107조)</strong> — 사직 의사 없이 형식상 서명한 경우, 회사가 그 사정을 알았거나 알 수 있었으면 무효. 일괄사직서·즉시 결정 압박이 정황 자료.</li>\n<li><strong>④ 강박에 의한 의사표시 (민법 제110조)</strong> — "사인 안 하면 징계해고"·"퇴직금 못 받게 한다" 등 위협이 있었다면 취소권 발생. 즉시 의사표시 후 별도 통지로 취소.</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 대법원 2005다38270은 의원면직 형식이라도 사직 의사 없는 사직서 작성·제출은 해고에 해당한다고 본 영역. 서명 직후라도 진의·강박 정황 자료가 있으면 다툼 트랙이 열려, 노동위 부당해고 구제 + 해고무효확인 민사 두 트랙 검토를 동시에 진행할 수 있습니다.</blockquote>',
      },
      {
        title: '📌 이렇게 진행됩니다 — 사직서 철회 5단계',
        content:
          '<p><strong style="color:#1e3a5f">A. 의사표시 철회 + 노동위 구제 절차를 기준으로 보면 다음 흐름으로 진행됩니다.</strong></p>\n<ol>\n<li><strong>1단계 — 즉시 철회 통지 (24시간 내)</strong> — 카톡·문자·이메일 + 내용증명으로 "사직서·동의서 철회 의사 명시 + 철회 사유(진의 부재·강박)" 통지. 시점이 가장 핵심.</li>\n<li><strong>2단계 — 강박·압박 정황 자료 보존 (즉시)</strong> — 인사팀과의 면담 녹취·카톡·메일·증인. "사인 안 하면 징계해고" 같은 발언 자료가 결정적입니다.</li>\n<li><strong>3단계 — 노동위 부당해고 구제신청 (해고처분 효력 발생일 3개월 이내)</strong> — 의원면직 위장 해고로 다툼. 효력 발생일은 사직서 수리일 또는 회사가 거부 통지한 날 기준.</li>\n<li><strong>4단계 — 심문·민사 병행 (60일·3년)</strong> — 노동위는 의사표시 철회 + 진의·강박 정황 입증. 해고무효확인 민사도 동시 검토 가능 영역.</li>\n<li><strong>5단계 — 판정·복직 또는 화해권고</strong> — 인용 시 원직복직 + 임금상당액. 노동위 화해권고로 사직 처리 + 위로금 합의 마무리도 가능 사례.</li>\n</ol>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 사직서 쓰기 전 확인할 것, AI로 점검하기</strong></p>\n<p style="margin:0;font-size:0.95em">사직서 서명 후 철회·강박 다툼 트랙을 AI가 안내해드립니다.</p>\n<a href="/chat?domain=dismissal" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">AI로 정리하기 →</a>\n</div>',
      },
      {
        title: '📋 준비서류 체크리스트 — 7가지',
        content:
          '<p><strong style="color:#1e3a5f">A. 의사표시 자료 + 강박·진의 부재 자료 두 갈래로 정리하면 효율적입니다.</strong></p>\n<ul>\n<li><strong>사직서·권고사직 동의서 사본</strong> — 작성일·서명·내용 명시. 회사가 회수해 갔으면 자체 사진·메일 첨부본이 필수 자료.</li>\n<li><strong>철회 통지 자료</strong> — 카톡·문자·이메일·내용증명 발송 영수증. 시점이 결정적인 영역입니다.</li>\n<li><strong>인사팀 면담 녹취·메모</strong> — "사인 안 하면 징계", "오늘 안에 결정", "퇴직금 안 준다" 등 강박 발언 자료.</li>\n<li><strong>증인 진술서</strong> — 동석한 동료·옆 부서 직원 진술. 면담 분위기·강요 정황 보완.</li>\n<li><strong>회사 통보 메일·카톡</strong> — 권고사직 통보 시점·내용·결정 시한 압박 자료.</li>\n<li><strong>근로계약서·취업규칙</strong> — 사직서 처리·수리 절차 사규 명문 규정.</li>\n<li><strong>4대보험 상실신고서</strong> — 사직 처리 시점 객관적 입증. 고용보험 자격상실 사유 코드도 확인 자료.</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">팁: 사직서 작성 직후 가능한 빨리 내용증명으로 철회 통지를 보내고 발송 영수증·등기번호를 보관해두면, 추후 노동위 심문에서 시점 다툼이 줄어드는 사례가 일반적입니다.</blockquote>',
      },
      {
        title: '⚠️ 다툼 포인트 + 🏛️ 신청·상담 경로',
        content:
          '<p><strong style="color:#1e3a5f">A. 회사 측 자주 주장과 무료 상담 기관을 정리하면 다음과 같습니다.</strong></p>\n<ul>\n<li><strong>"본인이 자발적으로 사인했다" 주장 반박</strong> — 본인 서명 자체가 진의를 곧바로 의미하지 않는 영역. 즉시 결정 압박·강박 정황이 있으면 진의 부재 다툼이 가능합니다(대법원 2005다38270).</li>\n<li><strong>"이미 수리 처리 완료" 주장 반박</strong> — 수리 시점이 입증 핵심. 결재 라인·인사 시스템 입력 시점이 철회 통지 시점보다 늦으면 합의해지 미성립 다툼 트랙이 열리는 영역.</li>\n<li><strong>"퇴직금·실업급여 받았으니 신의칙" 주장 반박</strong> — 명시적 이의 유보·강박 정황이 있으면 신의칙 위반 아닌 사례(대법원 2005다38270 참조). 수령 직전·직후 철회 의사 표시 자료가 핵심.</li>\n<li><strong>"강박은 형사처벌 받아야 인정" 주장 반박</strong> — 민법상 강박은 형사 강요죄와 요건이 다른 영역. 형사 무혐의여도 민법상 강박·진의 부재 다툼 가능 사례.</li>\n<li><strong>해고무효확인 민사 별도 트랙</strong> — 노동위 3개월 시한이 지났거나 5인 미만이어도 민사 트랙이 열립니다. 시효는 일반 시효(10년) 적용 영역.</li>\n</ul>\n<p><strong style="color:#1e3a5f">🏛️ 무료 상담·구제 기관</strong></p>\n<ul>\n<li><strong>대한법률구조공단 132</strong> — 사직서 철회·해고무효확인 무료 상담.</li>\n<li><strong>지방노동위원회 1644-2010</strong> — 부당해고 구제신청 절차 안내.</li>\n<li><strong>고용노동부 1350</strong> — 의원면직 위장 해고 진정.</li>\n</ul>',
      },
    ],
    cases: [
      {
        title: '판례 — 의원면직 형식이라도 진의 없는 사직은 해고에 해당',
        summary:
          '대법원 2005다38270 사건(대법원, 2005.11.25 선고)에서 법원은 의원면직의 형식을 취하였으나 사직의 의사 없는 근로자에게 어쩔 수 없이 사직서를 작성·제출하게 한 경우 그 의사표시는 진의 아닌 의사표시로서 무효이고, 그 의원면직 처분은 실질적으로 해고에 해당한다고 판시했습니다. 또한 해고 처분에 대한 명시적 이의 유보 없이 퇴직금을 수령한 후 해고처분 무효확인 소송을 제기하더라도 그 사정만으로 신의칙·금반언 원칙에 반하지 않는 경우가 있다고 보았습니다.',
        takeaway: '동의서·사직서 서명 자체가 본인 의사를 곧바로 의미하지 않으며, 강박·즉시 결정 압박·진의 부재 정황이 있으면 의원면직 위장 해고로 다툼 트랙이 열리는 영역입니다. 서명 직후 철회 의사 표시와 정황 자료 보존이 핵심.',
      },
    ],
    faq: [
      {
        question: '서명한 다음 날 바로 회사에 "취소하고 싶다"고 했는데 거부됐어요',
        answer:
          '<strong>철회 통지 시점이 회사 수리 전이면 합의해지 미성립 다툼 트랙이 열립니다.</strong> 결재 시점·인사 시스템 입력 시점을 회사가 입증해야 하는 영역으로, 노동위 구제신청과 민사 검토를 함께 진행할 수 있습니다.',
      },
      {
        question: '권고사직 위로금을 이미 받았는데 다툴 수 있나요?',
        answer:
          '<strong>이의 유보를 명시했거나 강박 정황이 있으면 가능합니다.</strong> 대법원 2005다38270은 명시적 이의 유보 없는 수령도 신의칙 위반이 아닌 경우가 있다고 보았습니다. 수령 시점·철회 통지 시점 비교가 핵심 자료입니다.',
      },
      {
        question: '인사팀이 "사인 안 하면 징계해고"라고 했어요',
        answer:
          '<strong>강박에 의한 의사표시 정황 자료입니다.</strong> 녹취·동석자 진술이 있으면 민법 제110조 취소권 발생 다툼 트랙이 열리는 영역. 즉시 내용증명으로 취소 의사 통지가 안전합니다.',
      },
      {
        question: '회사가 "이미 4대보험 상실 신고했다"고 합니다',
        answer:
          '<strong>상실 신고 시점이 본인 의사표시 수리 시점과 일치하지 않을 수 있습니다.</strong> 신고 자체가 합의해지 성립을 곧바로 의미하지 않는 영역으로, 시점 다툼 + 진의·강박 다툼이 함께 열립니다.',
      },
      {
        question: '권고사직 동의서에 "철회 불가" 조항이 있어요',
        answer:
          '<strong>약정 자체가 무효일 수 있는 영역입니다.</strong> 사용자가 일방적으로 마련한 부동의문에 강박으로 서명한 경우라면 진의 아닌 의사표시·강박 다툼 결과 약정 효력이 부정되는 사례가 있어, 132 무료 상담 검토를 권장합니다.',
      },
    ],
    cta: { text: '사직서 쓰기 전 확인할 것, AI로 점검하기', link: '/chat?domain=dismissal' },
    internalLinks: [
      { label: '강요 사직서 진의 다툼', href: '/guide/dismissal/dismissal-forced-resignation-letter-invalidation' },
      { label: '권고사직 거부 후 압박 해고', href: '/guide/dismissal/dismissal-recommended-resignation-refused-pressure' },
      { label: '권고사직 후 사직 철회', href: '/guide/dismissal/dismissal-resignation-after-recommendation-revoke' },
      { label: '권고사직 트랩 회피', href: '/guide/dismissal/dismissal-recommended-resign-trap' },
      { label: '강요 퇴사 후 대응', href: '/guide/dismissal/dismissal-constructive-forced-resignation' },
    ],
  },

  // ─── 4. dismissal / dismissal-dispatch-implicit-employment-direct-track ───
  {
    domain: 'dismissal',
    slug: 'dismissal-dispatch-implicit-employment-direct-track',
    keyword: '파견 도급 묵시적 근로계약 직접고용',
    questionKeyword: '파견업체 소속이지만 실제로는 원청에서 일했어요. 원청에서 갑자기 나오지 말라는데 다툴 수 있나요?',
    ctaKeyword: '파견 직접고용 다툼 정리',
    type: 'Q&A형',
    perspective: 'victim',
    meta: {
      title: '파견·도급 직접고용의무 — 5가지 다툼 정리 | 로앤가이드',
      description:
        '파견·도급 형식이지만 사용사업주(원청) 지휘명령을 받았다면 묵시적 근로계약·직접고용의무 5가지 다툼 트랙을 지금 확인하세요.',
    },
    intro:
      '<p>"3년째 같은 원청 공장에서 같은 라인에서 일했어요. 명함은 파견업체 소속이고 월급도 거기서 받지만, 출퇴근 통제·작업 지시·휴가 결재 모두 원청 반장에게 받았습니다. 어제 갑자기 원청이 \'다음 주부터 나오지 마라\'고 했고, 파견업체는 \'우리는 자리가 없다\'고 합니다." 파견근로자보호법 제6조의2는 사용사업주가 일정 요건을 충족하면 파견근로자를 직접고용할 의무를 부담한다고 정하고, 대법원 2018다207847 사건은 이 직접고용의무에 따른 근로계약은 원칙적으로 기간을 정하지 않은 근로계약(정규직)이라고 판시했습니다. 즉 형식상 파견·도급 계약이라도 실질적으로 사용사업주 지휘명령 하에 있었다면 ① 묵시적 근로계약 ② 불법파견 직접고용의무 ③ 도급 위장 파견 다툼 트랙이 열려, 원청을 상대로 한 해고무효 + 직접고용 청구가 가능한 영역으로 평가될 여지가 있습니다.</p>',
    sections: [
      {
        title: 'Q. 파견·도급 직접고용 다툼 5단계 점검',
        content:
          '<p><strong style="color:#1e3a5f">A. 지휘명령·작업장 통합·기간·고용형태·해고 5단계로 점검할 수 있습니다.</strong></p>\n<ul>\n<li><strong>① 지휘명령 실태</strong> — 작업 지시·휴가 결재·근태 통제·평가가 누구로부터 왔는지. 원청 반장·관리자가 실질적 지휘를 했다면 도급 위장 파견 정황 자료.</li>\n<li><strong>② 작업장 통합 정도</strong> — 원청 직원과 같은 라인·같은 작업·같은 휴게실. 분리되지 않은 통합 작업이면 묵시적 근로계약 정황입니다.</li>\n<li><strong>③ 사용기간</strong> — 파견 근로 2년 초과(파견법 제6조 제2항·제6조의2 제1항) 시 직접고용의무 발생 영역. 형식상 업체 변경되어도 실질 동일 사용이면 합산되는 사례.</li>\n<li><strong>④ 직접고용 시 고용형태</strong> — 대법원 2018다207847 법리에 따르면 직접고용은 원칙적 기간의 정함이 없는 근로계약. 회사가 기간제로 강요하면 그 부분만 무효.</li>\n<li><strong>⑤ 해고·계약 종료 형식</strong> — 원청이 일방적으로 노무 수령 거부 시 묵시적 해고 평가 가능 영역. 노동위 부당해고 + 직접고용 청구 동시 트랙.</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 형식상 파견·도급이라도 실질적 지휘명령 + 사용기간이 직접고용의무를 발생시키는 영역. 대법원 2018다207847은 직접고용의무 발생 시 근로계약은 원칙적으로 정규직이라고 보아, 회사 측 기간제 강요 주장이 부정되는 사례가 일반적입니다.</blockquote>',
      },
      {
        title: '📌 이렇게 진행됩니다 — 직접고용 다툼 5단계',
        content:
          '<p><strong style="color:#1e3a5f">A. 노동위 부당해고 + 직접고용 청구 절차를 기준으로 보면 다음 흐름으로 진행됩니다.</strong></p>\n<ol>\n<li><strong>1단계 — 지휘명령 자료 보존 (즉시)</strong> — 작업 지시 카톡·메일·근태 결재·평가표·원청 반장 연락처·원청 직원과의 협업 자료. 사용기간 입증용 4대보험 가입·근로계약서 갱신 이력.</li>\n<li><strong>2단계 — 원청에 직접고용 서면 요구 (3~7일)</strong> — 내용증명으로 "파견법 제6조의2 직접고용의무 이행 + 정규직 근로계약 체결 요청". 무대응 자체가 다툼 자료.</li>\n<li><strong>3단계 — 노동위 부당해고 구제신청 (해고일 3개월 이내)</strong> — 원청을 사용자로 하여 신청. 묵시적 근로계약·직접고용의무 위반 두 트랙 주장.</li>\n<li><strong>4단계 — 심문회의·민사 병행 (60일·3년)</strong> — 입증 부담은 원청 측. 도급 형식·실질 차이 비교(작업장·지휘명령·임금지급) 입증 자료가 핵심.</li>\n<li><strong>5단계 — 판정·직접고용 청구 민사 (10년 시효)</strong> — 노동위 인용 시 원직복직 + 임금상당액. 직접고용 자체 청구는 민사 별도 트랙으로 해고무효확인 + 근로자 지위 확인 청구 가능 영역.</li>\n</ol>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 부당해고 구제신청 순서, AI로 정리하기</strong></p>\n<p style="margin:0;font-size:0.95em">파견·도급 직접고용 다툼 트랙을 AI가 안내해드립니다.</p>\n<a href="/chat?domain=dismissal" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">AI로 정리하기 →</a>\n</div>',
      },
      {
        title: '📋 준비서류 체크리스트 — 7가지',
        content:
          '<p><strong style="color:#1e3a5f">A. 지휘명령 입증 + 사용기간 입증 두 갈래로 정리하면 효율적입니다.</strong></p>\n<ul>\n<li><strong>원청 반장·관리자와의 카톡·메일·문자</strong> — 작업 지시·근태 통제·휴가 결재 자료. 가장 핵심 입증 자료.</li>\n<li><strong>출입증·작업복·명찰 사진</strong> — 원청 사업장 통합 정황. 원청 로고 표기 여부도 자료.</li>\n<li><strong>근태기록·평가표</strong> — 누가 결재·평가했는지 확인. 원청 측 결재라면 결정적 자료.</li>\n<li><strong>파견·도급 계약서·업체 변경 이력</strong> — 사용기간 산정용. 형식상 업체 변경에도 실질 동일 사용 입증.</li>\n<li><strong>4대보험 가입·상실 신고서</strong> — 사용기간 객관적 입증.</li>\n<li><strong>해고통보 자료 (원청·파견업체 양쪽)</strong> — "더는 나오지 마라"·"자리 없다" 발언 자료.</li>\n<li><strong>같은 라인 원청 정규직 직원과의 비교 자료</strong> — 동일 직무·임금 차이·복리후생 차이가 차별 다툼 자료.</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">팁: 원청 반장과의 작업 지시 카톡 한 건이 도급 위장 파견 다툼의 결정적 자료가 되는 사례가 일반적이라, 해고 통보 직후 휴대폰 자료 백업이 가장 시급한 영역입니다.</blockquote>',
      },
      {
        title: '⚠️ 다툼 포인트 + 🏛️ 신청·상담 경로',
        content:
          '<p><strong style="color:#1e3a5f">A. 회사 측 자주 주장과 무료 상담 기관을 정리하면 다음과 같습니다.</strong></p>\n<ul>\n<li><strong>"파견업체 소속이라 원청은 사용자 아니다" 주장 반박</strong> — 실질적 지휘명령 입증 시 묵시적 근로계약 또는 직접고용의무 발생 영역. 형식 라벨만으로 책임 회피 어렵습니다(대법원 2018다207847).</li>\n<li><strong>"도급계약이지 파견 아니다" 주장 반박</strong> — 도급은 도급인의 지휘명령이 없어야 인정. 작업 지시·근태 통제·평가가 원청에서 왔다면 도급 위장 파견 정황 자료.</li>\n<li><strong>"기간제로 직접고용 가능" 주장 반박</strong> — 대법원 2018다207847은 직접고용의무 이행 시 원칙적 정규직 영역으로 보았습니다. 기간제 강요 부분은 무효 다툼 자료.</li>\n<li><strong>"파견업체에서 자리 없다고 한 거지 해고 아니다" 주장 반박</strong> — 원청 노무 수령 거부 자체가 묵시적 해고로 평가될 여지가 있는 영역(대법원 2022두57695 법리 참조). 파견업체와 원청 양쪽 다툼 가능.</li>\n<li><strong>해고예고수당 별도 청구</strong> — 원청·파견업체 어느 쪽이든 사용자 인정 시 30일 미예고 시 통상임금 30일분 청구 가능 영역.</li>\n</ul>\n<p><strong style="color:#1e3a5f">🏛️ 무료 상담·구제 기관</strong></p>\n<ul>\n<li><strong>대한법률구조공단 132</strong> — 파견·직접고용 다툼 무료 상담.</li>\n<li><strong>지방노동위원회 1644-2010</strong> — 구제신청 절차 안내.</li>\n<li><strong>고용노동부 1350</strong> — 불법파견 신고·임금체불 진정.</li>\n</ul>',
      },
    ],
    cases: [
      {
        title: '판례 — 파견법상 직접고용의무 이행 시 원칙적 정규직 근로계약',
        summary:
          '대법원 2018다207847 사건(대법원, 2022.01.27 선고)에서 법원은 파견근로자보호법 제6조의2 제1항에 따라 사용사업주가 파견근로자를 직접고용하는 경우 기간을 정하지 않은 근로계약을 체결하여야 한다고 판시했습니다. 다만 예외적으로 기간제 근로계약을 체결할 수 있는 특별한 사정이 인정되는 경우가 있으며, 이에 관한 증명책임은 사용사업주에게 있다고 보았습니다. 그런 특별한 사정 없이 체결한 기간제 근로계약은 기간을 정한 부분이 무효라고 판시했습니다.',
        takeaway: '파견근로자가 직접고용의무 이행을 청구할 때 원청이 "기간제로 직접고용했다"고 주장해도 그 부분은 무효 다툼 트랙이 열리는 사례가 있어, 형식상 짧은 기간제 계약을 받았더라도 정규직 지위 확인 청구를 검토할 수 있는 영역입니다.',
      },
    ],
    faq: [
      {
        question: '파견업체 소속인데 원청을 상대로 다툴 수 있나요?',
        answer:
          '<strong>실질적 지휘명령 입증 시 가능합니다.</strong> 원청 반장의 작업 지시·근태 통제 자료가 있으면 묵시적 근로계약 또는 파견법상 직접고용의무 다툼이 원청을 상대로 열리는 영역(대법원 2018다207847).',
      },
      {
        question: '파견업체가 계속 바뀌었는데 사용기간 합산되나요?',
        answer:
          '<strong>실질 동일 사용이면 합산되는 사례가 일반적입니다.</strong> 형식상 업체 변경이라도 같은 작업장·같은 직무·같은 지휘명령이면 사용기간 합산이 직접고용의무 발생 다툼 자료가 됩니다.',
      },
      {
        question: '도급계약서에 도급이라고 명시돼 있어요',
        answer:
          '<strong>형식 라벨만으로 도급으로 인정되지 않습니다.</strong> 실질적 지휘명령·작업 통합 정도가 핵심 판단 기준 영역. 작업 지시 카톡 한 건이 도급 위장 파견 다툼의 결정적 자료가 되는 사례가 있습니다.',
      },
      {
        question: '원청에서 "다음 주부터 오지 마라"고 한 게 해고인가요?',
        answer:
          '<strong>묵시적 해고로 평가될 수 있는 영역입니다.</strong> 원청 노무 수령 거부가 반복·확정적이면 대법원 2022두57695 법리에 따라 해고로 보는 사례가 있어, 노동위 구제신청 검토를 진행할 수 있습니다.',
      },
      {
        question: '직접고용 인정되면 정규직으로 전환되나요?',
        answer:
          '<strong>원칙적으로 정규직(기간의 정함 없는) 근로계약입니다.</strong> 대법원 2018다207847에 따라 회사가 "기간제로 고용한다"고 해도 그 부분은 무효라 정규직 지위 확인 다툼 트랙이 열리는 영역입니다.',
      },
    ],
    cta: { text: '부당해고 구제신청 순서, AI로 정리하기', link: '/chat?domain=dismissal' },
    internalLinks: [
      { label: '도급 위장 외주화 후 팀 해고', href: '/guide/dismissal/dismissal-disguised-outsourcing-team-transfer-fired' },
      { label: '하청-원청 책임 분배', href: '/guide/dismissal/dismissal-subcontractor-principal-responsibility' },
      { label: '플랫폼 노동자 근로자성', href: '/guide/dismissal/dismissal-platform-worker-rights' },
      { label: '프리랜서 근로자성 다툼', href: '/guide/dismissal/dismissal-freelancer-worker-status' },
      { label: '기간제 2년 초과 정규직 전환', href: '/guide/dismissal/dismissal-fixed-term-2year-conversion' },
    ],
  },

  // ─── 5. dismissal / dismissal-disciplinary-rehearing-procedural-defect ───
  {
    domain: 'dismissal',
    slug: 'dismissal-disciplinary-rehearing-procedural-defect',
    keyword: '징계해고 재심 절차 하자 무효',
    questionKeyword: '징계해고 통보를 받았는데 재심 신청을 했더니 형식적으로 30분만에 끝났어요. 절차 문제로 다툴 수 있나요?',
    ctaKeyword: '징계 재심 절차 하자 점검',
    type: 'Q&A형',
    perspective: 'victim',
    meta: {
      title: '징계해고 재심 하자 — 5가지 무효 다툼 정리 | 로앤가이드',
      description:
        '징계해고 재심·소명 기회가 형식적이거나 인사위원회 구성이 사규에 어긋났다면 절차 하자만으로도 해고를 다툴 수 있는 5단계 트랙을 지금 확인하세요.',
    },
    intro:
      '<p>"\'성희롱 사실이 있다\'며 징계해고 통보를 받았어요. 재심 신청도 했는데, 막상 가보니 30분 만에 끝났고 회사가 제시한 자료를 미리 받지도 못했습니다. 인사위원회 구성도 평소 듣던 사람들이 아니더군요." 징계해고는 사유 자체가 정당해도 절차적 요건 위반만으로 무효가 되는 영역입니다. 대법원 2020두31361·2017두70793 사건은 원래의 징계처분이 요건을 갖추었더라도 재심절차를 전혀 이행하지 않거나 재심에 중대한 하자가 있어 재심의 효력을 인정할 수 없는 경우 징계처분이 무효라고 판시했습니다. 또 징계위원회 구성이 단체협약·취업규칙·징계규정에 어긋나면 그 결의를 거친 징계처분도 원칙적 무효라고 보았습니다. 즉 ① 인사위원회 구성 ② 출석통지 절차 ③ 소명 기회 보장 ④ 자료 사전 제공 ⑤ 재심 실효성 5가지 중 하나라도 결여되면 절차 하자 다툼 트랙이 열려, 해고일로부터 3개월 이내라면 노동위 부당해고 구제신청을 검토할 수 있습니다.</p>',
    sections: [
      {
        title: 'Q. 징계 절차 하자 5단계 점검',
        content:
          '<p><strong style="color:#1e3a5f">A. 위원회 구성·출석통지·소명·자료·재심 5단계 모두 검토할 수 있습니다.</strong></p>\n<ul>\n<li><strong>① 인사위원회 구성 (사규 준수 여부)</strong> — 단체협약·취업규칙·징계규정에서 정한 인원 구성·근로자위원 비율·위원 자격을 어긋나게 구성하면 결의 자체가 원칙적 무효 영역(대법원 2020두31361).</li>\n<li><strong>② 출석통지 절차 (기간·방식)</strong> — 사규에서 정한 기간 여유 두고 통지했는지. 통지 부재·기간 부족이면 절차 하자 자료(대법원 2015두54759).</li>\n<li><strong>③ 소명 기회 실질성</strong> — 위원회에서 충분한 소명·진술 기회가 보장됐는지. 30분 형식적 진행·반박 자료 제출 거부면 실질 부재 정황.</li>\n<li><strong>④ 자료 사전 제공</strong> — 회사가 제시한 징계 사유·증거자료를 사전에 받아봤는지. 위원회 당일 기습 제시면 방어권 침해 다툼 자료.</li>\n<li><strong>⑤ 재심 절차 실효성</strong> — 재심 신청을 받고도 형식적 진행·기록 미공개·새로운 위원회 미구성이면 재심 효력 인정 어려운 영역(대법원 2017두70793).</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 절차 하자는 사유 정당성과 무관하게 단독 무효 사유 영역. 회사가 사유 자체를 충실히 입증해도 재심 절차에 중대한 하자가 있으면 해고 무효 다툼이 열립니다(대법원 2020두31361·2017두70793).</blockquote>',
      },
      {
        title: '📌 이렇게 진행됩니다 — 절차 하자 다툼 5단계',
        content:
          '<p><strong style="color:#1e3a5f">A. 노동위 부당해고 구제 절차를 기준으로 보면 다음 흐름으로 진행됩니다.</strong></p>\n<ol>\n<li><strong>1단계 — 절차 자료 보존 (즉시)</strong> — 출석통지서·인사위원회 구성 명단·회의록·재심 결과 통지서·취업규칙·징계규정·단체협약. 통지서·회의록 사본 요청은 서면으로.</li>\n<li><strong>2단계 — 회사에 절차 자료 공개 요구 (3~7일)</strong> — 내용증명으로 "위원회 구성·회의록·재심 결과 회의록 등 자료 공개 요청". 비공개 자체가 다툼 자료가 됩니다.</li>\n<li><strong>3단계 — 노동위 부당해고 구제신청 (해고일 3개월 이내)</strong> — 절차 하자 + 사유 부당성 두 트랙 주장. 절차 하자가 단독으로도 무효 사유 영역.</li>\n<li><strong>4단계 — 심문회의 (접수일 60일 내외)</strong> — 입증 부담은 회사 측. 위원회 구성 사규 준수 + 출석통지 + 소명 기회 + 재심 실효성 전부 입증해야 하는 사례.</li>\n<li><strong>5단계 — 판정·민사 병행</strong> — 인용 시 원직복직 + 임금상당액. 사유 자체에는 판단 들어가지 않고 절차 하자만으로 무효 결정 가능 영역(대법원 2020두31361 법리).</li>\n</ol>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 부당해고 구제신청 순서, AI로 정리하기</strong></p>\n<p style="margin:0;font-size:0.95em">징계 절차 하자 다툼 트랙을 AI가 안내해드립니다.</p>\n<a href="/chat?domain=dismissal" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">AI로 정리하기 →</a>\n</div>',
      },
      {
        title: '📋 준비서류 체크리스트 — 7가지',
        content:
          '<p><strong style="color:#1e3a5f">A. 사규 자료 + 절차 진행 자료 두 갈래로 정리하면 효율적입니다.</strong></p>\n<ul>\n<li><strong>취업규칙·단체협약·징계규정</strong> — 인사위원회 구성·출석통지·소명 절차 사규 명문 규정. 회사가 어긴 조항 특정용.</li>\n<li><strong>출석통지서·통지 시점 자료</strong> — 사규 기간 준수 여부 확인. 기간 부족·통지 부재면 절차 하자 직접 자료.</li>\n<li><strong>인사위원회 구성 명단·회의록</strong> — 사규 준수 여부 확인. 구성 위반은 결의 자체가 원칙적 무효 영역.</li>\n<li><strong>재심 결과 통지서·재심 회의록</strong> — 재심 실효성 입증. 30분 형식 진행·자료 미공개면 다툼 자료.</li>\n<li><strong>해고통보서·해고 사유 통지서</strong> — 사유 명시 + 서면통지 의무(근로기준법 제27조) 준수 여부.</li>\n<li><strong>본인 진술서·반박 자료</strong> — 소명 기회 침해·자료 사전 미제공 정황 입증.</li>\n<li><strong>증인 (다른 위원회 출석자) 진술</strong> — 진행 시간·자료 제공 여부·소명 보장 정황 보완.</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">팁: 인사위원회·재심 회의록을 회사가 비공개하더라도 노동위 심문 단계에서 자료 제출 명령이 가능한 영역이라, 자체 메모·녹취·동석자 진술을 미리 정리해두면 다툼 트랙이 강해지는 사례가 일반적입니다.</blockquote>',
      },
      {
        title: '⚠️ 다툼 포인트 + 🏛️ 신청·상담 경로',
        content:
          '<p><strong style="color:#1e3a5f">A. 회사 측 자주 주장과 무료 상담 기관을 정리하면 다음과 같습니다.</strong></p>\n<ul>\n<li><strong>"사유 자체가 충분하니 절차 하자는 경미하다" 주장 반박</strong> — 사유 정당성과 무관하게 절차 하자만으로 무효 가능 영역(대법원 2020두31361). 회사 입증 부담이 두 갈래로 나뉘는 사례.</li>\n<li><strong>"본인이 출석해서 소명했으니 절차 충족" 주장 반박</strong> — 출석 자체가 절차 하자 치유로 곧바로 인정되지 않는 영역. 자료 사전 제공·진술 시간·반박 기회가 실질적이었는지가 별도 쟁점입니다.</li>\n<li><strong>"위원회 구성은 회사 재량" 주장 반박</strong> — 사규에서 정한 인원·자격·근로자위원 비율 위반은 원칙적 무효 영역(대법원 2017두70793). 재량으로 면책되지 않습니다.</li>\n<li><strong>"재심에서 결과가 같으니 의미 없다" 주장 반박</strong> — 재심 자체에 중대한 하자가 있으면 결과 무관 무효 영역. 형식적 30분 진행·자료 미공개·새 위원 미구성이 정황 자료.</li>\n<li><strong>해고무효확인 민사 별도 트랙</strong> — 노동위 인용 시 원직복직 + 임금상당액. 5인 미만이거나 노동위 시한 경과 시 민사 트랙도 검토할 수 있는 영역.</li>\n</ul>\n<p><strong style="color:#1e3a5f">🏛️ 무료 상담·구제 기관</strong></p>\n<ul>\n<li><strong>대한법률구조공단 132</strong> — 징계해고 절차 하자 무료 상담.</li>\n<li><strong>지방노동위원회 1644-2010</strong> — 부당해고 구제신청 절차 안내.</li>\n<li><strong>고용노동부 1350</strong> — 해고예고수당·임금체불 진정.</li>\n</ul>',
      },
    ],
    cases: [
      {
        title: '판례 — 재심절차 중대한 하자만으로도 징계처분 무효',
        summary:
          '대법원 2020두31361 사건(대법원, 2021.11.25 선고)에서 법원은 원래의 징계처분이 요건을 갖추었더라도 재심절차를 전혀 이행하지 않거나 재심절차에 중대한 하자가 있어 재심의 효력을 인정할 수 없는 경우 징계처분이 무효라고 판시했습니다. 또한 단체협약·취업규칙·징계규정에서 징계위원회 구성에 관하여 정하고 있음에도 이에 위반하여 구성한 징계위원회 결의를 거쳐 한 징계처분은 원칙적으로 무효라고 보았습니다(같은 취지: 대법원 2017두70793). 즉 사유 정당성과 무관하게 절차 하자만으로 단독 무효 사유가 인정되는 영역입니다.',
        takeaway: '징계 사유 자체에 다툼이 어렵더라도 인사위원회 구성 위반·재심 절차 부실만으로 해고 무효 다툼이 단독으로 가능한 영역이라, 회의록·구성 명단·통지서 자료를 정리하면 다툼 트랙이 별도로 열리는 사례가 일반적입니다.',
      },
    ],
    faq: [
      {
        question: '재심 신청했는데 30분 만에 같은 결과로 끝났어요',
        answer:
          '<strong>재심 실효성 부재 다툼 자료입니다.</strong> 대법원 2020두31361은 재심에 중대한 하자가 있으면 무효라고 보았습니다. 진행 시간·자료 사전 공개 부재·새 위원 미구성 정황이 있으면 절차 하자 다툼 트랙이 열립니다.',
      },
      {
        question: '인사위원회에 평소 보지 못한 사람들이 있었어요',
        answer:
          '<strong>위원회 구성 사규 위반 다툼 자료가 됩니다.</strong> 단체협약·취업규칙에서 정한 위원 자격·근로자위원 비율 위반은 원칙적 결의 무효 영역(대법원 2017두70793). 회의록·구성 명단 확보가 핵심입니다.',
      },
      {
        question: '회의 직전에 자료를 처음 받아봤어요',
        answer:
          '<strong>방어권 침해 정황 자료입니다.</strong> 사전 자료 제공 부재로 충분한 반박이 어려웠다면 소명 기회 형식 부재 다툼 트랙이 열리는 영역. 통지서 시점·자료 수령 시점 비교가 자료가 됩니다.',
      },
      {
        question: '회사가 회의록 공개를 거부합니다',
        answer:
          '<strong>비공개 자체가 다툼 자료입니다.</strong> 노동위 심문 단계에서 자료 제출 명령이 가능한 영역. 본인 메모·녹취·동석자 진술로 보완하면 비공개 정황 + 절차 하자 정황 두 갈래 다툼이 가능한 사례가 있습니다.',
      },
      {
        question: '사유는 사실인데 절차만 잘못된 경우도 다툴 수 있나요?',
        answer:
          '<strong>가능한 영역입니다.</strong> 대법원 2020두31361은 사유 정당성과 무관하게 절차 하자만으로 무효 가능하다고 보았습니다. 절차 하자가 단독 다툼 트랙이 되는 사례가 일반적이라 132 무료 상담 검토를 권장합니다.',
      },
    ],
    cta: { text: '부당해고 구제신청 순서, AI로 정리하기', link: '/chat?domain=dismissal' },
    internalLinks: [
      { label: '징계위원회 소명권 보장', href: '/guide/dismissal/dismissal-disciplinary-hearing-rights' },
      { label: '경고장 누적 연속성 다툼', href: '/guide/dismissal/dismissal-warning-letter-cumulative-validity' },
      { label: '단일 사건 즉시 해고', href: '/guide/dismissal/dismissal-disciplinary-warning-no-defense-chance' },
      { label: '단일 위반 즉시 해고 과중성', href: '/guide/dismissal/dismissal-single-violation-disciplinary-fire' },
      { label: '징계 과중성 비례 원칙', href: '/guide/dismissal/dismissal-disciplinary-excessive' },
    ],
  },
];
