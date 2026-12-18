import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildFacts } from '@/components/consult-report';
import { DOMAINS, getQuestions, getResults } from '@/lib/domains';
import { renderTemplate } from '@/lib/diagnosis-summary';
import { prepareSummary, resolveFactChecks, isKnown, type FactCheck } from '@/lib/diagnosis-routing';

type Config = {
  subtypes: Record<string, { id?: string; value?: string; label: string }[]>;
  factChecks: Record<string, FactCheck[]>;
};
const configs: Record<string, Config> = {};
for (const name of ['subtypes', 'subtypes-2']) {
  const data = JSON.parse(fs.readFileSync(path.join('..', 'domains', 'chat-config', name + '.json'), 'utf8'));
  delete data._meta;
  Object.assign(configs, data);
}

describe('무료진단 결과의 원문과 요약', () => {
  it('금액의 쉼표는 보존하고 보유 자료만 나눈다', () => {
    expect(buildFacts({ amount: '3,000만원 이하', deposit: '5,000만원 미만', existing_docs: '계약서, 입금 내역' },
      { amount: '금액', deposit: '보증금', existing_docs: '자료' }).map(x => x.value))
      .toEqual(['3,000만원 이하', '5,000만원 미만', '계약서 · 입금 내역']);
  });

  it('이혼 입장은 실제 선택 문구로 보이고 안전 응답은 표에서 제외한다', () => {
    const roles = getQuestions('divorce').questions.find(q => q.field === 'perspective')!.options;
    for (const option of roles) {
      const facts = buildFacts({ perspective: String(option.value), domestic_violence: '보류' });
      expect(facts.map(f => f.value)).toEqual([option.label]);
    }
  });

  it('자료 보류, 없음, 보유를 구분하고 첫 행동을 문장에 다시 끼우지 않는다', () => {
    for (const { id } of DOMAINS) {
      for (const result of getResults(id).results) {
        const template = result.status_summary_template;
        if (!template) continue;
        const render = (docs: string) => renderTemplate(template, { existing_docs: docs });
        expect(render('')).not.toMatch(/정리된 자료가 많지|\.이 도움이|[{}]/);
        if (template.includes('{existing_docs}')) {
          expect(render('')).toContain('아직 확인하지 않았어요');
          expect(render('없음')).toContain('없다고 답하셨어요');
          expect(render('계약서,급여명세서')).toContain('계약서 · 급여명세서');
        }
      }
    }
  });

  it.each(Object.keys(configs))('%s 모든 유형에서 답변별 요약과 첫 행동을 확인한다', domain => {
    const config = configs[domain];
    for (const [role, subtypes] of Object.entries(config.subtypes)) {
      for (const sub of subtypes) {
        const id = sub.id ?? sub.value ?? sub.label;
        const questions = resolveFactChecks(config, role, id);
        const base = Object.fromEntries(questions.map(q => [q.id, q.options.find(isKnown)!]));
        const plan = (answers: Record<string, string>) => prepareSummary(domain, role, id, questions, answers);
        const full = plan(base);
        expect(full.summary).not.toContain('에 대한 답변은');
        expect(full.items[0]).toBeTruthy();
        for (const q of questions) {
          expect(q.summaryLabel).toBeTruthy();
          const alternatives = q.options.filter(isKnown);
          const summaries = alternatives.map(answer => plan({ ...base, [q.id]: answer }).summary);
          expect(new Set(summaries).size).toBe(alternatives.length);
        }
        const missing = plan(Object.fromEntries(questions.map(q => [q.id, '모름'])));
        expect(missing.incomplete).toBe(true);
        expect(missing.procedureId).toBeUndefined();
        expect(missing.items[0]).toBeTruthy();
      }
    }
  });

  it('긴급 도움은 미확인 결과에도 유지하고 일반 사건에는 새로 붙이지 않는다', () => {
    const plan = (domain: string, sub: string, role = 'victim') =>
      prepareSummary(domain, role, sub, resolveFactChecks(configs[domain], role, sub), {});
    expect(plan('fraud', 'voice-phishing').emergency).toEqual({ support: false });
    expect(plan('divorce', 'domestic-violence').emergency).toEqual({ support: true });
    expect(plan('stalking', 'following').emergency).toEqual({ support: true });
    expect(plan('fraud', 'online-trade').emergency).toBeUndefined();
    expect(plan('stalking', 'other', 'offender').emergency).toBeUndefined();
  });

  it('교통사고의 부상과 보험, 신고, 과실 다툼이 실제 준비 순서에 반영된다', () => {
    const domain = 'traffic-accident';
    const qs = resolveFactChecks(configs[domain], 'victim', 'car-vs-car');
    const result = prepareSummary(domain, 'victim', 'car-vs-car', qs, {
      'fc-ta-v2': '입원/수술 필요', 'fc-ta-v3': '아니오', 'fc-ta-v4': '예', 'fc-ta-v5': '예',
    });
    expect(result.items[0]).toContain('119');
    expect(result.items.join(' ')).toMatch(/진료기록.*무보험.*경찰서.*과실비율/);
  });
});
