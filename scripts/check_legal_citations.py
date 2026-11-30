# -*- coding: utf-8 -*-
"""법률정보 품질 게이트 (2026-11-30 신설, 2차 전역 정정 후속)

두 가지 검사:
 1) scan  — 스포크/허브 소스에서 '구법 법정형·조문·시행 예정 제도를 현행처럼 쓴 문장' 패턴을 찾는다.
            규칙(RULES)은 법제처 원문을 사람이 확인한 날짜 기준으로 고정돼 있다 (scripts/legal_volatile_registry.json 의 verified_on).
 2) --verify-registry — 레지스트리의 각 조문을 법제처 OpenAPI 로 받아 expect 조각이 전부 있는지 확인한다.
            조각이 빠지면 "법이 바뀌었거나 레지스트리가 낡았다" → RULES·스포크 문구 재검토 신호.
            시행 예정 조문(expect_absent_until)이 현행본에 나타나면 "시행됨" 경고.

사용 (일일 스포크 배치):
  python -I -X utf8 scripts/check_legal_citations.py --files web/src/data/spoke/spokes-batch146-*.ts   # 새 배치만, 잔존 0 이어야 push
  python -I -X utf8 scripts/check_legal_citations.py                                                   # 전체 스캔
  python -I -X utf8 scripts/check_legal_citations.py --verify-registry                                 # 주 1회·월초: 조문 변동 감시
  --allow scripts/legal_scan_allow.txt : "경로:줄:RULE  # 사유" (검토 후 정답으로 판정한 줄)
  --strict : 경고(WARN_*)도 실패로 처리

종료코드: 발견 0 → 0, 있으면 1 (CI/푸시 체크리스트용).
"""
import re, sys, os, glob, json, argparse, collections, datetime, urllib.request, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'scripts', 'legal_volatile_registry.json')
DEFAULT_ALLOW = os.path.join(ROOT, 'scripts', 'legal_scan_allow.txt')

LABOR = re.compile(r'임금|체불|퇴직금|수당|금품|휴업|사업주|사용자|노동')
LABOR_EXCL = re.compile(r'스토킹|성폭력|정보통신망|정통망|남녀고용|괴롭힘|76조의3|제65조|제72조|성매매|청소년|산업안전|최저임금|고용보험|채용절차|파견|기간제|묵과')
NET = re.compile(r'정보통신망|정통망')
OLDNOTE = re.compile(r'당시 법 기준|구 제|개정 전|종전|그 전 행위|구 형법|구법')

def ctx(l, m, b=200, a=200):
    return l[max(0, m.start() - b):m.end() + a]

# (rule, 설명, 현행 근거, fn(line, domain) -> bool)
RULES = [
    ('STALE_LSA109', '임금·퇴직금·수당 체불 벌칙을 근로기준법 제109조로 인용 — 현행 제107조①(5년/5천만, 2026-10-08 시행)', '근로기준법 제107조',
     lambda l, d: any(not re.search(r'민법|국세징수법|민사소송법|1109조', ctx(l, m)) and not LABOR_EXCL.search(ctx(l, m, 250, 250)) and not OLDNOTE.search(ctx(l, m, 120, 120))
                      for m in re.finditer(r'(근로기준법|근기법)[^.]{0,30}?제?\s?109조|제109조', l))),
    ('STALE_WAGE_PENALTY', '노동 문맥의 "3년 이하 징역/3천만원" 체불 벌칙 — 현행 5년/5천만(근기법 107조①·퇴직급여법 43조)', '근로기준법 제107조① / 퇴직급여법 제43조',
     lambda l, d: any(LABOR.search(ctx(l, m, 250, 120)) and not LABOR_EXCL.search(ctx(l, m, 250, 120)) and not OLDNOTE.search(ctx(l, m, 200, 60))
                      for m in re.finditer(r'3년 이하의? 징역[^.]{0,20}3(천|,000|000)만\s?원', l))),
    ('STALE_RPA44', '퇴직금 미지급 벌칙을 퇴직급여법 제44조로 인용 — 현행 제43조(5년/5천만, 2026-09-18 시행)', '근로자퇴직급여 보장법 제43조',
     lambda l, d: any(not re.search(r'퇴직연금사업자', ctx(l, m, 150, 150)) and not OLDNOTE.search(ctx(l, m, 150, 150))
                      for m in re.finditer(r'퇴직급여[^.]{0,40}?제?\s?44조', l))),
    ('WRONG_RETALIATION', '임금체불 신고 보복(근기법 104조②)을 109조/107조/5년으로 인용 — 정답 제110조(2년/2천만)', '근로기준법 제110조',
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
                      and not re.search(r'업무상|356조|횡령|배임', ctx(l, m, 200, 60)) and not OLDNOTE.search(ctx(l, m, 200, 60))
                      for m in re.finditer(r'10년 이하의? 징역(이나|,| 또는)[^.]{0,30}2(천|,000|000)만\s?원', l))),
    ('PENDING_STALKING_ORDER', '스토킹 피해자보호명령(17조의6, 2027-04-22 시행 예정)을 현행 제도처럼 안내', '스토킹처벌법 제17조의6',
     lambda l, d: d == 'stalking' and '피해자보호명령' in l and not re.search(r'시행 예정|시행예정|2027', l)),
    # 경고: 숫자가 들어간 벌칙·기한 문장에 근거 조문이 없음 (새 배치에서 '출처 없는 수치' 를 잡기 위한 약한 규칙)
    ('WARN_PENALTY_NO_ARTICLE', '벌칙 수치가 있는데 같은 문장 안에 "제n조" 근거가 없음 — 조문 명시 권장', '',
     lambda l, d: any(not re.search(r'제\s?\d+조|조에 따라|조 위반', ctx(l, m, 220, 80)) for m in re.finditer(r'\d+년 이하의? 징역[^.]{0,25}\d[\d,]*\s?(천|백)?만\s?원 이하의? 벌금', l))),
]

def scan_file(path, allow, strict):
    out = []
    try:
        lines = open(path, encoding='utf8').read().split('\n')
    except Exception as e:
        return [('READ_ERROR', path, 0, str(e))]
    cur = None
    for i, l in enumerate(lines, 1):
        dm = re.search(r"domain:\s*'([^']+)'", l)
        if dm:
            cur = dm.group(1)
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
                out.append((rid, path, i, l.strip()[:200]))
    return out

def load_allow(p):
    allow = set()
    if p and os.path.exists(p):
        for raw in open(p, encoding='utf8'):
            raw = raw.split('#', 1)[0].strip()
            if not raw:
                continue
            fp, ln, rid = raw.rsplit(':', 2)
            allow.add((fp.replace(os.sep, '/'), int(ln), rid))
    return allow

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
    print('registry entries:', len(reg['entries']), '| problems:', problems, '| manual_checks:', len(reg.get('manual_checks', [])))
    for m in reg.get('manual_checks', []):
        print('  [수동] %s — 확인일 %s, 재확인 %s' % (m['topic'], m.get('verified_on', '-'), m.get('recheck', '-')))
    return problems

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--files', nargs='*')
    ap.add_argument('--allow', default=DEFAULT_ALLOW)
    ap.add_argument('--strict', action='store_true')
    ap.add_argument('--verify-registry', action='store_true')
    ap.add_argument('--json')
    a = ap.parse_args()
    if a.verify_registry:
        sys.exit(1 if verify_registry() else 0)
    allow = load_allow(a.allow)
    files = a.files or sorted(glob.glob(os.path.join(ROOT, 'web/src/data/spoke/*.ts'))) + [os.path.join(ROOT, 'web/src/data/rich-hub-guides.ts')]
    files = [os.path.relpath(f, ROOT).replace(os.sep, '/') if os.path.isabs(f) else f.replace(os.sep, '/') for f in files]
    os.chdir(ROOT)
    findings = []
    for f in files:
        findings += scan_file(f, allow, a.strict)
    by = collections.Counter(r[0] for r in findings)
    for rid, p, i, s in findings:
        print('%s\t%s:%d\t%s' % (rid, p, i, s))
    print('---')
    print('files scanned:', len(files), '| findings:', len(findings), dict(by))
    if a.json:
        json.dump([dict(rule=r, file=p, line=i, snippet=s) for r, p, i, s in findings], open(a.json, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    hard = [r for r in findings if not r[0].startswith('WARN_')]
    sys.exit(1 if (hard or (a.strict and findings)) else 0)

if __name__ == '__main__':
    main()
