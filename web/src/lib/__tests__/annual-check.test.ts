// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';
import rates from '@/data/annual-rates.json';
import { chatGuidance, stepGuidance } from '@/lib/diagnosis-guidance';
import { DOMAINS, getBranches, getQuestions, getResults } from '@/lib/domains';
import { RICH_GUIDES } from '@/data/rich-hub-guides';

const load = (file: string) => JSON.parse(fs.readFileSync(path.join('..', 'domains', 'chat-config', file), 'utf8'));
const chat = { ...load('subtypes.json'), ...load('subtypes-2.json') };
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());

it('한국 날짜가 새해가 되면 해당 연도 고시와 산식 검토가 필요하다', () => {
  const year = today.substring(0, 4);
  expect(rates, year + '년 최저임금 및 구직급여 공식 근거를 추가하세요.').toHaveProperty(year);
  expect(rates['2027'].hourly).toBe(10700);
  for (const v of Object.values(rates)) {
    expect(v.monthly209).toBe(v.hourly * 209);
    expect(v.floor8h).toBe(v.hourly * 8 * 0.8);
  }
  const rate = rates['2027'];
  const approx = Math.round(rate.hourly * 8 * rate.workerBaseFactor * 0.6 / 10) * 10;
  expect(approx).toBe(70570);
  expect(JSON.stringify(RICH_GUIDES.unemployment)).toContain('약 70,570원');
  expect(JSON.stringify(RICH_GUIDES.unemployment)).toContain('68,480원');
  expect(JSON.stringify(RICH_GUIDES.wage)).toContain('2,236,300원');
});

it('선택형과 대화형 최저임금 안내가 2026년과 2027년을 구분한다', () => {
  for (const result of [chatGuidance('wage','worker','minimum-wage-violation',{}),
    stepGuidance('wage',{problem_type:'최저임금위반'})]) {
    expect(result.join(' ')).toMatch(/2027년 시간당 10,700원, 2026년 시간당 10,320원/);
  }
});

it('구직급여는 8시간 일반 근로자의 예시로만 표시한다', () => {
  const regular = stepGuidance('unemployment', {special_case:'해당없음'}).join(' ');
  expect(regular).toMatch(/12개월.*180일.*약 70,570원.*8시간.*68,480원/);
  expect(stepGuidance('unemployment', {special_case:'자영업자'}).join(' ')).not.toContain('68,480원');
});

it.each(DOMAINS.map(d => d.id))('%s 진단 두 경로에 오래된 법정 금액이나 삭제된 인용이 없는지 검사', (d) => {
  const key = d === 'industrial-accident' ? 'industrial-accident1' : d;
  const results = getResults(d).results;
  const ids = new Set(results.map(r => r.type_id));
  expect(ids.size).toBe(results.length);
  expect(getBranches(d).types.filter(t => !ids.has(t.id)).map(t => t.id)).toEqual([]);
  expect(chat[key]).toBeDefined();
  const raw = JSON.stringify([chat[key],getQuestions(d),results]);
  expect(raw).not.toMatch(/2027년[^"。]{0,14}(?:10,?320|66,?048|68,?100)원|이직.{0,5}무조건 수급|온라인 명예훼손은 가중처벌됩니다/);
  if (d.startsWith('industrial-accident')) expect(raw).not.toMatch(/출퇴근 재해.{0,24}시행령 제29조/);
  if (d === 'stalking' && today >= '2027-04-22') {
    expect(raw, '피해자보호명령 시행 여부를 다시 확인하세요.').not.toMatch(/2027(?:년|[.-])\s*0?4(?:월|[.-])\s*22.{0,6}시행 예정/);
  }
  if (d === 'retirement') expect(raw).toMatch(/15시간/);
  if (d === 'wage') expect(raw).toMatch(/8시간 초과분에 100%/);
  if (d === 'unemployment') expect(raw).not.toContain('비자발적 이직에 해당하여 실업급여 수급이 가능합니다');
});
