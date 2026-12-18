import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { DOMAINS, getResults } from '@/lib/domains';
import { SPOKE_PAGES } from '@/data/spoke-pages';
import { consultationFor, questionsFor, type ConsultContext } from '@/lib/consultation';

const pages = new Map(SPOKE_PAGES.map(p => ['/guide/' + p.domain + '/' + p.slug, p.keyword]));
const base = getResults('wage').results[0];
const fields = DOMAINS.map(d => d.id);

function plan(domain: string, role: string, subtype: string, answers: Record<string, string> = {}) {
  return consultationFor({ domain, role, subtype, answers, result: { ...base, type_id: 'SUBTYPE' } });
}

function verify(ctx: ConsultContext) {
  const p = consultationFor(ctx);
  const [href, title] = p.guide;
  if (p.indexOnly) expect(href).toBe('/guide/' + ctx.domain);
  else if (href.startsWith('https:')) {
    expect(ctx.domain).toBe('prostitution');
    expect(new URL(href).hostname).toBe('www.mogef.go.kr');
  } else {
    expect(pages.get(href), href).toBe(title);
    expect(title).not.toMatch(/�/);
  }
  const labels = p.docs.map(x => x.label);
  const pending = questionsFor(p, [], labels, true);
  expect(pending).toHaveLength(3);
  expect(pending[0]).not.toMatch(/먼저 확인할 사실과 상담할 분야/);
  expect(pending.join(' ')).not.toMatch(/undefined|\{\w+\}/);
  expect(labels.some(t => t.startsWith('반성문'))).toBe(false);
}

describe('상담 리포트 추천 자료', () => {
  it('입장과 세부 유형에 따라 277개 결과를 실제 가이드 주소·제목과 대조한다', () => {
    let count = 0;
    for (const file of ['subtypes', 'subtypes-2']) {
      const config = JSON.parse(readFileSync('../domains/chat-config/' + file + '.json', 'utf8'));
      for (const domain of fields.filter(d => config[d])) {
        const data = config[domain];
        for (const role of data.perspectives) {
          for (const sub of data.subtypes[role]) {
            const subtype = sub.id ?? sub.value ?? sub.label;
            const docs = data.resultTemplates[role][subtype].requiredDocs;
            verify({ domain, role, subtype, answers: {}, result: {
              ...base, type_id: 'SUBTYPE', checklist_priority: docs.map((label: string) => ({ label, status: 'need' })),
            } });
            count++;
          }
        }
      }
    }
    expect(count).toBe(277);
  });

  it.each(fields)('%s 단계형 결과에서 연결할 글과 자료를 검사한다', domain => {
    for (const result of getResults(domain).results) verify({ domain, result, answers: {} });
  });

  it('자료 보류, 선택, 확인 전 질문을 구분하고 준비 상태를 단정하지 않는다', () => {
    const p = plan('wage','victim','unpaid-salary');
    expect(questionsFor(p, [], ['급여명세서'], true)[1]).toContain('아직 확인하지');
    expect(questionsFor(p, ['급여명세서'], [], true)[1]).toContain('준비한 ‘급여명세서’');
    expect(questionsFor(p, [], ['급여명세서'])[1]).toContain('없이도');
  });

  it('단계형 수사 대상과 신고 내용에 이의를 제기한 이용자에게 피해 신고 글을 권하지 않는다', () => {
    for (const perspective of ['혐의', '사실과다름']) {
      const p = consultationFor({ domain: 'fraud', result: base, answers: { perspective, fraud_type: '보이스피싱' } });
      expect(p.guide[1]).toContain('피의자');
    }
    expect(plan('fraud','victim','voice-phishing').guide[1]).toContain('보이스피싱');
    expect(plan('fraud','_dont_know','_dont_know').indexOnly).toBe(true);
    expect(plan('prostitution','victim','forced').guide[1]).toContain('1366');
    expect(plan('prostitution','offender','caught').guide[1]).not.toContain('1366');
  });

  it('역할에 어긋난 권리 안내 및 임의의 소액소송 추천을 피한다', () => {
    expect(plan('jeonse','landlord','other').indexOnly).toBe(true);
    expect(plan('real-estate-auction','creditor','distribution-request').guide[1]).toContain('배당');
    expect(plan('small-claims','plaintiff','loan-claim', { 'fc-sc-p1': '3,000만원 초과' }).indexOnly).toBe(true);
    expect(plan('industrial-accident2','victim','survivor-benefit').guide[1]).toContain('유족급여');
    expect(plan('traffic-accident','victim','car-vs-car', { 'fc-ta-v5': '예' }).guide[1]).toContain('과실비율');
    expect(plan('traffic-accident','victim','car-vs-car', { 'fc-ta-v3': '아니오' }).guide[1]).toContain('무보험');
  });
});
