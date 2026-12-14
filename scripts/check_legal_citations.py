# -*- coding: utf-8 -*-
"""법률정보 품질 게이트 (2026-11-30 신설, 2026-12-01 범위 확장)

검사 대상 (기본 전체 스캔)
  - 스포크 web/src/data/spoke/*.ts, 허브 web/src/data/rich-hub-guides.ts
  - 생성된 절차 데이터 web/src/data/procedure-data-generated.ts  (스포크 절차블록 + /chat)
  - /chat 결과 데이터 domains/chat-config/*.json, /diagnosis 결과 데이터 domains/*/results.json·branches.json·questions.json
  - 법률정보 카드·FAQ 가 들어 있는 컴포넌트·페이지 web/src/components/*.tsx, web/src/app/**/*.tsx
  - 생성 에이전트가 읽는 검증 KB 뷰 kb/*/legal_facts_current.json, kb/*/amounts_current.json
  (kb/ 원본 legal_facts.json·amounts.json·normalized_units.json·cases.json 은 역사적 수치 보관용이라 스캔하지 않는다)

세 단계
  0) selftest   — scripts/legal_regression_cases.json 의 구법 문장(must_flag)이 전부 잡히고 정답 문장(must_pass)이 안 잡히는지. 실패 시 즉시 exit 2
  1) overrides  — scripts/legal_overrides.py check: KB 원본 from 문자열 존재·*_current.json 최신·procedure-data-generated.ts 재생성 여부
  2) scan       — RULES 의 '구법 법정형·조문·시행 예정 제도를 현행처럼 쓴 문장' 패턴. 규칙은 법제처 원문을 사람이 확인한 날짜 기준
                  (scripts/legal_volatile_registry.json entries[].verified_on). 잔존 0 이어야 통과
  --verify-registry — 레지스트리의 각 조문을 법제처 OpenAPI 현행본(eflaw)으로 받아 expect 조각을 재대조 (주 1회)

사용
  python -I -X utf8 scripts/check_legal_citations.py --files web/src/data/spoke/spokes-batch146-*.ts   # 새 배치만
  python -I -X utf8 scripts/check_legal_citations.py                                                   # 전체 (web/next.config.js 가 next build 때 자동 실행 → 실패 시 빌드 차단)
  python -I -X utf8 scripts/check_legal_citations.py --verify-registry
  --allow scripts/legal_scan_allow.txt : "경로:줄:RULE  # 사유" (검토 후 정답으로 판정한 줄; JSON 은 줄 대신 '@json.path' 식별자)
  --strict : 경고(WARN_*)도 실패로 처리   --no-selftest / --no-overrides : 해당 단계 생략   --json 경로 : 결과 저장

종료코드: 0 통과 / 1 발견 있음 / 2 selftest 실패(규칙 회귀)
"""
import re, sys, os, glob, json, argparse, collections, datetime, urllib.request, urllib.parse, importlib.util

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'scripts', 'legal_volatile_registry.json')
DEFAULT_ALLOW = os.path.join(ROOT, 'scripts', 'legal_scan_allow.txt')
REGRESSION = os.path.join(ROOT, 'scripts', 'legal_regression_cases.json')

LABOR = re.compile(r'임금|체불|퇴직금|수당|금품|휴업|사업주|사용자|고용주|노동')
LABOR_EXCL = re.compile(r'스토킹|성폭력|정보통신망|정통망|남녀고용|괴롭힘|76조의3|제65조|제72조|성매매|청소년|산업안전|최저임금|고용보험|채용절차|파견|기간제|묵과'
                        r'|임금채권보장법|대지급금|퇴직연금사업자|운용관리|계약체결|가입자 보호조치|제33조|제27조제4항')
NET = re.compile(r'정보통신망|정통망')
OLDNOTE = re.compile(r'당시 법 기준|구 제|개정 전|종전|그 전 행위|이전 행위|구 형법|구법|행위시법|구 [가-힣ㆍ\s]{1,24}법|applied_until|old_law')
URL_RE = re.compile(r'https?://[^\s"\'<>)]+')
CASE_CTX = re.compile(r'원심|대법원|헌법재판소|판시|공소사실|선고|위헌')   # 판례 설명 안의 적용 조문은 행위시법이므로 제외
# JSON 을 객체 단위로 검사할 때 건너뛰는 키 (override 메타데이터·출처·상태 필드)
JSON_SKIP_KEYS = {'legal_override', '_overrides', '_generated', '_registry', '_legal_status_legend', '_rule', 'legal_status', 'legal_note', 'source_pages', 'source_page', 'source_urls', 'url', 'sources'}

def ctx(l, m, b=200, a=200):
    return l[max(0, m.start() - b):m.end() + a]

# (rule, 설명, 현행 근거, fn(line, domain) -> bool)
RULES = [
    ('STALE_LSA109', '임금·퇴직금·수당 체불 벌칙을 근로기준법 제109조로 인용 — 현행 제107조①(5년/5천만, 2026-10-08 시행)', '근로기준법 제107조',
     lambda l, d: any(not re.search(r'민법|국세징수법|민사소송법|1109조|시행규칙', ctx(l, m)) and not LABOR_EXCL.search(ctx(l, m, 250, 250)) and not OLDNOTE.search(ctx(l, m, 120, 120))
                      for m in re.finditer(r'(근로기준법|근기법)[^.]{0,30}?제?\s?109조|제109조', l))),
    ('STALE_WAGE_PENALTY', '노동 문맥의 "3년 이하 징역/3천만원" 체불 벌칙 — 현행 5년/5천만(근기법 107조①·퇴직급여법 43조)', '근로기준법 제107조① / 퇴직급여법 제43조',
     lambda l, d: any(LABOR.search(ctx(l, m, 250, 120)) and not LABOR_EXCL.search(ctx(l, m, 250, 120)) and not OLDNOTE.search(ctx(l, m, 200, 60))
                      for m in re.finditer(r'3년 이하의? 징역[^.]{0,20}3(천|,000|000)만\s?원', l))),
    ('STALE_RPA44', '퇴직금·퇴직연금 미지급 벌칙을 퇴직급여법 제44조로 인용 — 현행 제43조(5년/5천만, 2026-09-18 시행). 44조는 퇴직연금사업자 벌칙만 남음', '근로자퇴직급여 보장법 제43조',
     lambda l, d: any(not re.search(r'퇴직연금사업자|운용관리|계약체결|가입자 보호조치|제33조|제27조제4항', ctx(l, m, 150, 150)) and not OLDNOTE.search(ctx(l, m, 150, 150))
                      for m in re.finditer(r'퇴직급여\s?보장법[^.]{0,40}?제?\s?44조|퇴직급여[^.]{0,40}?제?\s?44조', l))),
    ('WRONG_RETALIATION', '임금체불 신고 보복(근기법 104조)을 109조/107조/5년으로 인용 — 정답 제110조(2년/2천만)', '근로기준법 제110조',
     lambda l, d: any(not re.search(r'괴롭힘|76조의3|성희롱|육아|남녀고용', ctx(l, m, 200, 100))
                      for m in re.finditer(r'(신고|진정|통보)[^.]{0,40}이유로[^.]{0,60}(109조|107조|5년 이하|3년 이하)', l))),
    ('STALE_IC70_2', '정보통신망법 70조②(거짓 사실) 벌금 5천만 — 현행 7천만(2026-07-07 시행)', '정보통신망법 제70조②',
     lambda l, d: any(NET.search(ctx(l, m, 400, 200)) and re.search(r'70조|거짓|허위|7년', ctx(l, m, 200, 60))
                      and not re.search(r'7(천|,000|000)만|성폭력|카메라|촬영|스토킹|흉기|사기|347', ctx(l, m, 200, 200)) and not OLDNOTE.search(ctx(l, m, 200, 200))
                      for m in re.finditer(r'5(천|,000|000)만\s?원', l))),
    ('WRONG_IC70_1', '정보통신망법 70조①(사실 적시) 벌금 2천만 — 정답 3천만', '정보통신망법 제70조①',
     lambda l, d: any(NET.search(ctx(l, m, 300, 50)) for m in re.finditer(r'70조\s?(제\s?1항|①|1항)[^.<]{0,80}?2(천|,000|000)만|제1항[^.<]{0,60}?3년 이하[^.<]{0,20}2(천|,000|000)만', l))),
    ('STALE_FRAUD_347', '사기죄 법정형 10년/2천만 — 현행 20년/5천만(2025-12-23 개정·시행 형법 347조)', '형법 제347조',
     lambda l, d: any(not (re.search(r'공갈|350조', ctx(l, m, 200, 60)) and not re.search(r'사기|347', ctx(l, m, 200, 60)))
                      and not re.search(r'업무상|356조|횡령|배임|무고|156조|강제추행|298조', ctx(l, m, 200, 60)) and not OLDNOTE.search(ctx(l, m, 200, 60))
                      for m in re.finditer(r'10년 이하의? 징역(이나|,| 또는)[^.]{0,30}2(천|,000|000)만\s?원', l))),
    ('PENDING_STALKING_ORDER', '스토킹 피해자보호명령(17조의6, 2027-04-22 시행 예정)을 현행 제도처럼 안내 — 현재 경로는 긴급응급조치(4조)·잠정조치(9조)', '스토킹처벌법 제17조의6',
     lambda l, d: '피해자보호명령' in l and (d == 'stalking' or '스토킹' in l)
                  and not re.search(r'가정폭력|가폭|가정보호|55조의2|가정구성원', l) and not re.search(r'시행 예정|시행예정|2027', l)),
    ('STALE_SVA14_2', '허위영상물(딥페이크) 14조의2 ①② 5년/5천만 — 현행 7년/5천만(2024-10-16 시행)', '성폭력처벌법 제14조의2',
     lambda l, d: any(re.search(r'14조의2|허위영상물|딥페이크|합성', ctx(l, m, 250, 60)) and not re.search(r'소지ㆍ구입|소지·구입|소지하거나|시청한|저장한', ctx(l, m, 60, 0)) and not OLDNOTE.search(ctx(l, m, 200, 60))
                      for m in re.finditer(r'5년 이하의? 징역(이나|,| 또는)[^.]{0,20}5(천|,000|000)만\s?원', l))),
    ('STALE_DUI_REPEAT', '음주운전 재범(2회 이상)을 "2년 이상 5년 이하/1천만~2천만" 일괄 규정으로 안내 — 2023-04-04부터 148조의2① 농도별(측정거부 1~6년/500만~3천만, 0.2%↑ 2~6년/1천만~3천만, 0.03~0.2% 1~5년/500만~2천만)', '도로교통법 제148조의2①',
     lambda l, d: any(re.search(r'2회 이상|재범|다시 (음주|위반)|두 번째', ctx(l, m, 200, 20)) and not OLDNOTE.search(ctx(l, m, 200, 60))
                      for m in re.finditer(r'2년 이상 5년 이하의? 징역[^.]{0,40}2(천|,000|000)만\s?원', l))),
    ('WRONG_DUI_REFUSAL_PARA', '음주측정거부를 도로교통법 148조의2 제1항으로 인용 — 현행 제2항(1~5년/500만~2천만; 제1항은 10년 내 재위반)', '도로교통법 제148조의2②',
     lambda l, d: any(not re.search(r'반복|재범|다시|전력|2회|10년', ctx(l, m, 60, 60)) and not CASE_CTX.search(ctx(l, m, 300, 300)) and not OLDNOTE.search(ctx(l, m, 120, 60))
                      for m in re.finditer(r'148조의2\s?제?\s?1항[^.]{0,20}(측정\s?거부|측정에 응하지)|(측정\s?거부|측정에 응하지)[^.]{0,30}148조의2\s?제?\s?1항', l))),
    # 경고: 숫자가 들어간 벌칙·기한 문장에 근거 조문이 없음 (새 배치에서 '출처 없는 수치' 를 잡기 위한 약한 규칙)
    ('WARN_PENALTY_NO_ARTICLE', '벌칙 수치가 있는데 같은 문장 안에 "제n조" 근거가 없음 — 조문 명시 권장', '',
     lambda l, d: any(not re.search(r'제\s?\d+조|조에 따라|조 위반', ctx(l, m, 220, 80)) for m in re.finditer(r'\d+년 이하의? 징역[^.]{0,25}\d[\d,]*\s?(천|백)?만\s?원 이하의? 벌금', l))),
]
RULE_BY_ID = {r[0]: r for r in RULES}
DOMAIN_RE = re.compile(r"""["']?domain["']?\s*:\s*["']([a-z0-9-]+)["']""")


def path_domain(path):
    m = re.search(r'(?:^|/)(?:domains|kb)/([a-z0-9-]+)/', path)
    if m and m.group(1) != 'chat-config':
        return m.group(1)
    return None


def scan_lines(lines, allow, strict, path='<text>', start_domain=None, ids=None):
    """ids: 각 줄의 식별자(기본 1부터 줄번호; JSON 은 '@json.path'). 허용목록은 (path, id, rule) 로 대조."""
    out = []
    cur = start_domain
    for idx, raw in enumerate(lines):
        i = ids[idx] if ids else idx + 1
        dm = DOMAIN_RE.search(raw)
        if dm:
            cur = dm.group(1)
        l = URL_RE.sub('URL', raw)   # 법제처 출처 링크 안의 조문 번호는 문장이 아님
        for rid, desc, basis, fn in RULES:
            if rid.startswith('WARN_') and not strict:
                continue
            if (path, i, rid) in allow or (path, i, '*') in allow:
                continue
            try:
                hit = fn(l, cur)
            except Exception:
                hit = False
            if hit:
                out.append((rid, path, i, raw.strip()[:200]))
    return out


def _json_units(obj, path, out):
    """JSON 을 '문자열을 가진 객체' 단위로 묶는다 — 한 항목(amounts item·fact·result)의 문맥이 한 줄로 검사되도록."""
    if isinstance(obj, dict):
        strs = []
        for k, v in obj.items():
            if k in JSON_SKIP_KEYS:
                continue
            if isinstance(v, str):
                strs.append(v)
            elif isinstance(v, list) and v and all(isinstance(x, str) for x in v):
                strs.extend(v)
            else:
                _json_units(v, '%s.%s' % (path, k) if path else k, out)
        if strs:
            out.append((path or '$', ' | '.join(strs)))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            _json_units(v, '%s[%d]' % (path, i), out)


def scan_file(path, allow, strict):
    try:
        text = open(path, encoding='utf8').read()
    except Exception as e:
        return [('READ_ERROR', path, 0, str(e))]
    if path.endswith('.json'):
        try:
            obj = json.loads(text)
        except Exception as e:
            return [('JSON_ERROR', path, 0, str(e))]
        units = []
        _json_units(obj, '', units)
        dom = path_domain(path) or (obj.get('domain') if isinstance(obj, dict) and isinstance(obj.get('domain'), str) else None)
        return scan_lines([u[1] for u in units], allow, strict, path, dom, ids=['@' + u[0] for u in units])
    return scan_lines(text.split('\n'), allow, strict, path, path_domain(path))


def load_allow(p):
    allow = set()
    if p and os.path.exists(p):
        for raw in open(p, encoding='utf8'):
            raw = raw.split('#', 1)[0].strip()
            if not raw:
                continue
            fp, ln, rid = raw.rsplit(':', 2)
            allow.add((fp.replace(os.sep, '/'), int(ln) if ln.isdigit() else ln, rid))   # JSON 은 '@json.path' 식별자
    return allow


def default_files():
    g = lambda p, r=False: sorted(glob.glob(os.path.join(ROOT, p), recursive=r))
    files = g('web/src/data/spoke/*.ts') + [os.path.join(ROOT, 'web/src/data/rich-hub-guides.ts'), os.path.join(ROOT, 'web/src/data/procedure-data-generated.ts')]
    # 정정 본문과 판례 해설도 실제 가이드에 표시되는 법률정보다.
    files += g('web/src/data/guide-evidence.json') + g('web/src/data/reviewed-*.json')
    files += g('web/src/data/guide-series/*.json')
    files += g('domains/**/*.json', True)
    files += g('kb/*/legal_facts_current.json') + g('kb/*/amounts_current.json')
    files += g('web/src/components/*.tsx') + g('web/src/app/**/*.tsx', True)
    return [f for f in files if os.path.exists(f)]


# ---------------------------------------------------------------- selftest (회귀)
def selftest(verbose=True):
    cases = json.load(open(REGRESSION, encoding='utf8'))
    fails = []
    for c in cases['must_flag']:
        hits = {r[0] for r in scan_lines([c['text']], set(), False, '<R:%s>' % c['id'], c.get('domain'))}
        if c['rule'] not in hits:
            fails.append('MUST_FLAG %s(%s) 규칙 %s 가 잡지 못함 (잡힌 것: %s)' % (c['id'], c.get('found_in', ''), c['rule'], sorted(hits)))
    for c in cases['must_pass']:
        hits = {r[0] for r in scan_lines([c['text']], set(), False, '<P:%s>' % c['id'], c.get('domain'))}
        if hits:
            fails.append('MUST_PASS %s(%s) 가 잘못 잡힘: %s' % (c['id'], c.get('why', ''), sorted(hits)))
    if verbose:
        for f in fails:
            print('SELFTEST_FAIL', f)
        print('selftest: %d must_flag / %d must_pass → %s' % (len(cases['must_flag']), len(cases['must_pass']), 'OK' if not fails else '%d FAIL' % len(fails)))
    return fails


def overrides_check():
    spec = importlib.util.spec_from_file_location('legal_overrides', os.path.join(ROOT, 'scripts', 'legal_overrides.py'))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod.check(verbose=True)


# ---------------------------------------------------------------- 법제처 재대조
def _get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(req, timeout=60).read().decode('utf8', 'replace')

_CUR = {}
def current_version(LM):
    """lawSearch(target=eflaw) 에서 '현행' 버전의 (MST, 시행일자) 를 찾는다.
    target=law 기본 응답은 공포된 개정문을 합쳐 보여줘서 시행 예정 조문이 현행처럼 섞인다(스토킹 17조의6, 도로교통법 2027본)."""
    if LM in _CUR:
        return _CUR[LM]
    q = urllib.parse.urlencode({'OC': 'lawnguide2026', 'target': 'eflaw', 'type': 'XML', 'query': LM, 'display': 100})
    t = _get('https://www.law.go.kr/DRF/lawSearch.do?' + q)
    best = None
    for m in re.finditer(r'<law id="\d+">(.*?)</law>', t, re.S):
        b = m.group(1)
        g = lambda k: (re.search('<' + k + '>(.*?)</' + k + '>', b, re.S) or [None, ''])[1]
        nm = re.sub(r'<!\[CDATA\[|\]\]>', '', g('법령명한글')).strip()
        if nm == LM and g('현행연혁코드') == '현행':
            best = (g('법령일련번호'), g('시행일자'))
    _CUR[LM] = best
    return best

def api(LM, JO):
    cur = current_version(LM)
    if cur:
        q = urllib.parse.urlencode({'OC': 'lawnguide2026', 'target': 'eflaw', 'type': 'XML', 'MST': cur[0], 'efYd': cur[1], 'JO': JO})
    else:
        q = urllib.parse.urlencode({'OC': 'lawnguide2026', 'target': 'law', 'type': 'XML', 'LM': LM, 'JO': JO})
    return _get('https://www.law.go.kr/DRF/lawService.do?' + q)

def verify_registry():
    reg = json.load(open(REG, encoding='utf8'))
    today = datetime.date.today().isoformat()
    problems = 0
    for e in reg['entries']:
        try:
            x = api(e['LM'], e['JO'])
        except Exception as ex:
            print('API_ERROR', e['id'], ex); problems += 1; continue
        body = ' '.join(re.findall(r'<(?:조문내용|항내용|호내용)><!\[CDATA\[(.*?)\]\]>', x, re.S))
        body = re.sub(r'\s+', ' ', body)
        eff = (re.search(r'<시행일자>(\d{8})</시행일자>', x) or [None, ''])[1]
        effd = '%s-%s-%s' % (eff[:4], eff[4:6], eff[6:]) if eff else ''
        tag = 'OK'
        if 'expect_absent_until' in e:
            if body.strip() and effd <= today:
                tag = 'NOW_IN_FORCE'; problems += 1
            elif body.strip():
                tag = 'PENDING(%s)' % effd
        else:
            miss = [f for f in e.get('expect', []) if f.replace(' ', '') not in body.replace(' ', '')]
            bad = [f for f in e.get('forbid', []) if f.replace(' ', '') in body.replace(' ', '')]
            if not body.strip():
                tag = 'EMPTY_RESPONSE'; problems += 1
            elif miss or bad:
                tag = 'MISMATCH missing=%s forbidden=%s' % (miss, bad); problems += 1
            if effd and effd > today:
                tag += ' | 응답본 시행일 %s 가 미래(시행 예정본) — eflaw로 현행본 재확인 필요' % effd
        print('%-20s %-32s 응답시행일 %s  %s' % (e['id'], e['law'][:16], effd, tag))
    print('---')
    print('registry entries:', len(reg['entries']), '| overrides:', len(reg.get('overrides', [])), '| problems:', problems, '| manual_checks:', len(reg.get('manual_checks', [])))
    for m in reg.get('manual_checks', []):
        print('  [수동] %s — 확인일 %s, 재확인 %s' % (m['topic'], m.get('verified_on', '-'), m.get('recheck', '-')))
    return problems


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--files', nargs='*')
    ap.add_argument('--allow', default=DEFAULT_ALLOW)
    ap.add_argument('--strict', action='store_true')
    ap.add_argument('--verify-registry', action='store_true')
    ap.add_argument('--no-selftest', action='store_true')
    ap.add_argument('--no-overrides', action='store_true')
    ap.add_argument('--json')
    a = ap.parse_args()
    if a.verify_registry:
        sys.exit(1 if verify_registry() else 0)
    os.chdir(ROOT)
    if not a.no_selftest and selftest():
        print('규칙 회귀 — scripts/legal_regression_cases.json 과 RULES 를 맞춘 뒤 다시 실행')
        sys.exit(2)
    allow = load_allow(a.allow)
    files = a.files or default_files()
    files = [os.path.relpath(f, ROOT).replace(os.sep, '/') if os.path.isabs(f) else f.replace(os.sep, '/') for f in files]
    findings = []
    if not a.no_overrides and not a.files:
        findings += [('OVERRIDE_CHECK', 'scripts/legal_volatile_registry.json', 0, p) for p in overrides_check()]
    for f in files:
        findings += scan_file(f, allow, a.strict)
    by = collections.Counter(r[0] for r in findings)
    for rid, p, i, s in findings:
        print('%s\t%s:%s\t%s' % (rid, p, i, s))
    print('---')
    print('files scanned:', len(files), '| findings:', len(findings), dict(by))
    if a.json:
        json.dump([dict(rule=r, file=p, line=i, snippet=s) for r, p, i, s in findings], open(a.json, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    hard = [r for r in findings if not r[0].startswith('WARN_')]
    sys.exit(1 if (hard or (a.strict and findings)) else 0)

if __name__ == '__main__':
    main()
