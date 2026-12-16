import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ResultCard from '@/components/ResultCard';
import { getBranches, getQuestions, getResults } from '@/lib/domains';
import { resolveStepResult } from '@/lib/diagnosis-routing';

vi.mock('@/components/lawyer/ResultLawyerAds', () => ({ default: () => null }));
afterEach(cleanup);

const domain = 'real-estate-auction';
const branches = getBranches(domain);
const results = getResults(domain);
const docOptions = getQuestions(domain).questions.find(q => q.field === 'existing_docs')!.options;
const scenarios = [
  ['TYPE_PT_BID', '매수희망', '입찰준비', '입찰전', '매각물건명세서', /제105조.*제113조.*제63조/],
  ['TYPE_PT_RIGHTS', '매수희망', '권리분석', '물건조사', '등기부등본', /유치권.*대항/],
  ['TYPE_PT_AFTER', '매수인', '낙찰후처리', '낙찰후', '대금지급기한 통지서', /6개월.*대항/],
  ['TYPE_PT_TENANT', '임차인', '임차인보호', '입찰전', '임대차계약서', /첫 경매개시결정등기/],
  ['TYPE_CREDITOR', '채권자', '기타', '입찰전', '채권계산서', /배당요구 종기/],
  ['TYPE_DISTRIBUTION', '채권자', '배당명도', '배당·명도', '배당표 원안', /1주/],
  ['TYPE_OWNER', '소유자', '기타', '입찰전', '경매개시결정문', /집행정지/],
  ['TYPE_PT_DIST', '소유자', '배당명도', '배당·명도', '배당기일 통지서', /채무자.*1주/],
  ['TYPE_TENANT', '임차인', '기타', '낙찰후', '임대차계약서', /첫 경매개시결정등기/],
  ['TYPE_BUYER_RIGHTS', '매수희망', '기타', '입찰전', '현황조사보고서', /유치권.*대항/],
  ['TYPE_BIDDING', '매수희망', '기타', '입찰전', '감정평가서', /최저매각가격/],
] as const;

describe('부동산 경매 결과별 자료와 이동 버튼', () => {
  it('반복 안내는 처음에만 표시하고 기한이 다른 안내는 유지한다', () => {
    const result = resolveStepResult(branches, results, { participant_role: '채권자' });
    const task = '배당표를 확인하세요';
    const extra = '배당기일 전에 배당표를 확인하세요.';
    const { container } = render(<ResultCard result={{
      ...result, first_action: { title: '먼저 확인할 내용', items: [task] },
      actions: { today: [task + '.'], this_week: [task, extra] },
    }} />);
    expect(within(container).getAllByText(/^배당표를 확인하세요\.?$/)).toHaveLength(1);
    expect(within(container).getByText(extra)).toBeTruthy();
    expect(container.textContent).not.toContain('오늘 확인할 사항');
  });

  it('준비 목록과 기관이 없는 예비 결과에는 이동 버튼이 없다', () => {
    const result = resolveStepResult(branches, results, {});
    const { container } = render(<ResultCard result={result} />);
    expect(container.querySelector('button[aria-controls]')).toBeNull();
  });

  it.each(scenarios)('%s 자료 준비와 기관 안내가 실제 화면에 연결된다', (type, participant_role, problem_type, auction_stage, label, guidance) => {
    const answers = {
      participant_role, problem_type, auction_stage,
      rights_analysis: type === 'TYPE_BUYER_RIGHTS' ? '아직안함' : '확인함',
    };
    const result = resolveStepResult(branches, results, answers);
    expect(result.type_id).toBe(type);
    expect(docOptions.some(option => option.value === label)).toBe(true);
    const { container, getByRole, getByText } = render(<ResultCard result={result} answers={answers} domain={domain} />);
    for (const [target, name] of [['checklist', /체크리스트 보기/], ['institutions', /무료 상담 기관/]] as const) {
      const section = container.querySelector<HTMLElement>('#' + target);
      expect(section, target).toBeTruthy();
      section!.scrollIntoView = vi.fn();
      fireEvent.click(getByRole('button', { name }));
      expect(section!.scrollIntoView).toHaveBeenCalledOnce();
    }
    const list = within(container.querySelector<HTMLElement>('#checklist')!);
    const toggle = list.getByRole('button', { name: new RegExp(label) });
    const ready = getByText(/이미 준비된 자료/).parentElement!;
    expect(ready.textContent).not.toContain(label);
    fireEvent.click(toggle);
    expect(ready.textContent).toContain(label);
    fireEvent.click(toggle);
    expect(ready.textContent).not.toContain(label);
    expect(container.textContent).toMatch(guidance);
    if (['소유자', '채권자'].includes(participant_role)) {
      expect(container.querySelector('#checklist')!.textContent).not.toMatch(/입찰표|인도명령|잔금/);
    }
  });
});
