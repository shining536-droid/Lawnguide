import { DOMAINS } from './domains-client';

// React 효과보다 먼저 실행한다. 과거 공유 링크의 답변이나 검색어가 자동 page_view,
// 브라우저 방문 기록, 다음 화면의 referrer에 남지 않도록 진단 주소부터 정리한다.
export function analyticsBootstrap(id: string) {
  const fields = JSON.stringify(DOMAINS.map(d => d.id));
  return `window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
(function () {
  var config = {};
  var path = location.pathname;
  if (path === '/chat' || path === '/diagnosis' || path.startsWith('/diagnosis/')) {
    var params = new URLSearchParams(location.search);
    var field = params.get('domain');
    var clean = path;
    if (path === '/chat' && ${fields}.includes(field) && params.getAll('domain').length === 1) {
      clean += '?domain=' + field;
    }
    if (clean !== path + location.search + location.hash) {
      try {
        history.replaceState(history.state, '', clean);
      } catch {
        config.page_location = location.origin + clean;
      }
    }
  }
  if (document.referrer) {
    try {
      var ref = new URL(document.referrer);
      config.page_referrer = ref.origin + (ref.origin === location.origin ? ref.pathname : '/');
    } catch {
      config.page_referrer = '';
    }
  }
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(id)}, config);
})();`;
}
