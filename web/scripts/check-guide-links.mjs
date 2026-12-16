// 생성된 HTML의 링크를 검사한다. 소스 문자열만 보면 도메인과 slug를 조합한 링크를 놓친다.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const site = 'https://www.lawnguide.co.kr';

export function checkHubLinks(html, hub, routes, redirects) {
  const doc = JSDOM.fragment(html);
  const errors = [];
  let count = 0;
  for (const link of doc.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    const url = new URL(href, site + hub);
    if (url.origin !== site || !url.pathname.startsWith('/guide/')) continue;
    count++;
    let path = url.pathname.replace(/\/$/, '');
    const visited = new Set();
    while (redirects.has(path) && !visited.has(path)) {
      visited.add(path);
      path = redirects.get(path);
    }
    let issue;
    if (visited.has(path)) issue = '리디렉션 순환';
    else if (!routes.has(path)) issue = '생성되지 않은 경로 ' + path;
    else if (path === hub && url.hash && !doc.getElementById(decodeURIComponent(url.hash.slice(1)))) {
      issue = '본문에 없는 위치 ' + url.hash;
    }
    if (issue) errors.push(`${hub} → ${href} (${link.textContent.trim()}) · ${issue}`);
  }
  if (!count) errors.push(`${hub} · 가이드 링크 없음`);
  return { count, errors };
}

function main() {
  const dir = fileURLToPath(new URL('../.next/', import.meta.url));
  const read = path => readFileSync(join(dir, path), 'utf8');
  const { routes } = JSON.parse(read('prerender-manifest.json'));
  const { redirects } = JSON.parse(read('routes-manifest.json'));
  const aliases = new Map(redirects.filter(r => r.source.startsWith('/guide/') && !r.has && !r.missing)
    .map(r => [r.source, r.destination]));
  const paths = new Set(Object.keys(routes));
  const hubs = [...paths].filter(path => routes[path].srcRoute === '/guide/[domain]');
  if (!hubs.length) throw new Error('검사할 분야별 가이드가 없습니다.');
  let count = 0;
  const errors = [];
  for (const hub of hubs) {
    const html = read(`server/app${hub}.html`);
    const result = checkHubLinks(html, hub, paths, aliases);
    count += result.count;
    errors.push(...result.errors);
  }
  console.log(`[가이드 링크] ${hubs.length}개 분야 · 링크 ${count}개 · 오류 ${errors.length}개`);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
