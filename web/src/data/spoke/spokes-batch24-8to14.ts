import { SpokePage } from '../spoke-pages';

// 고유 존재 이유:
// 8. 이 페이지는 [근로계약서 없이 일하고 있거나 일했던 근로자]의 [계약서 미작성 상태에서 권리를 모르는 상황]에서 [근로자성 입증과 권리 보호 방법 안내]를 돕는 페이지다.
// 9. 이 페이지는 [수습 기간 중 해고를 통보받은 근로자]의 [수습이라 해고해도 되는지 모르는 상황]에서 [수습 해고의 법적 한계와 대응 방법 안내]를 돕는 페이지다.
// 10. 이 페이지는 [퇴사 후 월급 일부만 지급받은 근로자]의 [나머지 금액을 받기 위한 절차를 모르는 상황]에서 [미지급 임금 청구 절차와 증거 확보 안내]를 돕는 페이지다.
// 11. 이 페이지는 [월급이 밀려 당장 생계가 어려운 근로자]의 [노동청 신고가 바로 가능한지 모르는 상황]에서 [즉시 신고 가능 여부와 가장 빠른 절차 안내]를 돕는 페이지다.
// 12. 이 페이지는 [퇴직금을 받지 못해 내용증명을 보내려는 근로자]의 [내용증명 전에 뭘 먼저 해야 하는지 모르는 상황]에서 [내용증명 전 확인·준비 사항 안내]를 돕는 페이지다.
// 13. 이 페이지는 [야근수당을 제대로 받지 못한 근로자]의 [정확한 계산법과 청구 절차를 모르는 상황]에서 [연장근로수당 계산법과 청구 절차 안내]를 돕는 페이지다.
// 14. 이 페이지는 [부당해고 구제신청을 직접 하려는 근로자]의 [구제신청서 양식과 작성법을 모르는 상황]에서 [구제신청서 작성 방법과 필수 기재 사항 안내]를 돕는 페이지다.

export const spokesBatch24_8to14: SpokePage[] = [
  // ───────────────────────────────────────────
  // 8. dismissal / no-employment-contract-remedies
  // ───────────────────────────────────────────
  {
    domain: 'dismissal',
    slug: 'no-employment-contract-remedies',
    keyword: '근로계약서 미작성 근로자 권리 구제',
    questionKeyword: '근로계약서를 안 써줬는데 어떻게 하나요?',
    ctaKeyword: '근로계약서 미작성 대응 상담',
    type: '상황형',
    perspective: 'victim',
    meta: {
      title: '근로계약서 안 써줬을 때 근로자 권리 3가지 | 로앤가이드',
      description:
        '근로계약서를 받지 못한 채 일하고 있어 불안하다면 근로자 보호 방법과 신고 절차를 지금 확인하세요.',
    },
    intro:
      '<p>입사한 지 두 달이 넘었는데 아직 근로계약서를 받지 못했습니다. 사장님에게 여러 번 요청했지만 "나중에 해준다"는 말만 반복합니다. 갑자기 해고를 당하면 증거가 없어 아무것도 못 하는 건 아닌지 걱정됩니다. 근로계약서 없이 일하고 있는 지금, 어떤 권리가 있고 무엇을 준비해야 하는지 정리했습니다.</p>',
    sections: [
      {
        title: '1단계: 근로계약서 미작성은 사업주의 법 위반입니다',
        content:
          '<p><strong style="color:#1e3a5f">근로기준법 제17조는 사용자가 근로계약 체결 시 임금, 근로시간, 휴일, 연차 등 근로조건을 서면으로 명시해 근로자에게 교부하도록 의무화하고 있습니다</strong></p>\n<ul>\n<li><strong>서면 교부 의무</strong> — 사용자는 근로계약 체결 시 임금의 구성항목·계산방법·지급방법, 소정근로시간, 휴일, 연차유급휴가에 관한 사항을 서면으로 명시하고 근로자에게 교부해야 합니다</li>\n<li><strong>위반 시 벌칙</strong> — 근로기준법 제114조에 따라 서면 근로계약서를 교부하지 않은 사업주에게는 500만 원 이하의 벌금이 부과됩니다. 기간제·단시간 근로자의 경우에도 동일하게 적용됩니다</li>\n<li><strong>계약서 없어도 근로자</strong> — 근로계약서를 작성하지 않았더라도 실제로 사용자의 지휘·감독 아래 근로를 제공했다면 근로기준법상 근로자에 해당할 소지가 있습니다. 계약서 미작성이 근로자 지위를 부정하는 근거가 되지 않습니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 계약서가 없어도 근로를 제공한 사실이 있으면 근로자로서 보호받을 수 있습니다</blockquote>',
      },
      {
        title: '2단계: 근로자성 입증을 위한 증거 확보 방법',
        content:
          '<p><strong style="color:#1e3a5f">근로계약서가 없는 상태에서는 근로자임을 입증할 수 있는 자료를 미리 확보해두는 것이 가장 중요합니다</strong></p>\n<ul>\n<li><strong>급여 이체 내역</strong> — 통장 거래내역에서 사업주 또는 회사 명의로 이체된 급여 기록을 확보하세요. 월급날과 금액이 일정한 패턴이 보이면 근로관계 입증에 강력한 증거가 됩니다</li>\n<li><strong>출퇴근 기록</strong> — 회사 출입 카드 기록, 카카오톡·문자 등에서 출퇴근 시간을 확인할 수 있는 대화, CCTV 기록 등이 유용합니다. 스마트폰의 위치 기록도 보조 증거로 활용할 수 있습니다</li>\n<li><strong>업무 지시 기록</strong> — 사업주가 업무를 지시한 카카오톡, 이메일, 메모 등을 캡처해두세요. 근로자성 판단의 핵심 기준인 사용종속관계를 입증하는 데 결정적입니다</li>\n<li><strong>동료 진술</strong> — 같은 직장의 동료가 근로 사실을 확인해줄 수 있다면 진술서를 미리 받아두는 것도 좋습니다</li>\n</ul>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 AI 법률 상담으로 빠르게 확인하세요</strong></p>\n<p style="margin:0;font-size:0.95em">변호사 상담 전, AI가 근로계약서 미작성 시 대응 전략을 분석해드립니다.</p>\n<a href="/chat?domain=dismissal" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">무료 AI 상담 시작 →</a>\n</div>',
      },
      {
        title: '3단계: 노동청 신고와 권리 구제 절차',
        content:
          '<p><strong style="color:#1e3a5f">근로계약서 미교부 자체로 사업주를 고용노동부에 신고할 수 있으며, 이를 통해 근로조건 확보와 체불 임금 해결을 동시에 진행할 수 있습니다</strong></p>\n<ul>\n<li><strong>고용노동부 신고</strong> — 근로계약서 미교부를 이유로 관할 고용노동청에 진정·고소를 제기할 수 있습니다. 온라인(고용노동부 민원마당)이나 방문 모두 가능합니다</li>\n<li><strong>근로감독관 조사</strong> — 신고 접수 후 근로감독관이 사업장을 조사합니다. 이 과정에서 미지급 임금, 퇴직금, 4대 보험 미가입 등 다른 법 위반 사항도 함께 확인됩니다</li>\n<li><strong>시정 명령과 벌금</strong> — 사업주가 시정 지시를 이행하지 않으면 검찰에 송치되어 벌금이 부과됩니다. 근로자는 이 과정에서 밀린 임금과 퇴직금도 함께 청구할 수 있습니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">순서: 증거 확보 → 고용노동부 진정 → 근로감독관 조사 → 시정 명령 → 미이행 시 송치</blockquote>',
      },
    ],
    cases: [
      {
        title: '판례 — 서울중앙지법 2023가합96954 (근로자성 판단)',
        summary:
          '서울중앙지법 2023가합96954 사건(2025.05.01 선고)에서 법원은 쇼핑호스트가 업무 위촉계약을 체결하고 활동한 사안에서, 업무 자율성·고정 출퇴근시간 부재·개인일정 자유 등을 근거로 근로기준법상 근로자에 해당하지 않는다고 판시했습니다.',
        takeaway:
          '근로계약서가 없더라도 출퇴근 시간 지정, 업무 지시·감독, 급여의 정기성 등 사용종속관계의 실질이 있다면 근로자로 인정받을 수 있습니다. 반대로 자율성이 높으면 근로자성이 부정될 수 있으므로 실질적 근거를 확보해두세요.',
      },
    ],
    faq: [
      {
        question: '근로계약서 없이 일하다 해고당하면 부당해고로 다툴 수 있나요?',
        answer:
          '<strong>근로계약서가 없더라도 실질적으로 근로자에 해당하면 부당해고 구제를 신청할 수 있습니다.</strong> 급여 이체 기록, 출퇴근 기록, 업무 지시 내역 등으로 근로관계를 입증하면 됩니다. 5인 이상 사업장이라면 노동위원회에 구제신청이 가능합니다.',
      },
      {
        question: '사장님이 "프리랜서라서 근로계약서가 필요 없다"고 하면 어떻게 하나요?',
        answer:
          '<strong>계약 형식이 아니라 실질적인 근로 형태가 기준입니다.</strong> 출퇴근 시간이 정해져 있고, 업무 내용을 사업주가 지시하며, 매월 정해진 날짜에 급여를 받았다면 프리랜서 계약이라 하더라도 근로기준법상 근로자로 인정될 수 있습니다.',
      },
      {
        question: '근로계약서 미교부 신고를 하면 회사에서 보복할 수 있지 않나요?',
        answer:
          '<strong>근로기준법 제104조 제2항은 신고를 이유로 한 불이익 처분을 명시적으로 금지하고 있습니다.</strong> 신고 후 해고·감봉·전보 등 불이익을 받으면 이 자체가 추가 위법 행위가 되므로 오히려 근로자의 법적 입지가 강화됩니다.',
      },
      {
        question: '4대 보험도 안 들어줬는데 같이 해결할 수 있나요?',
        answer:
          '<strong>고용노동부 진정 시 근로계약서 미교부와 함께 4대 보험 미가입 사실도 신고하면 동시에 조사됩니다.</strong> 국민연금·건강보험·고용보험·산재보험 미가입은 각각 별도 과태료 대상이므로 사업주에 대한 압박 효과가 큽니다.',
      },
      {
        question: '이미 퇴사한 상태인데도 근로계약서 미교부를 신고할 수 있나요?',
        answer:
          '<strong>퇴사 후에도 신고할 수 있습니다.</strong> 근로계약서 미교부 위반은 공소시효가 5년이므로 퇴사 후에도 신고가 가능합니다. 다만 체불 임금 청구는 3년의 소멸시효가 적용되므로 가능한 빨리 진행하는 것이 좋습니다.',
      },
    ],
    cta: {
      text: '근로계약서 미작성 대응 AI 상담',
      link: '/chat?domain=dismissal',
    },
    internalLinks: [
      { label: '부당해고 대응 첫 단계', href: '/guide/dismissal/unfair-dismissal-first-steps' },
      { label: '체불 임금 진정서 작성법', href: '/guide/wage/unpaid-wage-complaint-docs' },
      { label: '임금체불 어디서부터 시작할까', href: '/guide/wage/unpaid-wage-where-to-start' },
      { label: '퇴직금 미지급 신고 방법', href: '/guide/retirement/retirement-pay-complaint' },
      { label: '실업급여 수급 요건 확인', href: '/guide/unemployment/unemployment-benefit-requirements' },
    ],
  },

  // ───────────────────────────────────────────
  // 9. dismissal / probation-dismissal-legality
  // ───────────────────────────────────────────
  {
    domain: 'dismissal',
    slug: 'probation-dismissal-legality',
    keyword: '수습 기간 해고 부당해고 판단 기준',
    questionKeyword: '수습이라 해고해도 되는 건가요?',
    ctaKeyword: '수습 해고 부당해고 상담',
    type: 'Q&A형',
    perspective: 'victim',
    meta: {
      title: '수습 기간 해고, 부당해고 판단 기준 3가지 | 로앤가이드',
      description:
        '수습 기간이라는 이유로 갑자기 해고 통보를 받아 억울하다면 법적 보호 여부와 대응 방법을 지금 확인하세요.',
    },
    intro:
      '<p>입사 2개월 만에 "수습 기간이라 해고가 자유롭다"는 통보를 받았습니다. 열심히 일했는데 구체적인 사유 설명 없이 내일부터 나오지 말라고 합니다. 수습이면 정말 아무 이유 없이 해고할 수 있는 건지, 해고예고수당은 받을 수 없는지 알 수가 없습니다. 수습 해고의 법적 한계와 근로자 보호 범위를 정리했습니다.</p>',
    sections: [
      {
        title: '수습 해고도 부당해고가 될 수 있습니다',
        content:
          '<p><strong style="color:#1e3a5f">근로기준법 제35조는 수습 중인 근로자를 3개월 이내에 해고하면 해고예고(30일 전 통보 또는 해고예고수당) 적용을 제외합니다. 그러나 부당해고 금지(제23조)는 수습 근로자에게도 그대로 적용됩니다</strong></p>\n<ul>\n<li><strong>해고예고 예외 ≠ 자유 해고</strong> — 수습 3개월 이내에 해고하면 30일 전 예고 의무만 면제될 뿐, 정당한 이유 없는 해고는 여전히 위법입니다. 많은 사업주가 이 부분을 오해하고 있습니다</li>\n<li><strong>부당해고 판단 기준</strong> — 수습 해고라도 ①업무 수행 능력이 현저히 부족하거나 ②근무태도가 불량하거나 ③채용 시 제출한 서류에 중대한 허위가 있는 경우 등 객관적이고 합리적인 이유가 있어야 합니다</li>\n<li><strong>수습 기간 3개월 초과</strong> — 수습 기간이 3개월을 넘어간 시점에서의 해고는 일반 근로자와 동일하게 해고예고 의무가 적용됩니다. 30일 전 통보 없이 즉시 해고하면 해고예고수당(30일분 통상임금)을 받을 수 있습니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 수습이라서 자유롭게 해고할 수 있다는 것은 법적 오해입니다. 정당한 사유 없는 해고는 수습이든 정규직이든 위법 소지가 있습니다</blockquote>',
      },
      {
        title: '수습 해고를 당했을 때 확인할 3가지',
        content:
          '<p><strong style="color:#1e3a5f">수습 해고 통보를 받았다면 아래 3가지를 먼저 확인해야 합니다</strong></p>\n<ul>\n<li><strong>해고 사유 서면 통보 여부</strong> — 근로기준법 제27조에 따라 사용자는 해고 사유와 해고 시기를 서면으로 통지해야 합니다. 구두 해고 통보만 한 경우 이 자체가 부당해고 사유가 됩니다</li>\n<li><strong>수습 기간과 사업장 규모</strong> — 수습 기간이 정확히 며칠째인지 계산하세요. 상시근로자 5인 이상 사업장이라면 노동위원회에 구제신청이 가능합니다. 5인 미만이라도 민사소송으로 다툴 수 있습니다</li>\n<li><strong>평가 기록 존재 여부</strong> — 수습 기간 중 업무 평가를 공정하게 실시했는지, 개선 기회를 부여했는지 확인하세요. 평가 없이 일방적으로 해고한 경우 부당해고로 인정될 가능성이 높습니다</li>\n</ul>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 AI 법률 상담으로 빠르게 확인하세요</strong></p>\n<p style="margin:0;font-size:0.95em">변호사 상담 전, AI가 수습 해고의 정당성 여부를 분석해드립니다.</p>\n<a href="/chat?domain=dismissal" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">무료 AI 상담 시작 →</a>\n</div>',
      },
      {
        title: '수습 해고에 대응하는 구체적 절차',
        content:
          '<p><strong style="color:#1e3a5f">수습 해고가 부당하다고 판단되면 해고일로부터 3개월 이내에 노동위원회에 구제신청을 해야 합니다</strong></p>\n<ul>\n<li><strong>해고 사유 요구</strong> — 먼저 사업주에게 해고 사유를 서면으로 요구하세요(근로기준법 제27조). 사업주가 거부하면 그 사실 자체가 부당해고 입증 자료가 됩니다</li>\n<li><strong>증거 수집</strong> — 해고 통보 문자·카카오톡, 근무 기록, 급여 이체 내역, 업무 성과 자료 등을 확보하세요. 동료의 진술도 중요한 증거가 됩니다</li>\n<li><strong>구제신청서 제출</strong> — 관할 지방노동위원회에 부당해고 구제신청서를 제출합니다. 해고일부터 3개월 이내에 제출해야 하며, 인정되면 복직 또는 해고기간 임금 상당액을 받을 수 있습니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">기한: 해고일로부터 3개월 이내에 구제신청 → 놓치면 민사소송만 가능(시간·비용 증가)</blockquote>\n<p>치료 중에 해고 통보를 받은 경우에도 구제신청 기한은 같습니다. 병가·질병휴직 중 해고의 판단 기준은 <a href="/guide/dismissal/dismissal-during-sick-leave">병가·질병휴직 중 해고</a>에서 확인할 수 있습니다.</p>',
      },
    ],
    cases: [
      {
        title: '판례 — 대법원 2023두54914 (근로자성 실질 판단)',
        summary:
          '대법원 2023두54914 사건(2026.01.29 선고)에서 법원은 근로기준법상 근로자에 해당하는지는 계약의 형식이 아니라 실질에 의해 판단해야 한다고 판시했습니다. 택시협동조합 조합원이 근로자에 해당하는지 판단한 사건으로, 계약서 명칭과 무관하게 사용종속관계의 실질을 기준으로 판단합니다.',
        takeaway:
          '수습이든 정규직이든, 계약서상 명칭이 아니라 실질적인 근로관계가 기준입니다. 수습 해고를 다투려면 실질적으로 사업주의 지휘·감독 아래 근무했다는 증거를 확보하세요.',
      },
    ],
    faq: [
      {
        question: '수습 기간 중 해고당하면 실업급여를 받을 수 있나요?',
        answer:
          '<strong>수습 기간이라도 고용보험에 가입되어 있었고 비자발적으로 퇴직(해고)했다면 실업급여 수급이 가능합니다.</strong> 다만 고용보험 피보험 기간이 180일(약 6개월) 이상이어야 합니다. 수습 2~3개월 만에 해고되면 기간이 부족할 수 있으므로 이전 직장 경력과 합산 가능한지 확인하세요.',
      },
      {
        question: '수습 해고인데 해고예고수당을 받을 수 있는 경우가 있나요?',
        answer:
          '<strong>수습 기간이 3개월을 초과한 시점에서 해고되었다면 해고예고수당(30일분 통상임금)을 받을 수 있습니다.</strong> 예를 들어 수습을 6개월로 정했는데 4개월째에 해고 통보를 했다면 30일 전 예고 없이는 해고예고수당을 지급해야 합니다.',
      },
      {
        question: '5인 미만 사업장 수습인데도 부당해고로 다툴 수 있나요?',
        answer:
          '<strong>5인 미만 사업장은 근로기준법 제23조(정당한 이유 없는 해고 금지)가 적용되지 않아 노동위원회 구제신청은 어렵습니다.</strong> 다만 해고가 사회통념상 현저히 부당한 경우 민사소송으로 해고 무효 확인을 청구할 수 있고, 근로계약 위반에 대한 손해배상도 가능합니다.',
      },
      {
        question: '수습 기간을 임의로 연장하면서 계속 해고를 위협하는데 합법인가요?',
        answer:
          '<strong>수습 기간 연장은 근로계약서에 명시된 경우에만 유효하며, 근로자 동의 없이 일방적으로 연장할 수 없습니다.</strong> 합리적 사유 없이 수습을 반복 연장하면서 저임금을 유지하는 행위는 부당한 근로조건으로 문제 될 수 있습니다.',
      },
      {
        question: '수습 해고 통보를 구두로만 받았는데 어떻게 증명하나요?',
        answer:
          '<strong>구두 해고 통보 자체가 근로기준법 제27조 위반(서면 해고 의무)이므로 부당해고에 해당할 소지가 있습니다.</strong> 해고 통보를 받은 즉시 녹음하거나, "오늘 해고 통보를 받았다"는 내용을 문자·카카오톡으로 사업주에게 보내 확인받으세요. 답변이 없더라도 발송 기록이 증거가 됩니다.',
      },
    ],
    cta: {
      text: '수습 해고 부당해고 여부 AI 상담',
      link: '/chat?domain=dismissal',
    },
    internalLinks: [
      { label: '부당해고 대응 첫 단계', href: '/guide/dismissal/unfair-dismissal-first-steps' },
      { label: '해고예고수당 계산과 청구', href: '/guide/dismissal/dismissal-notice-pay' },
      { label: '부당해고 구제신청 절차', href: '/guide/dismissal/unfair-dismissal-relief-procedure' },
      { label: '체불 임금 진정서 작성법', href: '/guide/wage/unpaid-wage-complaint-docs' },
      { label: '퇴직금 미지급 신고 방법', href: '/guide/retirement/retirement-pay-complaint' },
    ],
  },

  // ───────────────────────────────────────────
  // 10. wage / partial-salary-after-resignation
  // ───────────────────────────────────────────
  {
    domain: 'wage',
    slug: 'partial-salary-after-resignation',
    keyword: '퇴사 후 월급 일부만 지급 미지급 임금 청구',
    questionKeyword: '퇴사했는데 월급 일부만 줬으면 어떻게 하나요?',
    ctaKeyword: '퇴사 후 미지급 임금 상담',
    type: '상황형',
    perspective: 'victim',
    meta: {
      title: '퇴사 후 월급 일부만 받았을 때 청구 절차 4단계 | 로앤가이드',
      description:
        '퇴사했는데 월급 전액이 아닌 일부만 들어와 답답하다면 나머지 금액을 받는 절차를 지금 확인하세요.',
    },
    intro:
      '<p>한 달 전 퇴사했는데 마지막 월급이 절반밖에 입금되지 않았습니다. 회사에 연락하니 "인수인계가 제대로 안 됐으니 나머지는 줄 수 없다"고 합니다. 일한 만큼 받는 건 당연한 건데 사장이 임의로 깎아도 되는 건지, 어디에 어떻게 신고해야 하는지 막막합니다. 퇴사 후 월급 일부만 받았을 때 나머지를 받기 위한 절차를 정리했습니다.</p>',
    sections: [
      {
        title: '1단계: 사업주의 임의 공제는 위법 소지가 있습니다',
        content:
          '<p><strong style="color:#1e3a5f">근로기준법 제43조는 임금은 그 전액을 근로자에게 직접 지급해야 한다고 규정합니다. 사업주가 임의로 월급을 공제하는 것은 원칙적으로 위법입니다</strong></p>\n<ul>\n<li><strong>임금 전액 지급 원칙</strong> — 임금은 통화로 직접 근로자에게 전액을 지급해야 합니다. 법령 또는 단체협약에 의하지 않고는 임금의 일부를 공제할 수 없습니다</li>\n<li><strong>인수인계 미완료는 공제 사유 아님</strong> — "인수인계를 안 했다", "물건을 파손했다", "갑자기 퇴사해서 손해를 봤다" 등은 임금 공제의 법적 근거가 되지 않습니다. 사업주가 손해배상을 원한다면 별도 민사소송을 통해 청구해야 합니다</li>\n<li><strong>퇴직 시 임금 정산 기한</strong> — 근로기준법 제36조에 따라 퇴직일로부터 14일 이내에 임금 및 퇴직금 등 일체의 금품을 청산해야 합니다. 14일을 넘기면 지연이자(연 20%)가 발생합니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 어떤 사유든 사업주가 임의로 월급을 깎을 수 없습니다. 손해배상 청구와 임금 지급은 별개 문제입니다</blockquote>',
      },
      {
        title: '2단계: 미지급 임금 증거 확보와 내용증명 발송',
        content:
          '<p><strong style="color:#1e3a5f">노동청 신고 전에 증거를 확보하고, 내용증명으로 공식 요구를 하면 해결이 빨라집니다</strong></p>\n<ul>\n<li><strong>급여명세서와 통장 기록 비교</strong> — 원래 받아야 할 금액(급여명세서·근로계약서)과 실제 입금된 금액(통장 거래내역)을 비교하여 미지급 금액을 정확히 산출하세요</li>\n<li><strong>근무 기록 확보</strong> — 출퇴근 기록, 근무일지, 캘린더 등으로 실제 근무일수를 증명할 수 있는 자료를 확보하세요. 퇴사 전 자료를 미리 챙기지 못했다면 동료에게 확인을 요청하세요</li>\n<li><strong>내용증명 발송</strong> — "퇴직일로부터 14일 이내에 미지급 임금 ○○원을 지급하라"는 내용을 우체국 내용증명으로 발송하세요. 내용증명은 그 자체로 법적 효력은 없지만, 사업주에 대한 공식 요구 기록이 됩니다</li>\n</ul>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 AI 법률 상담으로 빠르게 확인하세요</strong></p>\n<p style="margin:0;font-size:0.95em">변호사 상담 전, AI가 미지급 임금 청구 전략을 분석해드립니다.</p>\n<a href="/chat?domain=wage" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">무료 AI 상담 시작 →</a>\n</div>',
      },
      {
        title: '3단계: 고용노동부 진정과 체불 임금 청구',
        content:
          '<p><strong style="color:#1e3a5f">내용증명 후에도 지급하지 않으면 고용노동부에 임금체불 진정을 접수합니다. 비용이 들지 않으며 가장 빠른 해결 경로입니다</strong></p>\n<ul>\n<li><strong>진정 접수</strong> — 관할 고용노동청에 직접 방문하거나, 고용노동부 민원마당(minwon.moel.go.kr)에서 온라인으로 접수할 수 있습니다. 근로계약서, 급여명세서, 통장 거래내역 등을 함께 제출하세요</li>\n<li><strong>근로감독관 조사</strong> — 접수 후 약 2~4주 내에 근로감독관이 사업주를 조사합니다. 사업주가 미지급 사실을 인정하면 즉시 지급하도록 시정 지시합니다</li>\n<li><strong>대지급금 제도</strong> — 사업주가 도산하거나 지급 능력이 없는 경우, 고용노동부의 체불 임금 대지급금 제도를 통해 최대 1,000만 원까지 국가가 먼저 지급하고 사업주에게 구상합니다</li>\n<li><strong>지연이자</strong> — 퇴직 후 14일이 지나도 미지급된 임금에 대해 근로기준법 제37조에 따라 연 20%의 지연이자를 청구할 수 있습니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">순서: 금액 산출 → 내용증명 발송 → 고용노동부 진정 → 시정 지시 → 미이행 시 검찰 송치</blockquote>',
      },
    ],
    cases: [
      {
        title: '판례 — 대법원 2025다214605 (급여 청구와 보수 결정)',
        summary:
          '대법원 2025다214605 사건(2025.12.11 선고)에서 법원은 대표이사의 미지급 급여 청구에서 상법 제388조를 적용하여, 이사의 보수는 정관 또는 주주총회 결의로 정해야 하며 이사가 개인적 이익을 도모하는 것을 방지하기 위한 규정이라고 판시했습니다.',
        takeaway:
          '일반 근로자의 임금은 근로계약에 따라 전액 지급되어야 합니다. 사업주가 임의로 급여를 삭감하거나 일부만 지급하는 것은 위법이며, 증거를 확보하여 신속하게 진정을 접수하세요.',
      },
    ],
    faq: [
      {
        question: '회사가 "손해를 끼쳐서 월급에서 공제했다"고 하면 합법인가요?',
        answer:
          '<strong>근로자의 동의 없이 손해배상을 임금에서 공제하는 것은 근로기준법 제43조 위반입니다.</strong> 사업주가 손해배상을 원한다면 별도의 민사소송을 제기해야 하며, 임금에서 일방적으로 차감할 수 없습니다.',
      },
      {
        question: '마지막 달 월급이 일할 계산되어 적게 나왔는데 정상인가요?',
        answer:
          '<strong>월 중간에 퇴사했다면 근무일수에 비례한 일할 계산은 적법합니다.</strong> 다만 계산이 정확한지 확인하세요. 월 급여를 해당 월 총일수로 나눈 뒤 근무일수를 곱한 금액이 맞는지, 기본급 외에 수당도 포함했는지 대조해보세요.',
      },
      {
        question: '퇴사 후 14일이 지났는데 아직도 임금을 안 줍니다. 지연이자는 얼마인가요?',
        answer:
          '<strong>퇴직일로부터 14일이 지난 미지급 임금에 대해 연 20%의 지연이자가 붙습니다.</strong> 예를 들어 미지급 임금이 200만 원이고 30일이 지연되었다면 약 3만 2,877원(200만 원 x 20% x 30/365)의 지연이자가 추가됩니다.',
      },
      {
        question: '소규모 회사라 사장님이 돈이 없다고 하는데 어떻게 받나요?',
        answer:
          '<strong>사업주에게 지급 능력이 없는 경우 체불 임금 대지급금 제도를 이용할 수 있습니다.</strong> 고용노동부 체불 확인서를 발급받아 근로복지공단에 대지급금을 신청하면 최대 1,000만 원까지 국가가 먼저 지급합니다.',
      },
      {
        question: '퇴직금과 미지급 월급을 동시에 청구할 수 있나요?',
        answer:
          '<strong>하나의 진정서에 미지급 임금과 퇴직금을 함께 청구할 수 있습니다.</strong> 고용노동부 진정 시 "체불 임금 ○○원 + 퇴직금 ○○원"으로 금액을 명시하면 근로감독관이 함께 조사합니다.',
      },
    ],
    cta: {
      text: '퇴사 후 미지급 임금 AI 상담',
      link: '/chat?domain=wage',
    },
    internalLinks: [
      { label: '퇴직 후 밀린 임금 청구 방법', href: '/guide/wage/unpaid-salary-after-resignation' },
      { label: '임금체불 진정서 작성법', href: '/guide/wage/unpaid-wage-petition-writing' },
      { label: '임금체불 신고 절차와 타임라인', href: '/guide/wage/unpaid-wage-report-procedure-timeline' },
      { label: '퇴직금 미지급 신고 방법', href: '/guide/retirement/retirement-pay-complaint' },
      { label: '임금체불 증거 체크리스트', href: '/guide/wage/unpaid-wage-evidence-checklist' },
    ],
  },

  // ───────────────────────────────────────────
  // 11. wage / delayed-salary-labor-office-report
  // ───────────────────────────────────────────
  {
    domain: 'wage',
    slug: 'delayed-salary-labor-office-report',
    keyword: '월급 밀림 노동청 신고 절차 방법',
    questionKeyword: '월급 밀렸을 때 노동청 바로 신고해도 되나요?',
    ctaKeyword: '월급 체불 노동청 신고 상담',
    type: 'Q&A형',
    perspective: 'victim',
    meta: {
      title: '월급 밀렸을 때 노동청 즉시 신고 가능한 경우 3가지 | 로앤가이드',
      description:
        '월급이 밀려 당장 생활이 어려운데 바로 노동청 신고가 되는지 궁금하다면 신고 요건과 절차를 지금 확인하세요.',
    },
    intro:
      '<p>이번 달 월급날이 일주일이나 지났는데 아직 급여가 들어오지 않았습니다. 사장님은 "거래처에서 돈이 안 들어와서 며칠만 기다려달라"고 합니다. 월세와 카드값은 밀리고 있는데 기다리기만 해야 하는 건지, 바로 노동청에 신고할 수 있는 건지 알 수가 없습니다. 월급이 밀렸을 때 즉시 신고가 가능한지, 어떤 절차가 가장 빠른지 정리했습니다.</p>',
    sections: [
      {
        title: '월급 지급일이 지나면 바로 신고할 수 있습니다',
        content:
          '<p><strong style="color:#1e3a5f">근로기준법 제43조는 임금을 매월 1회 이상 일정한 기일을 정하여 지급하도록 규정합니다. 약정된 급여일에 임금을 지급하지 않으면 즉시 체불이 성립할 수 있습니다</strong></p>\n<ul>\n<li><strong>급여일 경과 = 체불 성립</strong> — 근로계약서나 취업규칙에 정해진 급여 지급일이 지나면 그 자체로 임금 체불에 해당할 소지가 있습니다. "며칠만 기다려달라"는 요청에 응할 법적 의무가 없습니다</li>\n<li><strong>재직 중에도 신고 가능</strong> — 많은 근로자가 퇴사 후에만 신고할 수 있다고 오해하지만, 재직 중에도 임금체불 진정을 접수할 수 있습니다. 근로기준법 제104조에 따라 신고를 이유로 한 불이익 처분은 금지됩니다</li>\n<li><strong>체불 금액 기준 없음</strong> — 금액이 적더라도 신고할 수 있습니다. 월급 전액이든 일부든 지급일에 지급하지 않으면 모두 체불입니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 급여 지급일이 단 하루라도 지나면 임금체불이 성립하며, 재직 중에도 노동청에 즉시 신고 가능합니다</blockquote>',
      },
      {
        title: '노동청 신고 전 빠르게 준비할 3가지',
        content:
          '<p><strong style="color:#1e3a5f">신고 접수를 빠르게 처리하려면 아래 3가지를 미리 준비해두세요</strong></p>\n<ul>\n<li><strong>근로계약서 또는 급여 조건 증빙</strong> — 근로계약서에 기재된 급여액과 지급일이 가장 중요한 증거입니다. 계약서가 없으면 채용 공고, 급여명세서, 입금 내역 등으로 대체할 수 있습니다</li>\n<li><strong>통장 거래내역</strong> — 그동안의 급여 입금 기록과 이번 달 미입금 사실을 함께 보여주는 통장 내역을 출력하세요. 급여일에 입금이 없는 사실이 한눈에 보입니다</li>\n<li><strong>사업주와의 대화 기록</strong> — "이번 달 월급 언제 주냐"는 질문에 대한 사업주의 답변(카카오톡, 문자 등)을 캡처해두세요. "돈이 없어서 늦는다"는 답변이 있으면 체불 사실 인정의 증거가 됩니다</li>\n</ul>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 AI 법률 상담으로 빠르게 확인하세요</strong></p>\n<p style="margin:0;font-size:0.95em">변호사 상담 전, AI가 체불 임금 신고 전략을 분석해드립니다.</p>\n<a href="/chat?domain=wage" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">무료 AI 상담 시작 →</a>\n</div>',
      },
      {
        title: '노동청 신고 접수부터 해결까지 타임라인',
        content:
          '<p><strong style="color:#1e3a5f">고용노동부 진정 접수 후 통상 4~8주 내에 결과가 나옵니다. 긴급한 경우 더 빠른 경로도 있습니다</strong></p>\n<ul>\n<li><strong>진정 접수(당일)</strong> — 관할 고용노동청에 방문하거나 온라인(민원마당)으로 접수합니다. 접수 비용은 무료이며, 본인 신분증과 증빙 서류만 있으면 됩니다</li>\n<li><strong>사업주 출석 요구(1~3주)</strong> — 근로감독관이 사업주에게 출석을 요구합니다. 이 단계에서 사업주가 체불 사실을 인정하고 임금을 지급하는 경우가 많습니다</li>\n<li><strong>시정 지시(3~6주)</strong> — 사업주가 체불을 인정하면 일정 기한 내 지급하도록 시정 지시합니다. 미이행 시 검찰에 송치되어 근로기준법 제107조 제1항에 따라 5년 이하 징역 또는 5,000만 원 이하 벌금에 처해질 수 있습니다(2026. 10. 8. 시행 개정법; 그 전 행위는 구 제109조에 따라 3년 이하 징역 또는 3,000만원 이하 벌금)</li>\n<li><strong>긴급 생계 지원</strong> — 체불로 생계가 어려운 경우 고용노동부 긴급 생활안정자금(최대 150만 원, 무이자 대출)을 신청할 수 있습니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">타임라인: 접수(당일) → 사업주 출석(1~3주) → 시정 지시(3~6주) → 미이행 시 형사 송치</blockquote>',
      },
    ],
    cases: [
      {
        title: '판례 — 대법원 2024다294705 (퇴직금 청구권 소멸시효)',
        summary:
          '대법원 2024다294705 사건(2025.05.29 선고)에서 법원은 퇴직금 청구권의 소멸시효 및 그 기산점에 관해 판단하면서, 채권자의 소멸시효 완성 주장이 신의칙에 반하는 권리남용에 해당하는지 여부를 심리했습니다.',
        takeaway:
          '임금·퇴직금 청구권은 3년의 소멸시효가 있으므로 월급이 밀리면 즉시 대응하는 것이 중요합니다. 시간이 지날수록 받기 어려워지므로 지체 없이 노동청에 신고하세요.',
      },
    ],
    faq: [
      {
        question: '아직 재직 중인데 노동청에 신고하면 회사에서 해고하지 않나요?',
        answer:
          '<strong>근로기준법 제104조 제2항은 신고를 이유로 근로자에게 불이익을 주는 것을 명시적으로 금지합니다.</strong> 만약 신고 후 해고나 불이익을 당하면 이 자체가 추가 위법 행위(부당해고)가 되어 오히려 근로자의 법적 입지가 강화됩니다.',
      },
      {
        question: '월급이 며칠만 늦은 건데도 신고할 수 있나요?',
        answer:
          '<strong>급여 지급일이 단 하루라도 지나면 법적으로 임금체불에 해당할 소지가 있습니다.</strong> 다만 실무적으로는 1~2일 지연은 바로 해결되는 경우가 많으므로, 먼저 사업주에게 서면(문자·카카오톡)으로 지급을 요청하고 응하지 않으면 신고하는 것이 효과적입니다.',
      },
      {
        question: '노동청 신고와 민사소송 중 어느 것이 더 빠른가요?',
        answer:
          '<strong>노동청 진정이 훨씬 빠르고 비용도 들지 않습니다.</strong> 민사소송은 최소 6개월~1년 이상 걸리고 소송 비용도 발생하지만, 노동청 진정은 무료이며 통상 4~8주 내에 결과가 나옵니다. 먼저 노동청 진정을 진행하세요.',
      },
      {
        question: '월급이 2개월 이상 밀려 생활이 어려운데 긴급 지원이 있나요?',
        answer:
          '<strong>고용노동부의 긴급 생활안정자금(최대 150만 원, 무이자)과 체불 임금 대지급금 제도(최대 1,000만 원)를 활용할 수 있습니다.</strong> 대지급금은 사업주의 도산 또는 지급 능력 부재가 확인된 경우 신청 가능하며, 긴급 생활안정자금은 체불 사실만 확인되면 신청할 수 있습니다.',
      },
      {
        question: '사장님이 "다음 달에 밀린 것까지 한꺼번에 준다"고 하는데 기다려야 하나요?',
        answer:
          '<strong>기다릴 법적 의무는 없습니다.</strong> 사업주의 약속을 믿고 기다렸다가 또 안 주는 경우가 빈번합니다. "다음 달까지 밀린 임금 전액을 지급한다"는 내용을 문자나 카카오톡으로 받아두고, 약속 기한이 지나면 즉시 신고하세요.',
      },
    ],
    cta: {
      text: '월급 체불 노동청 신고 AI 상담',
      link: '/chat?domain=wage',
    },
    internalLinks: [
      { label: '체불 임금 진정서 작성법', href: '/guide/wage/unpaid-wage-complaint-docs' },
      { label: '임금체불 진정서 양식과 작성 팁', href: '/guide/wage/unpaid-wage-petition-writing' },
      { label: '임금체불 신고 절차와 타임라인', href: '/guide/wage/unpaid-wage-report-procedure-timeline' },
      { label: '임금체불 어디서부터 시작할까', href: '/guide/wage/unpaid-wage-where-to-start' },
      { label: '임금체불 증거 체크리스트', href: '/guide/wage/unpaid-wage-evidence-checklist' },
    ],
    sources: [
      { label: '근로기준법 제107조 벌칙 — 임금·퇴직금 등 체불 5년/5천만원 (국가법령정보센터, 2026-10-08 시행)', url: 'https://www.law.go.kr/법령/근로기준법/제107조' },
      { label: '구 근로기준법 제109조 (법률 제21857호, 2026-10-08 개정 전) — 3년/3천만원', url: 'https://www.law.go.kr/법령/근로기준법/(21857,20260804)/제109조' },
    ],
  },

  // ───────────────────────────────────────────
  // 12. retirement / before-demand-letter-retirement-pay
  // ───────────────────────────────────────────
  {
    domain: 'retirement',
    slug: 'before-demand-letter-retirement-pay',
    keyword: '퇴직금 미지급 내용증명 전 준비 사항',
    questionKeyword: '퇴직금 안 줄 때 내용증명보다 먼저 해야 할 것은?',
    ctaKeyword: '퇴직금 청구 전 준비 상담',
    type: '절차형',
    perspective: 'victim',
    meta: {
      title: '퇴직금 내용증명 보내기 전 필수 확인 5가지 | 로앤가이드',
      description:
        '퇴직금을 못 받아 내용증명을 보내려는데 뭘 먼저 해야 할지 모르겠다면 사전 준비 사항을 지금 확인하세요.',
    },
    intro:
      '<p>퇴사한 지 한 달이 넘었는데 퇴직금이 입금되지 않았습니다. 인터넷에서 "내용증명을 보내라"는 글을 봤지만, 내용증명만 보내면 해결되는 건지, 먼저 확인해야 할 게 있는 건지 잘 모릅니다. 잘못된 금액을 적거나 절차를 놓치면 오히려 불리해질 수 있다고 합니다. 내용증명을 보내기 전에 먼저 확인하고 준비해야 할 사항을 정리했습니다.</p>',
    sections: [
      {
        title: '1단계: 퇴직금 수급 요건과 금액 먼저 확인하기',
        content:
          '<p><strong style="color:#1e3a5f">내용증명에 정확한 금액을 적기 위해서는 퇴직금 수급 요건 충족 여부와 정확한 퇴직금 금액을 먼저 계산해야 합니다</strong></p>\n<ul>\n<li><strong>수급 요건 확인</strong> — 퇴직급여보장법에 따라 계속근로기간 1년 이상, 4주간 평균 1주 소정근로시간이 15시간 이상인 근로자에게 퇴직금이 지급됩니다. 수습 기간도 계속근로기간에 포함됩니다</li>\n<li><strong>퇴직금 계산</strong> — 퇴직금 = 1일 평균임금 x 30일 x (재직일수/365). 평균임금은 퇴직 전 3개월간 받은 임금 총액을 그 기간의 총일수로 나눈 금액입니다. 기본급뿐 아니라 고정수당, 상여금(1/12)도 포함됩니다</li>\n<li><strong>퇴직일 확인</strong> — 퇴직일은 마지막 근무일이 아니라 근로관계가 종료된 날입니다. 사직서 수리일, 해고 통보일 등 정확한 퇴직일을 확인해야 퇴직금과 지연이자 계산이 정확해집니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 내용증명에 잘못된 금액을 적으면 신뢰도가 떨어집니다. 가능한 한 정확한 금액을 계산한 후 보내세요</blockquote>',
      },
      {
        title: '2단계: 증거 서류 확보와 지급 기한 확인',
        content:
          '<p><strong style="color:#1e3a5f">내용증명 발송 전에 퇴직금 청구를 뒷받침할 증거 서류를 확보하고, 법정 지급 기한을 확인해야 합니다</strong></p>\n<ul>\n<li><strong>필수 서류 리스트</strong> — ①근로계약서 사본 ②급여명세서(최소 3개월분) ③통장 급여 이체 내역 ④4대 보험 가입 확인서(국민연금 가입내역 조회) ⑤퇴직증명서 또는 사직서 사본</li>\n<li><strong>법정 지급 기한</strong> — 근로기준법 제36조에 따라 퇴직일로부터 14일 이내에 퇴직금을 포함한 일체의 금품을 청산해야 합니다. 당사자 간 합의가 있으면 기한을 연장할 수 있지만, 근로자가 동의하지 않았다면 14일이 법정 기한입니다</li>\n<li><strong>지연이자 계산</strong> — 퇴직일로부터 14일이 지난 미지급 퇴직금에 대해 연 20%의 지연이자가 붙습니다. 내용증명에 지연이자까지 포함하여 청구하면 사업주에 대한 압박 효과가 큽니다</li>\n</ul>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 AI 법률 상담으로 빠르게 확인하세요</strong></p>\n<p style="margin:0;font-size:0.95em">변호사 상담 전, AI가 퇴직금 계산과 청구 전략을 분석해드립니다.</p>\n<a href="/chat?domain=retirement" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">무료 AI 상담 시작 →</a>\n</div>',
      },
      {
        title: '3단계: 내용증명 발송과 이후 절차',
        content:
          '<p><strong style="color:#1e3a5f">증거와 금액이 확보되었으면 내용증명을 발송하고, 미지급 시 다음 단계로 넘어갑니다</strong></p>\n<ul>\n<li><strong>내용증명 작성 포인트</strong> — ①근로기간과 퇴직일 ②미지급 퇴직금 금액(계산 근거 포함) ③지연이자 금액 ④지급 요구 기한(보통 수령 후 7일) ⑤미지급 시 고용노동부 진정 및 형사고소 예고를 명시하세요</li>\n<li><strong>우체국 방문 발송</strong> — 내용증명은 동일한 내용의 문서 3통을 작성하여 우체국에서 발송합니다. 1통은 수신인, 1통은 발신인, 1통은 우체국 보관입니다. 비용은 약 5,000~7,000원입니다</li>\n<li><strong>내용증명 후 미지급 시</strong> — 기한 내 지급하지 않으면 고용노동부 진정(무료)을 접수합니다. 동시에 민사소송(소액사건: 3,000만 원 이하)도 가능하며, 소멸시효(3년)를 꼭 확인하세요</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">순서: 금액 계산 → 증거 확보 → 내용증명 발송 → 기한 도과 시 노동청 진정 → 민사소송</blockquote>',
      },
    ],
    cases: [
      {
        title: '판례 — 부산고등법원(창원) 2024나11385 (퇴직금 청구)',
        summary:
          '부산고등법원(창원) 2024나11385 사건(2025.06.26 선고)에서 법원은 퇴직금 등 청구의 소에서 임시총회소집 관련 비용이 피고의 업무수행에 필요한 비용인지를 판단했습니다.',
        takeaway:
          '퇴직금 청구 시 정확한 금액 산출과 증거 확보가 핵심입니다. 내용증명 전에 계산 근거를 명확히 하면 이후 노동청 진정이나 소송에서도 유리해집니다.',
      },
    ],
    faq: [
      {
        question: '내용증명을 보내면 법적 효력이 있나요?',
        answer:
          '<strong>내용증명 자체에 법적 강제력은 없지만, "이 날짜에 이 내용을 상대방에게 통지했다"는 공식 기록이 됩니다.</strong> 이후 노동청 진정이나 소송에서 사업주가 "청구를 받은 적 없다"고 주장하는 것을 방지하고, 지연이자 기산점의 증거로 활용됩니다.',
      },
      {
        question: '퇴직금 계산할 때 상여금과 성과급도 포함되나요?',
        answer:
          '<strong>정기적·일률적으로 지급되는 상여금은 평균임금에 포함됩니다.</strong> 예를 들어 매년 설·추석에 정기적으로 지급하는 상여금은 연간 총액의 1/12이 월 평균임금에 포함됩니다. 반면 재량적·일회적 성과급은 원칙적으로 제외됩니다.',
      },
      {
        question: '퇴직금 소멸시효가 3년인데 이미 2년이 지났습니다. 아직 가능한가요?',
        answer:
          '<strong>퇴직일로부터 3년이 지나지 않았다면 청구가 가능합니다.</strong> 다만 시간이 촉박하므로 내용증명 발송보다 고용노동부 진정을 먼저 접수하는 것이 안전합니다. 진정 접수만으로는 소멸시효가 중단되지 않으므로, 필요하면 소액사건 소송도 함께 진행하세요.',
      },
      {
        question: '사업주가 "중간정산 했으니 퇴직금 없다"고 하면 어떻게 확인하나요?',
        answer:
          '<strong>중간정산은 근로자의 서면 요청이 있어야 유효합니다.</strong> 사업주가 중간정산을 주장하면 ①근로자의 서면 요청서 ②실제 정산 금액 이체 기록 ③정산 시점의 평균임금 계산 근거를 요구하세요. 서류가 없으면 중간정산이 무효일 수 있습니다.',
      },
      {
        question: '퇴직금과 밀린 월급을 내용증명 하나에 같이 적어도 되나요?',
        answer:
          '<strong>하나의 내용증명에 미지급 퇴직금과 체불 임금을 함께 청구할 수 있습니다.</strong> 각각의 금액과 산출 근거를 항목별로 구분하여 기재하면 됩니다. 이후 노동청 진정도 한 건으로 접수 가능합니다.',
      },
    ],
    cta: {
      text: '퇴직금 미지급 대응 AI 상담',
      link: '/chat?domain=retirement',
    },
    internalLinks: [
      { label: '퇴직금 미지급 신고 방법', href: '/guide/retirement/retirement-pay-complaint' },
      { label: '퇴직금 계산 방법', href: '/guide/retirement/retirement-pay-calculation' },
      { label: '퇴직금 미지급 신고 절차', href: '/guide/retirement/unpaid-retirement-report-procedure' },
      { label: '퇴직금 계산 공식 가이드', href: '/guide/retirement/retirement-pay-formula-guide' },
      { label: '임금체불 진정서 양식과 작성 팁', href: '/guide/wage/unpaid-wage-petition-writing' },
    ],
  },

  // ───────────────────────────────────────────
  // 13. wage / overtime-pay-calculation-claim
  // ───────────────────────────────────────────
  {
    domain: 'wage',
    slug: 'overtime-pay-calculation-claim',
    keyword: '야근수당 연장근로수당 계산법 청구',
    questionKeyword: '야근수당 계산은 어떻게 하고 어디에 청구하나요?',
    ctaKeyword: '야근수당 미지급 청구 상담',
    type: '수치기한형',
    perspective: 'victim',
    meta: {
      title: '야근수당 계산법과 청구 절차 4단계 | 로앤가이드',
      description:
        '야근을 했는데 수당을 제대로 못 받고 있어 억울하다면 정확한 계산법과 청구 절차를 지금 확인하세요.',
    },
    intro:
      '<p>매일 2~3시간씩 야근을 하고 있지만 급여명세서에 연장근로수당이 0원입니다. 회사에서는 "포괄임금제라서 기본급에 다 포함되어 있다"고 합니다. 정말 포괄임금제면 야근수당을 따로 받을 수 없는 건지, 내가 받아야 할 금액은 정확히 얼마인지 계산할 방법이 없습니다. 야근수당의 정확한 계산법과 청구 절차를 단계별로 정리했습니다.</p>',
    sections: [
      {
        title: '1단계: 연장·야간·휴일 근로수당 계산법',
        content:
          '<p><strong style="color:#1e3a5f">근로기준법 제56조에 따라 연장근로(통상임금의 50% 가산), 야간근로(22시~06시, 50% 가산), 휴일근로(8시간 이내 50%, 8시간 초과 100% 가산)에 해당하는 수당을 받아야 합니다</strong></p>\n<ul>\n<li><strong>통상임금 계산</strong> — 시급제 근로자는 시급이 곧 통상임금입니다. 월급제 근로자는 월 기본급(고정수당 포함)을 월 소정근로시간(통상 209시간)으로 나눈 금액이 시간당 통상임금입니다</li>\n<li><strong>연장근로수당</strong> — 1일 8시간, 1주 40시간을 초과하는 근로에 대해 통상임금의 150%(기본 100% + 가산 50%)를 지급해야 합니다. 예: 시급 1만 원인 근로자가 2시간 연장근로 시 → 1만 원 x 1.5 x 2시간 = 3만 원</li>\n<li><strong>야간근로수당</strong> — 22시부터 다음 날 06시 사이의 근로에 대해 추가로 50%를 가산합니다. 야간에 연장근로까지 겹치면 통상임금의 200%(기본 100% + 연장 50% + 야간 50%)를 받습니다</li>\n<li><strong>휴일근로수당</strong> — 휴일에 8시간 이내 근로 시 50% 가산, 8시간 초과분은 100% 가산입니다. 휴일 야간까지 겹치면 추가 50%가 더해집니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">공식: 야근수당 = 시간당 통상임금 x 가산율(1.5~2.0) x 연장근로시간</blockquote>',
      },
      {
        title: '2단계: 포괄임금제와 미지급 수당 확인',
        content:
          '<p><strong style="color:#1e3a5f">포괄임금제라는 이유로 야근수당을 지급하지 않는 회사가 많지만, 실제 연장근로시간이 포괄임금에 포함된 시간을 초과하면 추가 수당을 받아야 합니다</strong></p>\n<ul>\n<li><strong>포괄임금제의 유효 요건</strong> — 근로계약서에 포괄임금에 포함된 연장근로시간과 수당 금액이 명시되어 있어야 합니다. "기본급에 제수당 포함"이라고만 적혀 있으면 포괄임금 약정이 무효일 수 있습니다</li>\n<li><strong>초과분 추가 청구</strong> — 포괄임금제가 유효하더라도 약정된 연장근로시간(예: 월 20시간)을 초과한 근로에 대해서는 별도의 가산수당을 지급해야 합니다. 매일 2시간씩 야근하면 월 약 44시간으로 초과분이 발생합니다</li>\n<li><strong>근로시간 기록</strong> — 출퇴근 기록, 업무 메신저 로그, PC 사용 기록 등으로 실제 연장근로시간을 산출하세요. 2021년부터 상시 5인 이상 사업장은 근로시간 기록 의무가 있으므로 회사에 기록 제공을 요구할 수 있습니다</li>\n</ul>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 AI 법률 상담으로 빠르게 확인하세요</strong></p>\n<p style="margin:0;font-size:0.95em">변호사 상담 전, AI가 야근수당 미지급 금액과 청구 전략을 분석해드립니다.</p>\n<a href="/chat?domain=wage" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">무료 AI 상담 시작 →</a>\n</div>',
      },
      {
        title: '3단계: 미지급 야근수당 청구 절차',
        content:
          '<p><strong style="color:#1e3a5f">야근수당 미지급도 임금체불에 해당하며, 고용노동부 진정을 통해 무료로 청구할 수 있습니다</strong></p>\n<ul>\n<li><strong>미지급 금액 산출</strong> — 실제 연장근로시간을 기록한 자료를 바탕으로 월별 미지급 야근수당을 계산하세요. 소멸시효(3년) 내의 미지급 수당을 전부 합산하여 청구할 수 있습니다</li>\n<li><strong>사업주에게 서면 요구</strong> — 미지급 야근수당 금액과 산출 근거를 정리하여 내용증명 또는 문서로 사업주에게 지급을 요구합니다. 이 단계에서 합의로 해결되는 경우도 많습니다</li>\n<li><strong>고용노동부 진정</strong> — 사업주가 지급을 거부하면 관할 고용노동청에 임금체불 진정을 접수합니다. 근로시간 기록, 급여명세서, 근로계약서를 함께 제출하세요</li>\n<li><strong>민사소송(소액사건)</strong> — 미지급 금액이 3,000만 원 이하인 경우 소액사건 심판으로 진행하면 판사 1명이 1~2회 심리로 빠르게 판결합니다. 지연이자(연 20%)도 함께 청구하세요</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">기한: 미지급 야근수당의 소멸시효는 3년 → 3년 치를 한꺼번에 청구 가능</blockquote>',
      },
    ],
    cases: [
      {
        title: '판례 — 대법원 2022다257238 (최저임금 산정 시 소정근로시간)',
        summary:
          '대법원 2022다257238 사건(2025.07.18 선고)에서 법원은 격일제 근무에서 최저임금 산정 시 소정근로시간이 1일 8시간, 1주 40시간인지를 판단했습니다. 소액사건에서도 법령 해석이 중요한 쟁점이라면 상고가 허용된다고 판시했습니다.',
        takeaway:
          '야근수당 계산에서 소정근로시간의 산정은 핵심 쟁점입니다. 격일제·교대제 등 특수 근무 형태에서도 법정 기준에 따라 연장근로수당이 계산되므로, 자신의 근무 패턴에 맞는 정확한 소정근로시간을 확인하세요.',
      },
    ],
    faq: [
      {
        question: '포괄임금제인데 정말 야근수당을 따로 받을 수 있나요?',
        answer:
          '<strong>포괄임금제가 유효하더라도 약정된 연장근로시간을 초과한 부분에 대해서는 추가 수당을 받을 수 있습니다.</strong> 또한 근로계약서에 포괄임금 산정 근거(포함된 연장근로시간·금액)가 명시되어 있지 않으면 포괄임금 약정 자체가 무효일 수 있어 전액 청구가 가능합니다.',
      },
      {
        question: '야근 기록을 따로 안 해왔는데 지금부터라도 증거를 만들 수 있나요?',
        answer:
          '<strong>지금부터라도 매일 퇴근 시간을 기록하세요.</strong> 퇴근 시 사무실 사진(시계 포함), PC 종료 시간 캡처, 사무실 CCTV 기록 요청, 업무 메신저의 마지막 메시지 시간 등이 증거가 됩니다. 과거 기록은 이메일 발송 시간, 업무 시스템 로그 등으로 보충할 수 있습니다.',
      },
      {
        question: '연장근로 한도가 있나요? 회사가 무한정 야근을 시킬 수 있나요?',
        answer:
          '<strong>근로기준법 제53조에 따라 연장근로는 당사자 합의 시 1주 12시간까지만 허용됩니다.</strong> 이를 초과하는 연장근로를 시키면 사업주가 2년 이하 징역 또는 2,000만 원 이하 벌금에 처해질 수 있으며, 초과 근로에 대한 수당도 당연히 지급해야 합니다.',
      },
      {
        question: '5인 미만 사업장에서도 야근수당을 받을 수 있나요?',
        answer:
          '<strong>5인 미만 사업장에는 근로기준법상 연장근로수당 규정(제56조)이 적용되지 않습니다.</strong> 다만 근로계약서에 연장근로수당 지급을 약정한 경우에는 계약에 따라 청구할 수 있습니다. 또한 최저임금법은 사업장 규모와 관계없이 적용되므로 최저임금 미달 여부는 확인하세요.',
      },
      {
        question: '야근수당 3년 치를 한꺼번에 청구하면 금액이 얼마나 되나요?',
        answer:
          '<strong>시급 1만 원 기준으로 매일 2시간씩 주 5일 연장근로를 3년간 했다면 약 2,340만 원(1만 원 x 0.5 x 10시간 x 52주 x 3년)의 미지급 가산수당이 발생합니다.</strong> 여기에 야간·휴일근로가 추가되면 금액은 더 커집니다. 정확한 금액은 실제 근로시간 기록을 기준으로 계산하세요.',
      },
    ],
    cta: {
      text: '야근수당 미지급 청구 AI 상담',
      link: '/chat?domain=wage',
    },
    internalLinks: [
      { label: '임금체불 진정서 양식과 작성 팁', href: '/guide/wage/unpaid-wage-petition-writing' },
      { label: '임금체불 증거 체크리스트', href: '/guide/wage/unpaid-wage-evidence-checklist' },
      { label: '임금체불 신고 절차와 타임라인', href: '/guide/wage/unpaid-wage-report-procedure-timeline' },
      { label: '체불 임금 진정서 작성법', href: '/guide/wage/unpaid-wage-complaint-docs' },
      { label: '임금체불 어디서부터 시작할까', href: '/guide/wage/unpaid-wage-where-to-start' },
      { label: '임금체불 진정 후 사업주 부당제소 응소 변호사비용', href: '/guide/wage/wage-employer-groundless-lawsuit-against-worker-defense-cost-track' },
    ],
  },

  // ───────────────────────────────────────────
  // 14. dismissal / unfair-dismissal-relief-application-form
  // ───────────────────────────────────────────
  {
    domain: 'dismissal',
    slug: 'unfair-dismissal-relief-application-form',
    keyword: '부당해고 구제신청서 작성 방법 양식',
    questionKeyword: '부당해고 구제신청서는 어떻게 작성하나요?',
    ctaKeyword: '부당해고 구제신청서 작성 상담',
    type: '템플릿형',
    perspective: 'victim',
    meta: {
      title: '부당해고 구제신청 — 3개월 시한 안 신청서 작성법 | 로앤가이드',
      description:
        '해고일로부터 3개월 안에 노동위에 부당해고 구제신청이 가능해요. 신청서 양식·필수 자료·심문회의 흐름까지 확인해보세요.',
    },
    intro:
      '<p>부당해고 구제신청은 해고일로부터 3개월 안에 사업장 관할 지방노동위원회에 접수해야 하는 영역이에요(근로기준법 제28조). 신청은 무료이고 변호사 없이 가능하지만, 신청서·해고 통보서·근로계약서·진술서가 함께 첨부되면 심문회의 단계에서 입증이 단단해지는 사례가 일반적입니다.</p>',
    sections: [
      {
        title: '1단계: 구제신청서 필수 기재 사항 5가지',
        content:
          '<p><strong style="color:#1e3a5f">부당해고 구제신청서에는 아래 5가지 사항을 빠짐없이 기재해야 합니다. 누락되면 보정 명령을 받거나 심리가 지연됩니다</strong></p>\n<ul>\n<li><strong>신청인 정보</strong> — 이름, 주민등록번호, 주소, 연락처를 기재합니다. 대리인이 있으면 대리인 정보도 함께 적습니다</li>\n<li><strong>피신청인(사업주) 정보</strong> — 사업장 명칭, 대표자 이름, 사업장 주소, 상시근로자 수를 기재합니다. 상시근로자 수는 5인 이상이어야 구제신청이 가능하므로 정확히 파악하세요</li>\n<li><strong>해고 일시와 통보 방법</strong> — 해고를 통보받은 정확한 날짜와 통보 방법(구두, 문자, 서면 등)을 기재합니다. 해고일로부터 3개월 이내에 신청해야 하므로 날짜가 매우 중요합니다</li>\n<li><strong>해고 사유</strong> — 사업주가 밝힌 해고 사유를 그대로 기재합니다. 해고 사유를 서면으로 통보받았다면 그 내용을, 구두로만 들었다면 들은 내용을 최대한 구체적으로 적습니다</li>\n<li><strong>구제 내용(청구 취지)</strong> — 원직 복직과 해고기간 중 임금 상당액 지급을 청구합니다. 복직 대신 금전보상을 원하면 "금전보상명령"을 별도로 신청할 수 있습니다</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">핵심: 해고일로부터 3개월 이내 제출 필수 → 하루라도 넘기면 각하됩니다</blockquote>',
      },
      {
        title: '2단계: 신청 이유(주장) 작성 요령',
        content:
          '<p><strong style="color:#1e3a5f">신청 이유는 구제신청서의 핵심 부분입니다. 왜 해고가 부당한지를 논리적으로 서술해야 합니다</strong></p>\n<ul>\n<li><strong>근로관계 경위</strong> — 입사일, 담당 업무, 근로조건(급여, 근로시간 등)을 간략히 서술합니다. 수습 기간 여부, 계약 갱신 횟수 등 해고와 관련된 사실도 포함하세요</li>\n<li><strong>해고 경위</strong> — 해고에 이르게 된 구체적인 경위를 시간순으로 서술합니다. "○월 ○일 상사로부터 ○○라는 말을 들었다" 등 구체적 사실을 적습니다</li>\n<li><strong>부당성 주장</strong> — ①정당한 해고 사유가 없다(근로기준법 제23조 위반) ②해고 절차를 위반했다(서면 통보 미이행, 해고예고 미이행 등) ③징계 절차를 거치지 않았다 등을 항목별로 정리합니다</li>\n<li><strong>증거 목록</strong> — 근로계약서, 해고 통보 문서, 급여명세서, 출퇴근 기록, 문자·카카오톡 대화 내역 등 주장을 뒷받침하는 증거를 목록으로 정리하여 첨부합니다</li>\n</ul>\n<div style="margin:24px 0;padding:20px;background:linear-gradient(135deg,#fef9e7,#fdf2d5);border-left:5px solid #f4c430;border-radius:8px">\n<p style="margin:0 0 8px;font-size:1.05em"><strong>💬 AI 법률 상담으로 빠르게 확인하세요</strong></p>\n<p style="margin:0;font-size:0.95em">변호사 상담 전, AI가 구제신청서 작성 방향과 주장 포인트를 분석해드립니다.</p>\n<a href="/chat?domain=dismissal" style="display:inline-block;margin-top:12px;padding:10px 24px;background:#f4c430;color:#1a1a1a;border-radius:6px;text-decoration:none;font-weight:bold">무료 AI 상담 시작 →</a>\n</div>',
      },
      {
        title: '3단계: 제출과 심리 절차',
        content:
          '<p><strong style="color:#1e3a5f">구제신청서 제출 후 노동위원회의 심리 절차를 이해하고 대비해야 합니다</strong></p>\n<ul>\n<li><strong>제출 방법</strong> — 관할 지방노동위원회에 직접 방문하거나 우편으로 제출합니다. 중앙노동위원회 홈페이지에서 온라인 제출도 가능합니다. 접수 수수료는 무료입니다</li>\n<li><strong>심리 기일 통보</strong> — 접수 후 약 2~4주 내에 심리 기일이 지정됩니다. 이 기간 동안 사업주에게도 신청서 부본이 송달되어 답변서를 제출할 기회가 주어집니다</li>\n<li><strong>심리 진행</strong> — 심리 기일에 노동위원회에 출석하여 양측이 주장과 증거를 제출합니다. 위원들이 질문을 하기도 하며, 보통 1~2회 심리로 종결됩니다. 변호사 없이 직접 참석해도 됩니다</li>\n<li><strong>판정과 이행</strong> — 심리 종결 후 약 2~4주 내에 판정서가 송달됩니다. 구제명령이 인정되면 사업주는 복직과 임금 지급을 이행해야 합니다. 불복 시 중앙노동위원회에 재심을 신청할 수 있습니다(판정서 수령 후 10일 이내)</li>\n</ul>\n<blockquote style="border-left:4px solid #ddd;padding:8px 12px;color:#555">타임라인: 신청 접수 → 심리 기일(2~4주) → 심리(1~2회) → 판정(2~4주) → 불복 시 재심(10일 이내)</blockquote>',
      },
    ],
    cases: [
      {
        title: '판례 — 대법원 2023두41864 (구제신청 제척기간)',
        summary:
          '대법원 2023두41864 사건(2025.04.03 선고)에서 법원은 부당노동행위 구제신청의 제척기간 도과 여부를 판단하면서, 부당노동행위가 계속적으로 행해진 경우 제척기간의 기산점은 마지막 행위 시점이라고 판시했습니다.',
        takeaway:
          '구제신청 기한(3개월)은 엄격하게 적용됩니다. 다만 부당한 행위가 계속되고 있다면 마지막 행위 시점부터 기산될 수 있으므로, 해고 전후의 부당한 행위 전체를 시간순으로 정리해두세요.',
      },
    ],
    faq: [
      {
        question: '구제신청서를 변호사 없이 직접 작성해도 되나요?',
        answer:
          '<strong>변호사 선임 없이 직접 작성하여 제출할 수 있습니다.</strong> 노동위원회는 근로자 보호를 위한 기관이므로 형식보다 내용을 중시합니다. 양식은 중앙노동위원회 홈페이지에서 다운로드할 수 있으며, 사실관계를 구체적으로 적는 것이 핵심입니다.',
      },
      {
        question: '해고일로부터 3개월이 거의 다 되었는데 아직 증거가 부족합니다. 먼저 접수해도 되나요?',
        answer:
          '<strong>증거가 부족하더라도 기한 내에 먼저 접수하세요.</strong> 접수 후 심리 기일 전까지 증거를 보충 제출할 수 있습니다. 3개월을 넘기면 기한 도과로 각하되어 아무리 정당한 주장이어도 심리 자체가 불가능해집니다.',
      },
      {
        question: '구제신청과 동시에 밀린 임금도 청구할 수 있나요?',
        answer:
          '<strong>노동위원회 구제신청에서는 해고기간 중 임금 상당액을 청구할 수 있지만, 해고 전 체불 임금은 별도로 고용노동부에 진정해야 합니다.</strong> 두 절차를 동시에 진행하는 것이 가능하며, 실무적으로 많은 근로자가 병행합니다.',
      },
      {
        question: '복직 대신 금전보상만 받을 수도 있나요?',
        answer:
          '<strong>근로기준법 제30조 제3항에 따라 근로자가 원직 복직을 원하지 않으면 금전보상명령을 신청할 수 있습니다.</strong> 금전보상액은 해고기간 중 임금 상당액 이상으로 노동위원회가 정합니다. 신청서에 "금전보상명령을 구합니다"라고 별도로 기재하세요.',
      },
      {
        question: '상시근로자 수를 어떻게 확인하나요? 5인 미만이면 신청이 안 되나요?',
        answer:
          '<strong>상시근로자 수는 최근 1개월간 평균 근로자 수로 판단합니다.</strong> 4대 보험 가입자 수, 급여 대장 등으로 확인할 수 있으며, 파트타임 근로자도 포함됩니다. 5인 미만 사업장은 노동위원회 구제신청이 불가하지만, 민사법원에 해고 무효 확인 소송을 제기할 수 있습니다.',
      },
    ],
    cta: {
      text: '부당해고 구제신청서 작성 AI 상담',
      link: '/chat?domain=dismissal',
    },
    internalLinks: [
      { label: '부당해고 대응 첫 단계', href: '/guide/dismissal/unfair-dismissal-first-steps' },
      { label: '부당해고 구제신청 절차', href: '/guide/dismissal/unfair-dismissal-relief-procedure' },
      { label: '해고예고수당 계산과 청구', href: '/guide/dismissal/dismissal-notice-pay' },
      { label: '해고 사유 요구 템플릿', href: '/guide/dismissal/dismissal-reason-request-template' },
      { label: '임금체불 진정서 양식과 작성 팁', href: '/guide/wage/unpaid-wage-petition-writing' },
      { label: '계약직 근로계약서 자동연장 조항 해석 기간만료 판단', href: '/guide/dismissal/dismissal-fixed-term-auto-renewal-clause-interpretation-track' },
      { label: '저는 같은 회사와 기간제 근로계약을 여러 번 반복해 체결하며 일해 왔는데, 계약 사이에 며칠에서 몇 주 정도', href: '/guide/dismissal/dismissal-fixed-term-gap-period-continuous-service-conversion-track' },
    ],
  },
];
