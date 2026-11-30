# -*- coding: utf-8 -*-
"""구법 법정형·조문 잔존 스캐너 (2차 전역 정정, 2026-11-30).

사용:
  python -I -X utf8 analysis/overhaul_phase2_20261130/scripts/scan_legal.py            # 전체 스포크 + 허브
  python -I -X utf8 ... scan_legal.py --files web/src/data/spoke/wage.ts ...           # 지정 파일만
  python -I -X utf8 ... scan_legal.py --allow analysis/overhaul_phase2_20261130/allow.txt
      allow.txt: "파일경로:줄번호:RULE  # 사유" 한 줄씩 (검토 후 '유지'로 판정한 줄)
  python -I -X utf8 ... scan_legal.py --json out.json

종료코드: 잔존 0 → 0, 있으면 1. 규칙은 RULES 참조(법제처 원문 확인일 2026-11-30, FIX_SPEC.md §1).
"""
import re, sys, os, glob, json, argparse, collections

LABOR = re.compile(r'임금|체불|퇴직금|수당|금품|휴업|사업주|사용자|노동')
LABOR_EXCL = re.compile(r'스토킹|성폭력|정보통신망|정통망|남녀고용|괴롭힘|76조의3|제65조|제72조|성매매|청소년|산업안전|최저임금|고용보험|채용절차|파견|기간제|근로감독관이 .{0,10}묵과')
NET = re.compile(r'정보통신망|정통망')

RULES = [
    # (rule id, 설명, 현행 근거, 검사 함수(line, domain) -> list[(start,end)])
    ('STALE_LSA109', '임금·퇴직금·수당 체불 벌칙을 근로기준법 제109조(3년/3천만)로 인용 — 현행 제107조①(5년/5천만, 2026-10-08 시행)',
     '근로기준법 제107조 (법률 21533, 2026-10-08 시행)',
     lambda l, d: [(m.start(), m.end()) for m in re.finditer(r'(근로기준법|근기법)[^.]{0,30}?제?\s?109조|제109조', l)
                   if not re.search(r'민법|국세징수법|민사소송법|1109조', l[max(0, m.start() - 200):m.end() + 200])
                   and not LABOR_EXCL.search(l[max(0, m.start() - 250):m.end() + 250])
                   and not re.search(r'당시 법 기준|구 제109조|개정 전|종전', l[max(0, m.start() - 120):m.end() + 120])]),
    ('STALE_WAGE_PENALTY', '노동 문맥에서 "3년 이하 징역/3천만원" 체불 벌칙 — 현행 5년/5천만(근기법 107조① 또는 퇴직급여법 43조)',
     '근로기준법 제107조① / 근로자퇴직급여 보장법 제43조',
     lambda l, d: [(m.start(), m.end()) for m in re.finditer(r'3년 이하의? 징역[^.]{0,20}3(천|,000|000)만\s?원', l)
                   if LABOR.search(l[max(0, m.start() - 250):m.end() + 120])
                   and not LABOR_EXCL.search(l[max(0, m.start() - 250):m.end() + 120])
                   and not re.search(r'구 제109조|구 제44조|개정 전|종전|그 전 행위|당시 법', l[max(0, m.start() - 200):m.end() + 60])]),
    ('STALE_RPA44', '퇴직금 미지급 벌칙을 퇴직급여법 제44조로 인용 — 현행 제43조(5년/5천만, 2026-09-18 시행)',
     '근로자퇴직급여 보장법 제43조 (법률 21475, 2026-09-18 시행)',
     lambda l, d: [(m.start(), m.end()) for m in re.finditer(r'퇴직급여[^.]{0,40}?제?\s?44조', l)
                   if not re.search(r'퇴직연금사업자|구 제44조|개정 전|종전', l[max(0, m.start() - 150):m.end() + 150])]),
    ('WRONG_RETALIATION', '임금체불 신고 보복(근기법 104조②)을 109조/107조/5년으로 인용 — 정답 제110조(2년/2천만)',
     '근로기준법 제104조② → 제110조',
     lambda l, d: [(m.start(), m.end()) for m in re.finditer(r'(신고|진정|통보)[^.]{0,40}이유로[^.]{0,60}(109조|107조|5년 이하|3년 이하)', l)
                   if not re.search(r'괴롭힘|76조의3|성희롱|육아|남녀고용', l[max(0, m.start() - 200):m.end() + 100])]),
    ('STALE_IC70_2', '정보통신망법 70조②(거짓 사실) 벌금 5천만 — 현행 7천만(2026-07-07 시행)',
     '정보통신망법 제70조② (법률 21305, 2026-07-07 시행)',
     lambda l, d: [(m.start(), m.end()) for m in re.finditer(r'5(천|,000|000)만\s?원', l)
                   if NET.search(l[max(0, m.start() - 400):m.end() + 200])
                   and re.search(r'70조|거짓|허위|7년', l[max(0, m.start() - 200):m.end() + 60])
                   and not re.search(r'7(천|,000|000)만|그 전 행위|개정 전|종전|성폭력|카메라|촬영|스토킹|흉기|사기|347', l[max(0, m.start() - 200):m.end() + 200])]),
    ('WRONG_IC70_1', '정보통신망법 70조①(사실 적시) 벌금 2천만 — 정답 3천만(2014년 이후 불변)',
     '정보통신망법 제70조①',
     lambda l, d: [(m.start(), m.end()) for m in re.finditer(r'70조\s?(제\s?1항|①|1항)[^.<]{0,80}?2(천|,000|000)만|제1항[^.<]{0,60}?3년 이하[^.<]{0,20}2(천|,000|000)만', l) if NET.search(l[max(0, m.start() - 300):m.end() + 50])]),
    ('STALE_FRAUD_347', '사기죄 법정형 10년/2천만 — 현행 20년/5천만(2025-12-23 개정·시행 형법 347조)',
     '형법 제347조 (법률 21231, 2025-12-23 시행)',
     lambda l, d: [(m.start(), m.end()) for m in re.finditer(r'10년 이하의? 징역(이나|,| 또는)[^.]{0,30}2(천|,000|000)만\s?원', l)
                   if not (re.search(r'공갈|350조', l[max(0, m.start() - 200):m.end() + 60]) and not re.search(r'사기|347', l[max(0, m.start() - 200):m.end() + 60]))
                   and not re.search(r'그 전 행위|개정 전|종전|당시 법|구 형법|업무상|356조|횡령|배임', l[max(0, m.start() - 200):m.end() + 60])]),
    ('PENDING_STALKING_ORDER', '스토킹 피해자보호명령(17조의6, 2027-04-22 시행 예정)을 현행 제도처럼 안내',
     '스토킹처벌법 제17조의6 (법률 21556, 2027-04-22 시행 예정)',
     lambda l, d: ([(m.start(), m.end()) for m in re.finditer('피해자보호명령', l)] if d == 'stalking' and not re.search(r'시행 예정|시행예정|2027', l) else [])),
]

def scan_file(path, allow):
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
            if (path, i, rid) in allow or (path, i, '*') in allow:
                continue
            for s, e in fn(l, cur):
                out.append((rid, path, i, l[max(0, s - 90):min(len(l), e + 90)].replace('\t', ' ')))
                break
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--files', nargs='*')
    ap.add_argument('--allow')
    ap.add_argument('--json')
    a = ap.parse_args()
    allow = set()
    if a.allow and os.path.exists(a.allow):
        for raw in open(a.allow, encoding='utf8'):
            raw = raw.split('#', 1)[0].strip()
            if not raw:
                continue
            p, ln, rid = raw.rsplit(':', 2)
            allow.add((p.replace(os.sep, '/'), int(ln), rid))
    files = a.files or sorted(glob.glob('web/src/data/spoke/*.ts')) + ['web/src/data/rich-hub-guides.ts']
    files = [f.replace(os.sep, '/') for f in files]
    findings = []
    for f in files:
        findings += scan_file(f, allow)
    by = collections.Counter(r[0] for r in findings)
    for rid, p, i, s in findings:
        print('%s\t%s:%d\t%s' % (rid, p, i, s))
    print('---')
    print('files scanned:', len(files), '| findings:', len(findings), dict(by))
    if a.json:
        json.dump([dict(rule=r, file=p, line=i, snippet=s) for r, p, i, s in findings], open(a.json, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    sys.exit(1 if findings else 0)

if __name__ == '__main__':
    main()
