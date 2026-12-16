// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { checkHubLinks } from '../../../scripts/check-guide-links.mjs';

const hub = '/guide/industrial-accident2';
const article = '/guide/industrial-accident1/disability-benefit-grade-process';
const old = hub + '/old-link';
const routes = new Set([hub, article]);

function check(html: string, redirects: [string, string][] = []) {
  return checkHubLinks(html, hub, routes, new Map(redirects));
}

describe('빌드된 분야별 가이드 링크 검사', () => {
  it('같은 글 이름이라도 잘못된 분야 아래 생성된 주소는 차단한다', () => {
    const wrong = article.replace('accident1', 'accident2');
    const { errors } = check(`<a href="${wrong}">장해등급 판정</a>`);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain(hub + ' → ' + wrong);
    expect(errors[0]).toContain('장해등급 판정');
  });

  it('다른 분야의 실제 글과 같은 페이지 안의 지원 안내를 허용한다', () => {
    const result = check(`<a href="${article}?from=guide">다른 분야</a>
      <a href="#support">지원 안내</a><div id="support">상담 기관</div>
      <a href="/diagnosis/industrial-accident2">무료진단</a>`);
    expect(result).toEqual({ count: 2, errors: [] });
  });

  it('이동할 본문 위치가 없으면 실패한다', () => {
    expect(check('<a href="#missing">지원 안내</a>').errors[0]).toContain('#missing');
  });

  it('관련 글을 접어 두어도 검사하고, 최종 목적지가 존재하는 리디렉션만 허용한다', () => {
    const html = `<details><summary>관련 글</summary><a href="${old}">기존 글</a></details>`;
    expect(check(html, [[old, article]]).errors).toEqual([]);
    expect(check(html, [[old, hub + '/missing']]).errors).toHaveLength(1);
    expect(check(html, [[old, article], [article, old]]).errors[0]).toContain('순환');
  });

  it('링크 목록이 통째로 빠진 경우도 통과시키지 않는다', () => {
    expect(check('<main>가이드</main>').errors).toHaveLength(1);
  });
});
