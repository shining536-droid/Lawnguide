# -*- coding: utf-8 -*-
"""SEO Release Guard (2026-12-01, 3단계 체질개선)

목적: 2026-05 중순 대규모 SEO 작업 뒤 유입 급락 같은 사태를 '배포 전에' 잡는다.
      배포 전(빌드 산출물)·배포 후(프로덕션 HTTP) 스냅샷을 기준선(seo/baseline.json)과 비교해,
      검색에 영향을 줄 수 있는 예기치 못한 변경이면 실패(exit 1)한다. 승인된 대규모 변경은
      scripts/seo_guard_policy.json 의 approvals 에 사유·범위·기한을 적어 통과시키고, 통과 후 `accept` 로 새 기준선을 기록한다.

재사용: verify_routes.py(라우트 무결성)·check_legal_citations.py(법률정보)는 그대로 두고, 이 스크립트는 그 다음 단계(산출물 비교)만 맡는다.

명령
  snapshot  --mode static [--build web/.next] --out seo/snapshots/<label>.json      # 빌드 산출 HTML·sitemap 에서 (빠름, 네트워크 없음)
  snapshot  --mode http --base https://www.lawnguide.co.kr --out ... [--all-status]  # 프로덕션에서 (키 페이지 상세 + sitemap; --all-status 면 전체 URL HEAD)
  compare   --baseline seo/baseline.json --current <snap.json> [--report seo/reports/x.md]   # 규칙 평가, 승인 반영, exit 0/1
  gate      [--build web/.next]      # = static snapshot → compare(baseline) → seo/reports/gate_<ts>.md.  push 체크리스트 7단계
  accept    --current <snap.json> --reason "..."   # 비교 통과한 스냅샷을 새 기준선으로 (seo/BASELINE_HISTORY.md 에 기록)
  selftest  [--baseline seo/baseline.json]       # 가드 자체 회귀: 기준선을 변조해 14개 규칙이 FAIL 을 내는지
  postdeploy --base https://www.lawnguide.co.kr    # 배포 후: http snapshot → 기준선(=방금 accept 한 빌드) 과 비교 (status·canonical·noindex·GA4 중심)

검사 항목(규칙 id)
  URL_REMOVED            기준선 sitemap 에 있던 URL 이 사라짐                       FAIL(승인 가능)
  URL_ADDED              새 URL (정상적인 신규 배치)                                 INFO, policy.max_added 초과 시 WARN
  STATUS_REGRESSION      200 이던 페이지가 404/5xx/파일 없음                         FAIL
  CANONICAL_CHANGED      canonical 변경                                             FAIL(승인 가능)
  NOINDEX_ADDED          robots noindex 가 새로 생김                                 FAIL(승인 가능)
  ROBOTS_CHANGED         robots meta 변경                                           WARN
  META_CHANGED           title/description/H1 변경 — 건수가 policy.max_meta_changes 초과 시 FAIL(승인 가능), 이하 WARN 목록
  LASTMOD_MASS           lastmod 바뀐 URL 수 > policy.max_lastmod_changes           FAIL(승인 가능)
  LASTMOD_BACKWARD       lastmod 가 과거로 이동(재설정)                              FAIL
  LASTMOD_FUTURE         lastmod 가 오늘(KST) 이후                                   FAIL
  LASTMOD_WITHOUT_CONTENT lastmod 는 바뀌었는데 핵심 HTML 해시는 그대로              FAIL(승인 가능) — '날짜만 갱신' 방지
  CONTENT_WITHOUT_LASTMOD 핵심 HTML 은 바뀌었는데 lastmod 그대로                     WARN(정보; 공용 컴포넌트 스타일 변경 등은 정상)
  JSONLD_DATE_MISMATCH   JSON-LD dateModified ≠ sitemap lastmod                     FAIL
  KEY_CORE_CHANGED       키 페이지(핵심 50+우선 270+허브) 핵심 HTML 변경 수 > policy.max_key_core_changes  FAIL(승인 가능)
  KEY_LINKS_LOST         키 페이지 내부링크 수가 절반 이하로 급감, 또는 교차 링크(허브·타도메인·진단) 절반 넘게 소실  FAIL / 일부 소실 WARN
  GA4_MISSING            키 페이지에 GA4 태그 없음                                   FAIL
  DIAGNOSIS_BROKEN       /diagnosis/{domain} 에 선택지 버튼이 없음(진단 기능 깨짐)     FAIL
  SITEMAP_SHRUNK         sitemap URL 수가 policy.max_sitemap_shrink_pct 이상 감소      FAIL(승인 가능)

승인(policy.approvals[]): {"id", "reason", "rules": [...], "url_prefix": ["/guide/wage/"] | ["*"], "until": "YYYY-MM-DD", "max": {rule: n}}
  - rules 에 든 규칙의 finding 이 url_prefix 에 맞고 until 이전이면 'approved' 로 내려간다(보고서에는 남는다).
  - 승인은 '예상한 변경' 에만 쓴다. 승인 없이 통과시키려고 policy 숫자를 올리지 않는다.
"""
import os, re, sys, json, glob, html, hashlib, argparse, datetime, collections, urllib.request, urllib.parse, concurrent.futures

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_URL = 'https://www.lawnguide.co.kr'
SEO_DIR = os.path.join(ROOT, 'seo')
BASELINE = os.path.join(SEO_DIR, 'baseline.json')
HISTORY = os.path.join(SEO_DIR, 'BASELINE_HISTORY.md')
POLICY = os.path.join(ROOT, 'scripts', 'seo_guard_policy.json')
GA4_ID = 'G-DVMXWW15NR'

def kst_today():
    return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()

def rel(p):
    return os.path.relpath(p, ROOT).replace(os.sep, '/')

# ---------------------------------------------------------------- 키 페이지 집합
def key_paths():
    """핵심 50(analysis/.../core50_selection.csv) + 우선 스포크(web/src/data/priority-urls.ts) + 허브 + 홈/진단/chat."""
    keys = set(['/', '/guide', '/chat'])
    try:
        import csv
        for r in csv.DictReader(open(os.path.join(ROOT, 'analysis/overhaul_phase1_20261130/core50_selection.csv'), encoding='utf-8-sig')):
            keys.add('/guide/%s/%s' % (r['domain'], r['slug']))
    except Exception:
        pass
    try:
        t = open(os.path.join(ROOT, 'web/src/data/priority-urls.ts'), encoding='utf8').read()
        for d, s in re.findall(r"domain:\s*'([^']+)',\s*slug:\s*'([^']+)'", t):
            keys.add('/guide/%s/%s' % (d, s))
        for h in re.findall(r"^\s*'([a-z0-9-]+)',\s*$", t.split('PRIORITY_SPOKES')[0], re.M):
            keys.add('/guide/' + h)
    except Exception:
        pass
    try:
        t = open(os.path.join(ROOT, 'web/src/lib/domains-client.ts'), encoding='utf8').read()
        for d in re.findall(r"\{\s*id:\s*'([a-z0-9-]+)'", t):
            keys.add('/guide/' + d); keys.add('/diagnosis/' + d)
    except Exception:
        pass
    return keys

def redirects():
    t = open(os.path.join(ROOT, 'web/next.config.js'), encoding='utf8').read()
    return dict(re.findall(r"source:\s*'([^']+)',\s*destination:\s*'([^']+)'", t))

# ---------------------------------------------------------------- HTML 파싱
BUILD_ID = re.compile(r'/_next/static/[A-Za-z0-9_-]+/')
def parse_html(h, path):
    g = lambda pat: (re.search(pat, h, re.S) or [None, None])[1]
    title = g(r'<title>(.*?)</title>')
    desc = g(r'<meta name="description" content="([^"]*)"')
    canon = g(r'<link rel="canonical" href="([^"]*)"')
    robots = g(r'<meta name="robots" content="([^"]*)"')
    h1 = re.sub(r'<[^>]+>', '', g(r'<h1[^>]*>(.*?)</h1>') or '')
    ld = g(r'<script type="application/ld\+json">(\{.*?"@type":"Article".*?\})</script>')
    dp = dm = None
    if ld:
        dp = (re.search(r'"datePublished":"([^"]+)"', ld) or [None, None])[1]
        dm = (re.search(r'"dateModified":"([^"]+)"', ld) or [None, None])[1]
    links = sorted(set(re.findall(r'href="(/(?:guide|diagnosis|chat)[^"#?]*)"', h)))
    own_domain = path.split('/')[2] if path.startswith('/guide/') and path.count('/') >= 2 and len(path.split('/')) > 2 and path.split('/')[2] else None   # 스포크·허브 모두 자기 도메인
    # 키 페이지 목록용 '주요 내부링크' = 허브·다른 도메인·진단·chat 링크 (같은 도메인 형제 스포크 수백 개는 links_n/links_hash 로만 추적)
    cross = [l for l in links if not (own_domain and l.startswith('/guide/%s/' % own_domain))]
    main = g(r'<main[^>]*>(.*)</main>') or h
    core = re.sub(r'<script.*?</script>', '', main, flags=re.S)
    core = BUILD_ID.sub('/_next/static/BUILDID/', core)
    core = re.sub(r'\s+', ' ', core)
    core_hash = hashlib.sha1(core.encode('utf8')).hexdigest()[:16]
    rec = {
        'title': html.unescape(title) if title else None, 'desc': html.unescape(desc) if desc else None,
        'canonical': canon, 'robots': robots, 'noindex': bool(robots and 'noindex' in robots.lower()),
        'h1': html.unescape(h1).strip() or None, 'datePublished': dp, 'dateModified': dm,
        'links_n': len(links), 'links_hash': hashlib.sha1('\n'.join(links).encode('utf8')).hexdigest()[:12],
        'core': core_hash, 'ga4': GA4_ID in h,
    }
    if path.startswith('/diagnosis/'):
        rec['options'] = len(re.findall(r'<button', main))
    exp = BASE_URL + ('' if path == '/' else path)
    if canon == exp:
        rec['canonical'] = True   # 기대값과 같으면 True 로 압축 (다르면 문자열 그대로 → 비교에서 변경 감지)
    return rec, cross

def compact(rec):
    """비-키 페이지: title/desc/h1 원문 대신 짧은 해시만 보관(비교는 동일성만 보므로 충분). 스냅샷 크기 절감."""
    for k in ('title', 'desc', 'h1'):
        if rec.get(k):
            rec[k] = '#' + hashlib.sha1(rec[k].encode('utf8')).hexdigest()[:10]
    return rec

def url_to_path(u):
    return urllib.parse.urlparse(u).path.rstrip('/') or '/'

# ---------------------------------------------------------------- snapshot (static)
def snapshot_static(build_dir):
    app = os.path.join(build_dir, 'server', 'app')
    sm_body = open(os.path.join(app, 'sitemap.xml.body'), encoding='utf8').read()
    sitemap = dict((url_to_path(u), lm) for u, lm in re.findall(r'<loc>(.*?)</loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})', sm_body))
    keys = key_paths()
    pages, keylinks = {}, {}
    paths = set(sitemap) | keys
    for p in sorted(paths):
        f = os.path.join(app, 'index.html') if p == '/' else os.path.join(app, p.strip('/') + '.html')
        if p == '/chat':   # 동적 라우트 — 산출 HTML 없음. 라우트 존재만 확인
            pages[p] = {'status': 200 if os.path.exists(os.path.join(app, 'chat', 'page.js')) else 404, 'dynamic': True}
            continue
        if not os.path.exists(f):
            pages[p] = {'status': 404}
            continue
        rec, links = parse_html(open(f, encoding='utf8', errors='replace').read(), p)
        rec['status'] = 200
        if p in keys:
            keylinks[p] = links
        else:
            compact(rec)
        pages[p] = rec
    return {'meta': {'mode': 'static', 'build': rel(build_dir), 'taken': datetime.datetime.now().isoformat(timespec='seconds'), 'commit': git_head(), 'kst_date': kst_today()},
            'sitemap': sitemap, 'pages': pages, 'keylinks': keylinks, 'keys': sorted(keys), 'redirects': redirects()}

# ---------------------------------------------------------------- snapshot (http)
def _fetch(url, method='GET'):
    req = urllib.request.Request(url, method=method, headers={'User-Agent': 'LawnGuide-ReleaseGuard/1.0', 'Cache-Control': 'no-cache'})
    try:
        r = urllib.request.urlopen(req, timeout=40)
        return r.status, r.headers, (r.read().decode('utf8', 'replace') if method == 'GET' else '')
    except urllib.error.HTTPError as e:
        return e.code, e.headers, ''
    except Exception as e:
        return 0, {}, str(e)

class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None
_opener = urllib.request.build_opener(_NoRedirect)

def _status_noredirect(url):
    req = urllib.request.Request(url, method='HEAD', headers={'User-Agent': 'LawnGuide-ReleaseGuard/1.0'})
    try:
        r = _opener.open(req, timeout=30); return r.status, r.headers.get('Location')
    except urllib.error.HTTPError as e:
        return e.code, e.headers.get('Location')
    except Exception:
        return 0, None

def snapshot_http(base, all_status=False, workers=8):
    st, _, body = _fetch(base + '/sitemap.xml')
    if st != 200:
        raise SystemExit('sitemap.xml 응답 %s' % st)
    sitemap = dict((url_to_path(u), lm) for u, lm in re.findall(r'<loc>(.*?)</loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})', body))
    keys = key_paths()
    pages, keylinks = {}, {}
    def do_key(p):
        st, hdr, h = _fetch(base + p)
        if st != 200:
            return p, {'status': st}, []
        rec, links = parse_html(h, p); rec['status'] = 200
        return p, rec, links
    with concurrent.futures.ThreadPoolExecutor(workers) as ex:
        for p, rec, links in ex.map(do_key, sorted(keys)):
            pages[p] = rec; keylinks[p] = links
    if all_status:
        rest = [p for p in sitemap if p not in pages]
        with concurrent.futures.ThreadPoolExecutor(workers) as ex:
            for p, (st, loc) in zip(rest, ex.map(lambda p: _status_noredirect(base + p), rest)):
                pages[p] = {'status': st, **({'location': loc} if loc else {})}
    return {'meta': {'mode': 'http', 'base': base, 'all_status': all_status, 'taken': datetime.datetime.now().isoformat(timespec='seconds'), 'commit': git_head(), 'kst_date': kst_today()},
            'sitemap': sitemap, 'pages': pages, 'keylinks': keylinks, 'keys': sorted(keys), 'redirects': redirects()}

def git_head():
    try:
        import subprocess
        return subprocess.check_output(['git', 'rev-parse', '--short', 'HEAD'], cwd=ROOT).decode().strip()
    except Exception:
        return None

# ---------------------------------------------------------------- compare
def load_policy():
    if os.path.exists(POLICY):
        return json.load(open(POLICY, encoding='utf8'))
    return {'max_added': 200, 'max_meta_changes': 20, 'max_lastmod_changes': 50, 'max_key_core_changes': 30, 'max_sitemap_shrink_pct': 1.0, 'approvals': []}

def approved(policy, rule, path, today, batch=None):
    for a in policy.get('approvals', []):
        if rule not in a.get('rules', []):
            continue
        if a.get('until') and today > a['until']:
            continue
        if 'exact_lastmod' in a:
            # Match the full release as a unit. Never fall through to prefix matching.
            if (rule == 'LASTMOD_MASS' and batch and a.get('until')
                    and path in batch and batch == a['exact_lastmod']):
                return a['id']
            continue
        pref = a.get('url_prefix', ['*'])
        if '*' in pref or any(path.startswith(x) for x in pref) or path == '(global)':
            return a['id']
    return None

def compare(base, cur, policy=None):
    policy = policy or load_policy()
    today = cur['meta'].get('kst_date') or kst_today()
    batch = None
    F = []   # (severity, rule, path, detail)
    def add(sev, rule, path, detail=''):
        ap = approved(policy, rule, path, today, batch)
        F.append({'sev': 'approved' if ap else sev, 'rule': rule, 'path': path, 'detail': detail, 'approval': ap})
    bs, cs = base['sitemap'], cur['sitemap']
    removed = sorted(set(bs) - set(cs)); added = sorted(set(cs) - set(bs))
    for p in removed:
        add('FAIL', 'URL_REMOVED', p, 'baseline lastmod %s' % bs[p])
    if added:
        add('WARN' if len(added) > policy['max_added'] else 'INFO', 'URL_ADDED', '(global)', '%d new URLs (max_added %d): %s%s' % (len(added), policy['max_added'], ', '.join(added[:5]), ' …' if len(added) > 5 else ''))
    if bs and len(cs) < len(bs) * (1 - policy['max_sitemap_shrink_pct'] / 100):
        add('FAIL', 'SITEMAP_SHRUNK', '(global)', '%d → %d' % (len(bs), len(cs)))
    # 페이지별
    bp, cp = base['pages'], cur['pages']
    meta_changes, lastmod_changes, lm_without, content_without, key_core = [], [], [], [], []
    keys = set(cur.get('keys', []))
    for p in sorted(set(bp) | set(cp)):
        b, c = bp.get(p), cp.get(p)
        if b and c and b.get('status') == 200 and c.get('status') not in (200, 301):
            if p in removed and c.get('status') in (301, 308):
                continue
            add('FAIL', 'STATUS_REGRESSION', p, '%s → %s' % (b.get('status'), c.get('status')))
            continue
        if not (b and c) or c.get('status') != 200 or b.get('status') != 200 or c.get('dynamic') or b.get('dynamic'):   # /chat 같은 동적 라우트는 정적 스냅샷에 HTML 이 없어 비교 불가(존재만 확인)
            continue
        if b.get('canonical') != c.get('canonical'):
            add('FAIL', 'CANONICAL_CHANGED', p, '%s → %s' % (b.get('canonical'), c.get('canonical')))
        if c.get('noindex') and not b.get('noindex'):
            add('FAIL', 'NOINDEX_ADDED', p, c.get('robots'))
        elif b.get('robots') != c.get('robots'):
            add('WARN', 'ROBOTS_CHANGED', p, '%s → %s' % (b.get('robots'), c.get('robots')))
        ch = [k for k in ('title', 'desc', 'h1') if b.get(k) != c.get(k)]
        if ch:
            meta_changes.append((p, ch))
        lb, lc = bs.get(p), cs.get(p)
        if lb and lc and lb != lc:
            lastmod_changes.append(p)
            if lc < lb:
                add('FAIL', 'LASTMOD_BACKWARD', p, '%s → %s' % (lb, lc))
            if b.get('core') == c.get('core'):
                lm_without.append(p)
        elif lb and lc and b.get('core') != c.get('core'):
            content_without.append(p)
        if lc and lc > today:
            add('FAIL', 'LASTMOD_FUTURE', p, '%s > %s' % (lc, today))
        if c.get('dateModified') and lc and c['dateModified'] != lc:
            add('FAIL', 'JSONLD_DATE_MISMATCH', p, 'json-ld %s vs sitemap %s' % (c['dateModified'], lc))
        if p in keys:
            if b.get('core') != c.get('core'):
                key_core.append(p)
            if c.get('ga4') is False:
                add('FAIL', 'GA4_MISSING', p)
            if p.startswith('/diagnosis/') and (c.get('options') or 0) < 2:
                add('FAIL', 'DIAGNOSIS_BROKEN', p, 'buttons=%s' % c.get('options'))
            if b.get('links_n') and c.get('links_n') is not None and c['links_n'] < b['links_n'] * 0.5:
                add('FAIL', 'KEY_LINKS_LOST', p, 'internal links %d → %d' % (b['links_n'], c['links_n']))
            bl, cl = set(base.get('keylinks', {}).get(p, [])), set(cur.get('keylinks', {}).get(p, []))
            lost = bl - cl
            if bl and len(lost) > len(bl) / 2:
                add('FAIL', 'KEY_LINKS_LOST', p, '%d/%d lost' % (len(lost), len(bl)))
            elif lost:
                add('WARN', 'KEY_LINKS_LOST', p, '%d/%d lost: %s' % (len(lost), len(bl), ', '.join(sorted(lost)[:3])))
    # 집계 규칙
    for p, ch in meta_changes:
        add('FAIL' if len(meta_changes) > policy['max_meta_changes'] else 'WARN', 'META_CHANGED', p, ','.join(ch))
    if len(lastmod_changes) > policy['max_lastmod_changes']:
        if not (added or removed or lm_without or content_without):
            batch = {p: [bs[p], cs[p], bp[p].get('core'), cp[p].get('core')]
                     for p in lastmod_changes}
        for p in lastmod_changes:
            add('FAIL', 'LASTMOD_MASS', p, '%s → %s' % (bs[p], cs[p]))
    for p in lm_without:
        add('FAIL', 'LASTMOD_WITHOUT_CONTENT', p, 'lastmod %s→%s, core unchanged' % (bs[p], cs[p]))
    for p in content_without:
        add('WARN', 'CONTENT_WITHOUT_LASTMOD', p, 'core changed, lastmod %s' % cs[p])
    if len(key_core) > policy['max_key_core_changes']:
        for p in key_core:
            add('FAIL', 'KEY_CORE_CHANGED', p)
    else:
        for p in key_core:
            add('INFO', 'KEY_CORE_CHANGED', p)
    summary = {
        'baseline': base['meta'], 'current': cur['meta'], 'urls_base': len(bs), 'urls_cur': len(cs), 'removed': len(removed), 'added': len(added),
        'meta_changes': len(meta_changes), 'lastmod_changes': len(lastmod_changes), 'lastmod_without_content': len(lm_without),
        'content_without_lastmod': len(content_without), 'key_pages': len(keys), 'key_core_changed': len(key_core),
        'by_rule': dict(collections.Counter('%s:%s' % (f['sev'], f['rule']) for f in F)),
    }
    return summary, F

def write_report(path, summary, findings):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    fails = [f for f in findings if f['sev'] == 'FAIL']
    lines = ['# SEO Release Guard 보고서', '', '- 결과: **%s**' % ('FAIL (%d)' % len(fails) if fails else 'PASS'),
             '- 기준선: %s' % json.dumps(summary['baseline'], ensure_ascii=False), '- 현재: %s' % json.dumps(summary['current'], ensure_ascii=False),
             '- URL %d → %d (삭제 %d, 추가 %d) | 메타 변경 %d | lastmod 변경 %d (내용 없이 날짜만 %d, 내용만 %d) | 키 페이지 %d 중 핵심HTML 변경 %d' % (
                 summary['urls_base'], summary['urls_cur'], summary['removed'], summary['added'], summary['meta_changes'], summary['lastmod_changes'],
                 summary['lastmod_without_content'], summary['content_without_lastmod'], summary['key_pages'], summary['key_core_changed']),
             '- 규칙별: %s' % json.dumps(summary['by_rule'], ensure_ascii=False), '']
    for sev in ('FAIL', 'approved', 'WARN', 'INFO'):
        grp = [f for f in findings if f['sev'] == sev]
        if not grp:
            continue
        lines.append('## %s (%d)' % (sev, len(grp)))
        byrule = collections.defaultdict(list)
        for f in grp:
            byrule[f['rule']].append(f)
        for rule, fs in byrule.items():
            lines.append('### %s (%d)' % (rule, len(fs)))
            for f in fs[:60]:
                lines.append('- `%s` %s%s' % (f['path'], f['detail'], (' [승인 %s]' % f['approval']) if f['approval'] else ''))
            if len(fs) > 60:
                lines.append('- … %d more' % (len(fs) - 60))
        lines.append('')
    open(path, 'w', encoding='utf8').write('\n'.join(lines))
    return path

# ---------------------------------------------------------------- commands
def cmd_snapshot(a):
    snap = snapshot_static(os.path.join(ROOT, a.build)) if a.mode == 'static' else snapshot_http(a.base, a.all_status)
    out = a.out or os.path.join(SEO_DIR, 'snapshots', '%s_%s.json' % (a.mode, datetime.datetime.now().strftime('%Y%m%d_%H%M%S')))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump(snap, open(out, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print('snapshot → %s | sitemap %d | pages %d | keys %d' % (rel(out), len(snap['sitemap']), len(snap['pages']), len(snap['keys'])))
    return out

def cmd_compare(a, base_path=None, cur_path=None, report=None):
    base = json.load(open(base_path or a.baseline, encoding='utf8'))
    cur = json.load(open(cur_path or a.current, encoding='utf8'))
    summary, F = compare(base, cur)
    rp = write_report(report or a.report or os.path.join(SEO_DIR, 'reports', 'compare_%s.md' % datetime.datetime.now().strftime('%Y%m%d_%H%M%S')), summary, F)
    fails = [f for f in F if f['sev'] == 'FAIL']
    print('URL %d→%d 삭제 %d 추가 %d | 메타변경 %d | lastmod 변경 %d(날짜만 %d) | 키 핵심변경 %d | 승인 %d | FAIL %d | WARN %d → %s' % (
        summary['urls_base'], summary['urls_cur'], summary['removed'], summary['added'], summary['meta_changes'], summary['lastmod_changes'],
        summary['lastmod_without_content'], summary['key_core_changed'], sum(1 for f in F if f['sev'] == 'approved'), len(fails), sum(1 for f in F if f['sev'] == 'WARN'), rel(rp)))
    for f in fails[:15]:
        print('  FAIL %-24s %s %s' % (f['rule'], f['path'], f['detail'][:80]))
    return 1 if fails else 0

def cmd_gate(a):
    if not os.path.exists(BASELINE):
        print('기준선 없음 — 먼저 `snapshot --mode static` 후 `accept --reason "초기 기준선"`'); return 2
    a.mode, a.out, a.build = 'static', os.path.join(SEO_DIR, 'snapshots', 'gate_latest.json'), a.build
    snap = cmd_snapshot(a)
    return cmd_compare(a, BASELINE, snap, os.path.join(SEO_DIR, 'reports', 'gate_%s.md' % datetime.datetime.now().strftime('%Y%m%d_%H%M%S')))

def cmd_accept(a):
    cur = json.load(open(a.current, encoding='utf8'))
    prev = json.load(open(BASELINE, encoding='utf8')) if os.path.exists(BASELINE) else None
    if prev and not a.force:
        summary, F = compare(prev, cur)
        if [f for f in F if f['sev'] == 'FAIL']:
            print('현재 스냅샷이 기준선 비교에서 FAIL — 승인(policy.approvals) 을 먼저 적거나 --force(사유 필수)'); return 1
    os.makedirs(SEO_DIR, exist_ok=True)
    json.dump(cur, open(BASELINE, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    line = '| %s | %s | %s | %d | %s | %s |\n' % (kst_today(), cur['meta'].get('commit'), cur['meta'].get('mode'), len(cur['sitemap']), a.reason.replace('|', '/'), rel(a.current))
    if not os.path.exists(HISTORY):
        open(HISTORY, 'w', encoding='utf8').write('# SEO 기준선 이력\n\n승인된 대규모 변경과 그 근거. `seo_release_guard.py accept` 가 추가한다.\n\n| 날짜(KST) | 커밋 | 모드 | sitemap URL | 사유 | 스냅샷 |\n|---|---|---|---|---|---|\n')
    open(HISTORY, 'a', encoding='utf8').write(line)
    print('baseline ← %s (%d URLs) | 사유: %s' % (rel(a.current), len(cur['sitemap']), a.reason)); return 0

def cmd_postdeploy(a):
    a.mode, a.out, a.all_status = 'http', os.path.join(SEO_DIR, 'snapshots', 'postdeploy_latest.json'), a.all_status
    snap = cmd_snapshot(a)
    return cmd_compare(a, BASELINE, snap, os.path.join(SEO_DIR, 'reports', 'postdeploy_%s.md' % datetime.datetime.now().strftime('%Y%m%d_%H%M%S')))

def cmd_selftest(a):
    """기준선을 변조한 가짜 '현재' 스냅샷으로 각 규칙이 실제로 FAIL 을 내는지 확인 (가드 자체의 회귀 테스트)."""
    import copy
    base = json.load(open(a.baseline, encoding='utf8'))
    spokes = [p for p in base['sitemap'] if p.count('/') == 3 and base['pages'].get(p, {}).get('status') == 200]
    keys = [p for p in base['keys'] if p.startswith('/guide/') and p.count('/') == 3 and p in base['pages']]
    diag = [p for p in base['keys'] if p.startswith('/diagnosis/')]
    today = kst_today()
    cases = []
    def mut(name, fn, expect):
        cur = copy.deepcopy(base); cur['meta'] = dict(cur['meta'], kst_date=today); fn(cur)
        _, F = compare(base, cur, dict(load_policy(), approvals=[]))
        fired = {f['rule'] for f in F if f['sev'] == 'FAIL'}
        ok = expect in fired
        cases.append((name, expect, ok, sorted(fired)))
    p0, p1, k0, d0 = spokes[0], spokes[1], keys[0], (diag[0] if diag else None)
    mut('URL 삭제', lambda c: (c['sitemap'].pop(p0), c['pages'].pop(p0)), 'URL_REMOVED')
    mut('200→404', lambda c: c['pages'].__setitem__(p0, {'status': 404}), 'STATUS_REGRESSION')
    mut('canonical 변경', lambda c: c['pages'][p0].__setitem__('canonical', 'https://lawnguide.co.kr' + p0), 'CANONICAL_CHANGED')
    mut('noindex 추가', lambda c: (c['pages'][p0].__setitem__('robots', 'noindex'), c['pages'][p0].__setitem__('noindex', True)), 'NOINDEX_ADDED')
    mut('날짜만 갱신', lambda c: (c['sitemap'].__setitem__(p0, today), c['pages'][p0].__setitem__('dateModified', today)), 'LASTMOD_WITHOUT_CONTENT')
    mut('lastmod 과거로', lambda c: (c['sitemap'].__setitem__(p0, '2025-01-01'), c['pages'][p0].__setitem__('dateModified', '2025-01-01')), 'LASTMOD_BACKWARD')
    mut('미래 날짜', lambda c: (c['sitemap'].__setitem__(p0, '2099-01-01'), c['pages'][p0].__setitem__('dateModified', '2099-01-01'), c['pages'][p0].__setitem__('core', 'x')), 'LASTMOD_FUTURE')
    mut('JSON-LD 불일치', lambda c: c['pages'][p0].__setitem__('dateModified', '2020-01-01'), 'JSONLD_DATE_MISMATCH')
    def mass(c):
        for p in spokes[:60]:
            c['sitemap'][p] = today; c['pages'][p]['dateModified'] = today; c['pages'][p]['core'] = 'changed'
    mut('lastmod 대량(60)', mass, 'LASTMOD_MASS')
    def meta(c):
        for p in spokes[:25]:
            c['pages'][p]['title'] = 'X'
    mut('메타 대량(25)', meta, 'META_CHANGED')
    mut('GA4 누락', lambda c: c['pages'][k0].__setitem__('ga4', False), 'GA4_MISSING')
    mut('키 내부링크 소실', lambda c: c['keylinks'].__setitem__(k0, []), 'KEY_LINKS_LOST')
    if d0:
        mut('진단 버튼 없음', lambda c: c['pages'][d0].__setitem__('options', 0), 'DIAGNOSIS_BROKEN')
    def shrink(c):
        for p in spokes[:200]:
            c['sitemap'].pop(p); c['pages'].pop(p)
    mut('sitemap 축소(200)', shrink, 'SITEMAP_SHRUNK')
    bad = [c for c in cases if not c[2]]
    for name, exp, ok, fired in cases:
        print('%s %-16s expect %-24s fired %s' % ('OK ' if ok else 'FAIL', name, exp, fired))
    print('selftest: %d cases, %d failed' % (len(cases), len(bad)))
    return 1 if bad else 0

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('snapshot'); s.add_argument('--mode', choices=['static', 'http'], default='static'); s.add_argument('--build', default='web/.next'); s.add_argument('--base', default=BASE_URL); s.add_argument('--out'); s.add_argument('--all-status', action='store_true')
    c = sub.add_parser('compare'); c.add_argument('--baseline', default=BASELINE); c.add_argument('--current', required=True); c.add_argument('--report')
    g = sub.add_parser('gate'); g.add_argument('--build', default='web/.next')
    ac = sub.add_parser('accept'); ac.add_argument('--current', required=True); ac.add_argument('--reason', required=True); ac.add_argument('--force', action='store_true')
    pd = sub.add_parser('postdeploy'); pd.add_argument('--base', default=BASE_URL); pd.add_argument('--all-status', action='store_true')
    st = sub.add_parser('selftest'); st.add_argument('--baseline', default=BASELINE)
    a = ap.parse_args()
    os.chdir(ROOT)
    rc = {'snapshot': lambda: (cmd_snapshot(a), 0)[1], 'compare': lambda: cmd_compare(a), 'gate': lambda: cmd_gate(a), 'accept': lambda: cmd_accept(a), 'postdeploy': lambda: cmd_postdeploy(a), 'selftest': lambda: cmd_selftest(a)}[a.cmd]()
    sys.exit(rc)

if __name__ == '__main__':
    main()
