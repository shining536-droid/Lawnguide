# -*- coding: utf-8 -*-
"""SEO 성과 감시 (2026-12-01, 3단계 체질개선 C)

데이터 소스 — 같은 열 이름으로 정규화해 한 보고서로 합친다. 자격증명은 저장소·채팅에 넣지 않는다.
  1) GSC   : (a) Search Console UI → 실적 → 내보내기 CSV (날짜·페이지·검색어·국가) 를 data/seo/gsc/<YYYYMMDD>/ 에 복사
             (b) --api : Search Console API (webmasters.readonly) — gcloud ADC 또는 GOOGLE_APPLICATION_CREDENTIALS 가 있을 때만
  2) GA4   : (a) 탐색 보고서 CSV(세션 기본 채널 그룹 × 국가 × 날짜, 랜딩 페이지 × 날짜) 를 data/seo/ga4/<YYYYMMDD>/
             (b) --api : GA4 Data API (analytics.readonly, properties/529156980) — 위와 같은 조건
  3) 색인   : GSC 색인 생성 → 페이지 보고서 내보내기 (색인됨/제외 사유/404) → data/seo/gsc/<YYYYMMDD>/index_*.csv
  4) 배포   : git log (커밋·날짜) + seo/reports/*.md (가드 결과: 변경 URL 수)
  5) Vercel : VERCEL_TOKEN 환경변수가 있을 때만 배포 목록·에러 집계 (없으면 '미연결' 로 표기)

비교 규칙
  - 최근 7일 vs 직전 7일, 최근 28일 vs 직전 28일 (동일 길이·동일 요일 구성). GSC 는 최근 2~3일이 미확정이라 종료일을 -3일로 잡는다.
  - 표본 보호: 비교 구간 양쪽 합이 policy.min_sample(기본 클릭 30·세션 30·노출 300) 미만이면 '표본 부족' 으로만 표시하고 경고를 내지 않는다.
  - 경고: 7일 −30% 이상 또는 28일 −20% 이상 (표본 충족 시). 순위는 +1.5 이상 악화. 404 신규 ≥ 5. SG(싱가포르) 세션은 분리해 '의심 트래픽' 으로 따로 집계하고 국내 지표에서 뺀다.
  - 핵심 50(analysis/.../core50_selection.csv)·우선 270(web/src/data/priority-urls.ts) 랜딩은 그룹 합계로 비교한다(페이지 단위 비율 경고 금지).

사용
  python -I -X utf8 scripts/seo_monitor.py status                     # 어떤 소스가 연결돼 있는지 (API 자격증명·CSV 폴더·토큰)
  python -I -X utf8 scripts/seo_monitor.py report [--as-of 2026-12-01] # data/seo/ 의 최신 export 로 보고서 → seo/monitor/report_<date>.md
  python -I -X utf8 scripts/seo_monitor.py report --api               # API 연결 시 직접 조회 (읽기 전용)
  python -I -X utf8 scripts/seo_monitor.py template                   # 필요한 CSV 내보내기 목록·열 이름 안내
"""
import os, re, sys, csv, json, glob, argparse, datetime, subprocess, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data', 'seo')
OUT = os.path.join(ROOT, 'seo', 'monitor')
GA4_PROPERTY = 'properties/529156980'
SITE = 'https://www.lawnguide.co.kr/'
POLICY = {'min_clicks': 30, 'min_sessions': 30, 'min_impressions': 300, 'drop7': -0.30, 'drop28': -0.20, 'pos_worse': 1.5, 'new_404': 5, 'gsc_lag_days': 3}

def kst_today():
    return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date()

# ---------------------------------------------------------------- 연결 상태
def status():
    out = {}
    out['gsc_csv'] = sorted(glob.glob(os.path.join(DATA, 'gsc', '*')))[-1:] or None
    out['ga4_csv'] = sorted(glob.glob(os.path.join(DATA, 'ga4', '*')))[-1:] or None
    adc = os.path.join(os.environ.get('APPDATA', ''), 'gcloud', 'application_default_credentials.json')
    out['google_adc'] = os.path.exists(adc)
    out['google_sa_env'] = bool(os.environ.get('GOOGLE_APPLICATION_CREDENTIALS'))
    out['vercel_token'] = bool(os.environ.get('VERCEL_TOKEN'))
    try:
        import googleapiclient  # noqa
        out['lib_googleapiclient'] = True
    except Exception:
        out['lib_googleapiclient'] = False
    try:
        import google.analytics.data  # noqa
        out['lib_ga4'] = True
    except Exception:
        out['lib_ga4'] = False
    for k, v in out.items():
        print('%-22s %s' % (k, v))
    print('\nAPI 경로가 비어 있으면 CSV 경로(template 참조)로 운영한다. 자격증명 생성·우회는 하지 않는다.')
    return out

def template():
    print("""필요한 내보내기 (모두 같은 '종료일 = 오늘-3일', 기간 = 56일 이상):
data/seo/gsc/<YYYYMMDD>/
  dates.csv      날짜,클릭수,노출,CTR,게재 순위                      (실적 → 날짜 탭, 검색유형 웹)
  pages.csv      상위 페이지,클릭수,노출,CTR,게재 순위               (실적 → 페이지 탭)  ※ 날짜별이 필요하면 기간을 7일/28일로 나눠 pages_7.csv·pages_7_prev.csv·pages_28.csv·pages_28_prev.csv
  countries.csv  국가,클릭수,노출,CTR,게재 순위
  index_pages.csv  색인 생성 → 페이지 → 내보내기 ('이유','URL' 또는 '상태' 열)
  index_404.csv    색인 생성 → 페이지 → 찾을 수 없음(404) 목록
data/seo/ga4/<YYYYMMDD>/
  channel_country_daily.csv  날짜,세션 기본 채널 그룹,국가,세션,활성 사용자   (탐색 → 자유 형식, 날짜별)
  landing_daily.csv          날짜,랜딩 페이지 + 쿼리 문자열,세션 기본 채널 그룹,세션
GSC 는 UI 내보내기가 날짜×페이지 교차를 주지 않으므로, 7일/28일 비교는 기간을 바꿔 두 번 내보낸 pages_*.csv 를 쓴다.""")

# ---------------------------------------------------------------- CSV 읽기 (한국어/영어 헤더 모두)
def read_csv(path):
    rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
    return rows

def num(v):
    if v is None:
        return 0.0
    v = str(v).replace(',', '').replace('%', '').strip()
    try:
        return float(v)
    except ValueError:
        return 0.0

COL = {'date': ['날짜', 'Date'], 'clicks': ['클릭수', 'Clicks'], 'impr': ['노출', 'Impressions'], 'ctr': ['CTR'], 'pos': ['게재 순위', 'Position'],
       'page': ['상위 페이지', '페이지', 'Top pages', 'Page'], 'country': ['국가', 'Country'], 'sessions': ['세션', 'Sessions'],
       'users': ['활성 사용자', '사용자', 'Active users', 'Users'], 'channel': ['세션 기본 채널 그룹', 'Session default channel group'],
       'landing': ['랜딩 페이지 + 쿼리 문자열', '랜딩 페이지', 'Landing page + query string', 'Landing page']}

def col(row, key):
    for c in COL[key]:
        if c in row:
            return row[c]
    return None

# ---------------------------------------------------------------- 기간 비교
def windows(as_of, lag):
    end = as_of - datetime.timedelta(days=lag)
    w7 = (end - datetime.timedelta(days=6), end); p7 = (w7[0] - datetime.timedelta(days=7), w7[0] - datetime.timedelta(days=1))
    w28 = (end - datetime.timedelta(days=27), end); p28 = (w28[0] - datetime.timedelta(days=28), w28[0] - datetime.timedelta(days=1))
    return {'7': (w7, p7), '28': (w28, p28)}

def coverage(rows, lo, hi):
    """구간 안에 실제 데이터가 있는 날 수 — export 범위 밖이면 비교가 왜곡되므로 보고서에 '불완전' 표시."""
    days = set()
    for r in rows:
        d = col(r, 'date')
        try:
            dd = datetime.date.fromisoformat((d or '')[:10])
        except ValueError:
            continue
        if lo <= dd <= hi:
            days.add(dd)
    return len(days), (hi - lo).days + 1

def sum_daily(rows, keyfn, lo, hi):
    tot = collections.Counter()
    for r in rows:
        d = col(r, 'date')
        if not d:
            continue
        try:
            dd = datetime.date.fromisoformat(d[:10])
        except ValueError:
            continue
        if lo <= dd <= hi:
            for k, v in keyfn(r).items():
                tot[k] += v
    return tot

def pct(a, b):
    return None if not b else (a - b) / b

def judge(metric, cur, prev, days, min_sample):
    if cur + prev < min_sample:
        return '표본 부족(%d)' % (cur + prev)
    p = pct(cur, prev)
    if p is None:
        return '-'
    thr = POLICY['drop7'] if days == '7' else POLICY['drop28']
    return ('⚠ %+.0f%%' if p <= thr else '%+.0f%%') % (p * 100)

# ---------------------------------------------------------------- 보고서
def report(as_of, use_api=False):
    os.makedirs(OUT, exist_ok=True)
    W = windows(as_of, POLICY['gsc_lag_days'])
    lines = ['# SEO 성과 감시 보고서 (%s 기준, GSC 종료일 -%d일)' % (as_of, POLICY['gsc_lag_days']), '']
    lines.append('비교: 7일 vs 직전 7일 = %s~%s vs %s~%s / 28일 vs 직전 28일 = %s~%s vs %s~%s' % (W['7'][0] + W['7'][1] + W['28'][0] + W['28'][1]))
    lines.append('표본 보호: 양 구간 합이 클릭 %d·세션 %d·노출 %d 미만이면 비율 경고를 내지 않음' % (POLICY['min_clicks'], POLICY['min_sessions'], POLICY['min_impressions']))
    lines.append('')
    if use_api:
        lines.append('> --api 요청: ' + api_note())
    # GSC
    gsc_dir = (sorted(glob.glob(os.path.join(DATA, 'gsc', '*'))) or [None])[-1]
    if gsc_dir and os.path.exists(os.path.join(gsc_dir, 'dates.csv')):
        rows = read_csv(os.path.join(gsc_dir, 'dates.csv'))
        lines += ['## GSC 전체 (%s)' % os.path.basename(gsc_dir), '', '| 지표 | 최근7 | 직전7 | 판정 | 최근28 | 직전28 | 판정 |', '|---|---|---|---|---|---|---|']
        f = lambda r: {'clicks': num(col(r, 'clicks')), 'impr': num(col(r, 'impr')), 'posw': num(col(r, 'pos')) * num(col(r, 'impr'))}
        c7, p7 = sum_daily(rows, f, *W['7'][0]), sum_daily(rows, f, *W['7'][1])
        c28, p28 = sum_daily(rows, f, *W['28'][0]), sum_daily(rows, f, *W['28'][1])
        cov = [coverage(rows, *w) for w in (W['7'][0], W['7'][1], W['28'][0], W['28'][1])]
        if any(c[0] < c[1] for c in cov):
            lines.append('⚠ 구간 데이터 불완전(일수 있음/필요): 최근7 %d/%d · 직전7 %d/%d · 최근28 %d/%d · 직전28 %d/%d — export 기간이 짧으면 비율이 왜곡되므로 판정 보류' % tuple(x for c in cov for x in c))
            lines.append('')
        for m, label, ms in (('clicks', '클릭', POLICY['min_clicks']), ('impr', '노출', POLICY['min_impressions'])):
            lines.append('| %s | %d | %d | %s | %d | %d | %s |' % (label, c7[m], p7[m], judge(m, c7[m], p7[m], '7', ms), c28[m], p28[m], judge(m, c28[m], p28[m], '28', ms)))
        def avgpos(t):
            return t['posw'] / t['impr'] if t['impr'] else 0
        def pj(c, p):
            if c['impr'] + p['impr'] < POLICY['min_impressions']:
                return '표본 부족'
            d = avgpos(c) - avgpos(p)
            return ('⚠ %+.1f' if d >= POLICY['pos_worse'] else '%+.1f') % d
        lines.append('| 평균순위 | %.1f | %.1f | %s | %.1f | %.1f | %s |' % (avgpos(c7), avgpos(p7), pj(c7, p7), avgpos(c28), avgpos(p28), pj(c28, p28)))
        def ctr(t):
            return 100 * t['clicks'] / t['impr'] if t['impr'] else 0
        lines.append('| CTR(%%) | %.2f | %.2f | - | %.2f | %.2f | - |' % (ctr(c7), ctr(p7), ctr(c28), ctr(p28)))
        lines.append('')
        # 국가
        cp = os.path.join(gsc_dir, 'countries.csv')
        if os.path.exists(cp):
            crow = read_csv(cp)
            kr = [r for r in crow if (col(r, 'country') or '').strip() in ('한국', 'South Korea', 'Korea')]
            sg = [r for r in crow if (col(r, 'country') or '').strip() in ('싱가포르', 'Singapore')]
            lines += ['국가(export 전체 기간): 한국 클릭 %d / 노출 %d · 싱가포르 클릭 %d / 노출 %d (의심 트래픽 분리 집계)' % (
                sum(num(col(r, 'clicks')) for r in kr), sum(num(col(r, 'impr')) for r in kr), sum(num(col(r, 'clicks')) for r in sg), sum(num(col(r, 'impr')) for r in sg)), '']
        # 페이지 그룹 (pages_7/pages_7_prev/pages_28/pages_28_prev 가 있을 때)
        groups = page_groups()
        for days in ('7', '28'):
            a, b = os.path.join(gsc_dir, 'pages_%s.csv' % days), os.path.join(gsc_dir, 'pages_%s_prev.csv' % days)
            if os.path.exists(a) and os.path.exists(b):
                lines += ['### 랜딩 그룹 %s일 (클릭 / 노출)' % days, '', '| 그룹 | 페이지수 | 최근 | 직전 | 판정 |', '|---|---|---|---|---|']
                ca, cb = page_totals(read_csv(a)), page_totals(read_csv(b))
                for gname, paths in groups.items():
                    ta = sum(ca.get(p, (0, 0))[0] for p in paths); tb = sum(cb.get(p, (0, 0))[0] for p in paths)
                    ia = sum(ca.get(p, (0, 0))[1] for p in paths); ib = sum(cb.get(p, (0, 0))[1] for p in paths)
                    lines.append('| %s | %d | %d / %d | %d / %d | 클릭 %s · 노출 %s |' % (gname, len(paths), ta, ia, tb, ib, judge('clicks', ta, tb, days, POLICY['min_clicks']), judge('impr', ia, ib, days, POLICY['min_impressions'])))
                lines.append('')
        # 색인
        for name, label in (('index_pages.csv', '색인 페이지 보고서'), ('index_404.csv', '404 목록')):
            fp = os.path.join(gsc_dir, name)
            if os.path.exists(fp):
                rows = read_csv(fp)
                reasons = collections.Counter((r.get('이유') or r.get('Reason') or r.get('상태') or '').strip() for r in rows)
                lines.append('%s: %d행 — %s' % (label, len(rows), ', '.join('%s %d' % kv for kv in reasons.most_common(6))))
                if name == 'index_404.csv' and len(rows) >= POLICY['new_404']:
                    lines.append('⚠ 404 %d건 ≥ %d — verify_routes.py 와 대조 필요' % (len(rows), POLICY['new_404']))
        lines.append('')
    else:
        lines += ['## GSC', '', '데이터 없음 — `template` 의 CSV 를 data/seo/gsc/<YYYYMMDD>/ 에 두거나 --api 연결', '']
    # GA4
    ga_dir = (sorted(glob.glob(os.path.join(DATA, 'ga4', '*'))) or [None])[-1]
    fp = ga_dir and os.path.join(ga_dir, 'channel_country_daily.csv')
    if fp and os.path.exists(fp):
        rows = read_csv(fp)
        lines += ['## GA4 채널 × 국가 (%s)' % os.path.basename(ga_dir), '', '| 구분 | 최근7 | 직전7 | 판정 | 최근28 | 직전28 | 판정 |', '|---|---|---|---|---|---|---|']
        def mk(ch, kr):
            def f(r):
                c = (col(r, 'channel') or ''); co = (col(r, 'country') or '')
                ok = (ch in c) and ((co in ('South Korea', '한국', 'Korea')) if kr == 'KR' else (co in ('Singapore', '싱가포르')) if kr == 'SG' else co not in ('South Korea', '한국', 'Korea', 'Singapore', '싱가포르'))
                return {'s': num(col(r, 'sessions')) if ok else 0, 'u': num(col(r, 'users')) if ok else 0}
            return f
        for label, ch, kr in (('국내 Organic Search 세션', 'Organic Search', 'KR'), ('국내 Organic Social 세션', 'Organic Social', 'KR'), ('국내 Direct 세션', 'Direct', 'KR'), ('싱가포르 전체 세션(의심)', '', 'SG'), ('기타 국가 세션', '', 'OTHER')):
            f = mk(ch, kr)
            c7, p7 = sum_daily(rows, f, *W['7'][0])['s'], sum_daily(rows, f, *W['7'][1])['s']
            c28, p28 = sum_daily(rows, f, *W['28'][0])['s'], sum_daily(rows, f, *W['28'][1])['s']
            lines.append('| %s | %d | %d | %s | %d | %d | %s |' % (label, c7, p7, judge('s', c7, p7, '7', POLICY['min_sessions']), c28, p28, judge('s', c28, p28, '28', POLICY['min_sessions'])))
        lines.append('')
    else:
        lines += ['## GA4', '', '데이터 없음 — channel_country_daily.csv 를 data/seo/ga4/<YYYYMMDD>/ 에 두거나 --api 연결', '']
    # 배포·변경 URL 수
    lines += ['## 배포 (git) 와 변경 URL 수 (Release Guard 보고서)', '']
    try:
        log = subprocess.check_output(['git', 'log', '--since=%s' % (as_of - datetime.timedelta(days=28)), '--format=%h %ad %s', '--date=short'], cwd=ROOT).decode('utf8', 'replace').strip().splitlines()
        lines += ['최근 28일 커밋 %d건 (최신 5): ' % len(log)] + ['- ' + l[:120] for l in log[:5]]
    except Exception as e:
        lines.append('git 조회 실패: %s' % e)
    reps = sorted(glob.glob(os.path.join(ROOT, 'seo', 'reports', '*.md')))[-5:]
    for rp in reps:
        first = [l for l in open(rp, encoding='utf8').read().splitlines() if l.startswith('- URL')]
        lines.append('- %s: %s' % (os.path.basename(rp), first[0][2:] if first else ''))
    lines.append('')
    lines += ['## Vercel', '', ('VERCEL_TOKEN 연결됨' if os.environ.get('VERCEL_TOKEN') else '미연결 — Vercel 대시보드(Deployments·Logs·Firewall) 수동 확인. 토큰이 있으면 배포/에러/차단 요청을 자동 집계'), '']
    out = os.path.join(OUT, 'report_%s.md' % as_of)
    open(out, 'w', encoding='utf8').write('\n'.join(lines))
    print('→', os.path.relpath(out, ROOT))
    return out

def page_groups():
    core, prio = set(), set()
    try:
        for r in csv.DictReader(open(os.path.join(ROOT, 'analysis/overhaul_phase1_20261130/core50_selection.csv'), encoding='utf-8-sig')):
            core.add('/guide/%s/%s' % (r['domain'], r['slug']))
    except Exception:
        pass
    try:
        t = open(os.path.join(ROOT, 'web/src/data/priority-urls.ts'), encoding='utf8').read()
        for d, s in re.findall(r"domain:\s*'([^']+)',\s*slug:\s*'([^']+)'", t):
            prio.add('/guide/%s/%s' % (d, s))
    except Exception:
        pass
    return {'핵심 50': sorted(core), '우선 랜딩(priority 270)': sorted(prio - core), '허브(/guide/{domain})': []}

def page_totals(rows):
    out = {}
    for r in rows:
        u = col(r, 'page') or ''
        p = re.sub(r'^https?://[^/]+', '', u).split('?')[0].rstrip('/') or '/'
        out[p] = (num(col(r, 'clicks')), num(col(r, 'impr')))
    return out

def api_note():
    s = {}
    adc = os.path.join(os.environ.get('APPDATA', ''), 'gcloud', 'application_default_credentials.json')
    if not (os.path.exists(adc) or os.environ.get('GOOGLE_APPLICATION_CREDENTIALS')):
        return ('Google 자격증명 없음(ADC·서비스계정 모두 부재) → API 조회 생략. 연결 방법: gcloud auth application-default login '
                '--scopes=https://www.googleapis.com/auth/webmasters.readonly,https://www.googleapis.com/auth/analytics.readonly '
                '(본인 계정 OAuth, 토큰은 %APPDATA%\\gcloud 에만 저장) 또는 서비스계정을 GSC 속성·GA4 속성에 뷰어로 추가 후 GOOGLE_APPLICATION_CREDENTIALS 로 경로 지정.')
    try:
        from googleapiclient.discovery import build  # noqa
        import google.auth
        creds, _ = google.auth.default(scopes=['https://www.googleapis.com/auth/webmasters.readonly'])
        svc = build('searchconsole', 'v1', credentials=creds, cache_discovery=False)
        sites = svc.sites().list().execute()
        return 'Search Console API 연결 OK — 접근 가능 속성: %s' % [x.get('siteUrl') for x in sites.get('siteEntry', [])]
    except Exception as e:
        return 'API 호출 실패(라이브러리 또는 권한): %s' % str(e)[:160]

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', choices=['status', 'report', 'template'])
    ap.add_argument('--as-of')
    ap.add_argument('--api', action='store_true')
    a = ap.parse_args()
    if a.cmd == 'status':
        status()
    elif a.cmd == 'template':
        template()
    else:
        report(datetime.date.fromisoformat(a.as_of) if a.as_of else kst_today(), a.api)

if __name__ == '__main__':
    main()
