#!/usr/bin/env node
/**
 * 운영 빌드 산출물(.next) 자동 검증. `npm run verify:prod` 가 prod 모드 빌드 뒤에 실행한다.
 *
 * 기대값은 하드코딩하지 않고 소스 데이터에서 계산한다(2026-12-12):
 *   - 공개 후보 N = lawyer-ads-live.ts 중 status==='active' && verified (SSG 가 HTML 에 넣는 집합. 날짜는 클라이언트 판정)
 *   - 게재 시작·종료일: 검증 시각 기준 기간 밖(시작 전·만료) 항목이 live 에 있으면 FAIL(날짜는 클라이언트 판정이지만 SSG·번들에 성명이 실리므로)
 *   - N=0  → 홈 광고 섹션·헤더/푸터 '분야별 변호사 찾기' 메뉴 없음, /lawyers/{id} 페이지 0개
 *   - 1≤N≤6 → 홈 섹션 있음, 홈 카드 id 집합 == 후보 id 집합, 메뉴 있음, 후보마다 /lawyers/{id}.html, 비후보(draft·paused 등)는 페이지·성명 0건
 *   - 항상 → 가상(fixture) 데이터 0건, 초안(lawyer-ads-drafts.ts) 성명·id 0건, 운영 GA ID 포함, 테스트 GA·debug_mode 없음, /lawyers noindex
 * 실패 1건이라도 있으면 exit 1.
 */
import { readFileSync, readdirSync, existsSync, statSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const PROD_GA_ID = process.env.PROD_GA_ID || 'G-DVMXWW15NR';
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const NEXT = join(ROOT, '.next');
const MAX_ACTIVE = 6;
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const read = (p) => readFileSync(p, 'utf8');
const grepFiles = (files, needle) => files.filter((p) => read(p).includes(needle));

/** TS 데이터 파일을 esbuild 로 번들해 읽는다(타입 전용 import 만 있어 의존성 0). */
async function loadTsData(relPath, exportName) {
  const { buildSync } = require('esbuild');
  const tmpDir = join(NEXT, 'verify-tmp');
  mkdirSync(tmpDir, { recursive: true });
  const out = join(tmpDir, relPath.replace(/[\\/]/g, '_').replace(/\.ts$/, '.mjs'));
  buildSync({ entryPoints: [join(ROOT, relPath)], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent' });
  const mod = await import(pathToFileURL(out).href + `?t=${Date.now()}`);
  return mod[exportName];
}

if (!existsSync(NEXT)) {
  console.error('.next 가 없습니다. 먼저 `node scripts/build-env.mjs prod` 를 실행하세요.');
  process.exit(1);
}

const live = await loadTsData('src/data/lawyer-ads-live.ts', 'LAWYER_ADS_LIVE');
const drafts = await loadTsData('src/data/lawyer-ads-drafts.ts', 'LAWYER_ADS_DRAFTS');
rmSync(join(NEXT, 'verify-tmp'), { recursive: true, force: true });

const candidates = live.filter((a) => a.status === 'active' && a.verified && !a.isFixture);
const nonCandidates = live.filter((a) => !candidates.includes(a));
const N = candidates.length;
console.log(`소스 기준 공개 후보 N=${N} (live ${live.length}명 중 active+verified) · 초안 ${drafts.length}명(번들 미포함이어야 함)\n`);

const serverApp = join(NEXT, 'server', 'app');
const serverHtml = walk(serverApp).filter((p) => p.endsWith('.html'));
const staticChunks = walk(join(NEXT, 'static', 'chunks')).filter((p) => p.endsWith('.js'));
const allOut = [...serverHtml, ...staticChunks];
const home = join(serverApp, 'index.html');
const homeHtml = existsSync(home) ? read(home) : '';
const lawyersDir = join(serverApp, 'lawyers');
const profilePages = existsSync(lawyersDir) ? walk(lawyersDir).filter((p) => p.endsWith('.html')) : [];
const profileIds = profilePages.map((p) => p.replace(/\\/g, '/').split('/').pop().replace(/\.html$/, ''));
// SSG HTML 은 순서 확정 전 스켈레톤(aria-busy)만 담는다 — 카드 수는 스켈레톤 <li> 수(= min(N, 6)). 실제 카드 id 는 hydration 뒤에만 DOM 에 생긴다
const homeAdSection = (() => { const i = homeHtml.indexOf('aria-busy="true"'); return i < 0 ? '' : homeHtml.slice(i, homeHtml.indexOf('</section>', i)); })();
const homeSkeletonCount = (homeAdSection.match(/<li\b/g) || []).length;
const hasHomeSection = homeHtml.includes('aria-label="변호사 광고"');
const hasMenuLink = /<a\b[^>]*href="\/lawyers"[^>]*>\s*분야별 변호사 찾기\s*<\/a>/.test(homeHtml);

// 0. 소스 정합성
check('live 소스에 isFixture 없음', live.every((a) => !a.isFixture));
// live 배열은 클라이언트 번들(헤더 메뉴·홈·결과 화면이 레지스트리를 읽음)에 통째로 실린다. 따라서 공개 후보가 아닌 항목(draft·paused·ended·미확인·기간 만료)은
// live 에 두지 않고 drafts/archive 로 옮겨야 성명·연락처가 새지 않는다(2026-12-12 N=1 검증에서 발견).
// 게재 시작·종료일(2026-12-12 보강): 화면 노출은 클라이언트가 filterPublishable(active+verified+startAt≤now≤endAt) 로 다시 거른다.
// 그러나 SSG 는 날짜를 모르므로 시작 전·종료 후 항목도 live 에 있으면 HTML 카드 자리·프로필 페이지·클라이언트 JS 에 성명이 실린다.
// → 검증 시각 기준으로 기간 밖(시작 전 포함)인 항목은 비후보로 보고 FAIL. 게재 개시 전에 미리 배포하려면 startAt 을 넣지 말고 개시 시각에 배포한다.
const nowMs = Date.now();
const inPeriod = (a) => !(a.startAt && Date.parse(a.startAt) > nowMs) && !(a.endAt && Date.parse(a.endAt) < nowMs);
const stale = live.filter((a) => !(a.status === 'active' && a.verified) || !inPeriod(a));
check('live 소스에 비후보(draft·paused·ended·미확인·시작 전·만료) 없음 — 클라이언트 번들 누출 방지', stale.length === 0, stale.map((a) => `${a.id}:${a.status}${a.verified ? '' : '·미확인'}${a.startAt && Date.parse(a.startAt) > nowMs ? '·시작 전' : ''}${a.endAt && Date.parse(a.endAt) < nowMs ? '·만료' : ''}`).join(', '));
const publishableNow = candidates.filter(inPeriod);
check(`공개 후보 N 과 검증 시각 기준 노출 대상(startAt≤now≤endAt) 일치`, publishableNow.length === N, `노출 대상 ${publishableNow.length} / 후보 ${N}`);
for (const a of candidates) {
  const badDate = (a.startAt && Number.isNaN(Date.parse(a.startAt))) || (a.endAt && Number.isNaN(Date.parse(a.endAt)));
  check(`${a.id} startAt/endAt 파싱 가능(오프셋 포함 ISO)`, !badDate, `${a.startAt ?? '-'} ~ ${a.endAt ?? '-'}`);
}
for (const a of stale) {
  const leak = grepFiles(staticChunks, `"${a.id}"`).concat(...Object.values(a.contacts || {}).filter(Boolean).map((v) => grepFiles(staticChunks, v)));
  check(`비후보 ${a.id} 클라이언트 JS 0건`, leak.length === 0, [...new Set(leak)].slice(0, 2).map((p) => p.split(/[\\/]/).pop()).join(', '));
}
check(`공개 후보 ≤ ${MAX_ACTIVE}명`, N <= MAX_ACTIVE, `N=${N}`);
check('초안은 전원 draft·미확인·게재일 없음·사진 없음', drafts.every((d) => d.status === 'draft' && !d.verified && !d.startAt && !d.endAt && !d.photo));

// 1. 가상 데이터 누출(항상)
check('가상 프로필 HTML 0건', grepFiles(serverHtml, '가상 법률사무소').length === 0);
check('가상 연락처(example.com/fixture) JS 0건', grepFiles(staticChunks, 'example.com/fixture').length === 0);
const fxPages = profileIds.filter((id) => /^fx-/.test(id));
check('/lawyers/fx-* 페이지 미생성', fxPages.length === 0, fxPages.slice(0, 3).join(', '));

// 2. 초안·비후보 누출(항상)
for (const d of drafts) {
  const needles = [d.name, `"${d.id}"`, `/lawyers/${d.id}`, ...Object.values(d.contacts || {}).filter(Boolean), ...(d.address || [])];
  const leak = needles.flatMap((n) => grepFiles(allOut, n));
  check(`초안 ${d.id}(${d.name}) 성명·id·연락처·주소 산출물 0건`, leak.length === 0, [...new Set(leak)].slice(0, 2).join(', '));
}
for (const a of nonCandidates) {
  const leak = grepFiles(serverHtml, a.name);
  check(`비후보 ${a.id}(${a.status}${a.verified ? '' : '·미확인'}) HTML 0건·페이지 없음`, leak.length === 0 && !profileIds.includes(a.id));
}

// 3. 활성 광고주 수에 따른 노출
if (N === 0) {
  check('N=0: 홈 변호사 광고 섹션 없음', !hasHomeSection);
  check('N=0: 홈 카드 자리 0개', homeSkeletonCount === 0, `스켈레톤 ${homeSkeletonCount}`);
  check("N=0: 헤더/푸터 '분야별 변호사 찾기' 메뉴 없음", !hasMenuLink);
  check('N=0: /lawyers/{id} 페이지 0개', profilePages.length === 0, profileIds.join(', '));
} else {
  const cand = new Set(candidates.map((a) => a.id));
  check(`N=${N}: 홈 변호사 광고 섹션 있음`, hasHomeSection);
  check(`N=${N}: 홈 카드 자리 수 == min(N, 6)`, homeSkeletonCount === Math.min(N, 6), `스켈레톤 ${homeSkeletonCount}`);
  check(`N=${N}: 헤더/푸터 '분야별 변호사 찾기' 메뉴 있음`, hasMenuLink);
  check(`N=${N}: 후보마다 /lawyers/{id}.html`, candidates.every((a) => profileIds.includes(a.id)), `페이지 ${profileIds.join(', ')}`);
  check(`N=${N}: 후보 외 프로필 페이지 없음`, profileIds.every((id) => cand.has(id)), profileIds.filter((id) => !cand.has(id)).join(', '));
  for (const a of candidates) {
    const page = join(lawyersDir, `${a.id}.html`);
    const html = existsSync(page) ? read(page) : '';
    check(`${a.id}: 프로필 소속 지방변호사회 및 사무소 주소`,
      Boolean(a.localBar?.endsWith('지방변호사회') && html.includes(a.localBar) && a.address?.length && a.address.every(line => line.trim() && html.includes(line))));
    check(`${a.id}: 광고 분야와 상담 주체 고지`,
      html.includes('대한변협 등록 전문분야와 구분') && html.includes('상담은 변호사가 제공합니다'));
    const given = Object.entries(a.contacts).filter(([, v]) => v);
    const okContacts = given.every(([, v]) => html.includes(v));
    const shown = [...html.matchAll(/data-contact="(phone|kakao|website)"/g)].map((m) => m[1]);
    const shownSet = new Set(shown);
    const givenSet = new Set(given.map(([k]) => k));
    const sameSet = shownSet.size === givenSet.size && [...givenSet].every((k) => shownSet.has(k));
    check(`N=${N}: ${a.id} 프로필에 제공 연락처 ${given.length}종만 표시`, html.includes(a.name) && okContacts && sameSet, `표시 ${[...shownSet].join(',') || '없음'}`);
  }
}

// 4. GA
check(`운영 GA ID(${PROD_GA_ID}) 홈 HTML 포함`, homeHtml.includes(PROD_GA_ID));
check('테스트 GA ID(G-LGTEST) 산출물 0건', grepFiles([...serverHtml.slice(0, 50), ...staticChunks], 'G-LGTEST').length === 0);
check('debug_mode 플래그 미포함(NEXT_PUBLIC_GA_DEBUG≠1)', grepFiles(staticChunks, 'debug_mode:!0').length === 0 && grepFiles(staticChunks, '"debug_mode":true').length === 0);

// 5. /lawyers noindex + 사이트맵 제외
const lawyersHtml = join(serverApp, 'lawyers.html');
check('/lawyers noindex', existsSync(lawyersHtml) && /name="robots" content="noindex/.test(read(lawyersHtml)));
const sitemapSrc = join(ROOT, 'src', 'app', 'sitemap.xml', 'route.ts');
check('sitemap 소스에 /lawyers 없음', !existsSync(sitemapSrc) || !read(sitemapSrc).includes('/lawyers'));

let fail = 0;
for (const r of results) {
  if (!r.ok) fail++;
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? '  (' + r.detail + ')' : ''}`);
}
console.log(fail ? `\n운영 빌드 검증 FAIL ${fail}건 / ${results.length}` : `\n운영 빌드 검증 PASS (${results.length}항목 전부)`);
process.exit(fail ? 1 : 0);
