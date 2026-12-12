#!/usr/bin/env node
/**
 * 빌드 환경을 명령으로 고정한다. .env.local 보다 셸 환경변수가 우선이므로 여기서 넣은 값이 항상 이긴다.
 *   node scripts/build-env.mjs preview   → 가상 광고 6명 + 테스트 GA ID + DebugView(debug_mode). 로컬 프리뷰·GA 수신 테스트용
 *   node scripts/build-env.mjs prod      → 실명 목록(live) + 운영 GA ID + 디버그 꺼짐 + VERCEL_ENV=production(가상 데이터면 빌드 실패)
 * 테스트 GA ID 는 PREVIEW_GA_ID 로 바꿀 수 있다(실제 테스트 속성이 있으면 그 ID). 운영 ID 는 PROD_GA_ID 로만 바꾼다.
 */
import { spawnSync } from 'node:child_process';

const mode = process.argv[2];
const PROD_GA_ID = process.env.PROD_GA_ID || 'G-DVMXWW15NR';
const PREVIEW_GA_ID = process.env.PREVIEW_GA_ID || 'G-LGTEST0000';

const ENVS = {
  preview: { NEXT_PUBLIC_LAWYER_ADS_SOURCE: 'fixture', NEXT_PUBLIC_GA_ID: PREVIEW_GA_ID, NEXT_PUBLIC_GA_DEBUG: '1' },
  prod: { NEXT_PUBLIC_LAWYER_ADS_SOURCE: 'live', NEXT_PUBLIC_GA_ID: PROD_GA_ID, NEXT_PUBLIC_GA_DEBUG: '0', VERCEL_ENV: 'production' },
};
if (!ENVS[mode]) {
  console.error('usage: node scripts/build-env.mjs <preview|prod>');
  process.exit(2);
}
if (mode === 'preview' && PREVIEW_GA_ID === PROD_GA_ID) {
  console.error('[build-env] 프리뷰에 운영 GA ID 를 쓸 수 없습니다 (PREVIEW_GA_ID 확인).');
  process.exit(2);
}
console.log(`[build-env] ${mode}:`, JSON.stringify(ENVS[mode]));
const r = spawnSync('npx', ['next', 'build'], { stdio: 'inherit', shell: true, env: { ...process.env, ...ENVS[mode] } });
process.exit(r.status ?? 1);
