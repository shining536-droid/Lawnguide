#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""link_plan.csv 를 소스 스포크의 internalLinks 배열에 적용.
  - 소스 객체 위치: inventory.json 의 file/line_start/line_end (적용 직전 재파싱으로 재확인)
  - internalLinks: [ ... ] 블록을 대괄호 깊이로 찾고, 닫는 ']' 직전에 1줄 삽입
  - 이미 같은 href 가 있으면 스킵. label 의 ' 는 \\' 로 이스케이프
  - --dry 는 파일을 쓰지 않고 삽입 위치만 출력
"""
import os, re, sys, csv, json, collections
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'analysis', 'overhaul_phase1_20261130')
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from verify_routes import strip_comments_keep_lines, DOM_LINE, SLUG_LINE

DRY = '--dry' in sys.argv
plan = list(csv.DictReader(open(os.path.join(OUT, 'link_plan.csv'), encoding='utf-8-sig')))
by_file = collections.defaultdict(list)
for p in plan:
    by_file[p['source_file']].append(p)

def locate(lines, slug):
    """주석 제거본에서 slug 객체의 (lo, hi) 줄 범위."""
    clean = strip_comments_keep_lines('\n'.join(lines)).split('\n')
    starts = [i for i, l in enumerate(clean) if DOM_LINE.match(l)] + [len(clean)]
    for n in range(len(starts) - 1):
        lo, hi = starts[n], starts[n + 1]
        sm = next((SLUG_LINE.match(l) for l in clean[lo:hi] if SLUG_LINE.match(l)), None)
        if sm and sm.group(1) == slug:
            return lo, hi
    return None

def find_internal_links(lines, lo, hi):
    """internalLinks: [ 시작줄과 닫는 ] 줄 인덱스."""
    for i in range(lo, hi):
        if re.match(r"^ {2,6}internalLinks: \[", lines[i]):
            if lines[i].rstrip().endswith('],') or lines[i].rstrip().endswith(']'):
                return i, i  # 한 줄짜리 (빈 배열 등)
            depth = 0
            for j in range(i, hi):
                depth += lines[j].count('[') - lines[j].count(']')
                if depth <= 0:
                    return i, j
    return None

applied, skipped, log = 0, 0, []
for fp, items in sorted(by_file.items()):
    full = os.path.join(ROOT, fp)
    src = open(full, encoding='utf-8', newline='').read()
    NL = '\r\n' if '\r\n' in src else '\n'
    lines = src.split(NL)
    # 한 파일 안에서 여러 소스 → 아래쪽부터 적용해 줄 번호 보존
    items_sorted = []
    for p in items:
        slug = p['source'].split('/')[1]
        loc = locate(lines, slug)
        if not loc:
            log.append('MISSING-OBJ %s %s' % (fp, slug)); skipped += 1; continue
        items_sorted.append((loc, p))
    items_sorted.sort(key=lambda x: -x[0][0])
    for (lo, hi), p in items_sorted:
        href = '/guide/' + p['orphan']
        if ("href: '%s'" % href) in '\n'.join(lines[lo:hi]):
            log.append('DUP-SKIP %s -> %s' % (p['source'], href)); skipped += 1; continue
        il = find_internal_links(lines, lo, hi)
        if not il:
            log.append('NO-INTERNALLINKS %s' % p['source']); skipped += 1; continue
        i, j = il
        label = p['label'].replace("\\", "\\\\").replace("'", "\\'")
        new = "      { label: '%s', href: '%s' }," % (label, href)
        if i == j:  # 한 줄짜리 배열 → 다중행으로 펼침
            m = re.match(r"^( {2,6})internalLinks: \[(.*)\](,?)\s*$", lines[i])
            indent, inner, comma = m.group(1), m.group(2).strip(), m.group(3)
            body = [indent + '  ' + inner.rstrip(',') + ','] if inner else []
            lines[i:i + 1] = [indent + 'internalLinks: ['] + body + [new] + [indent + ']' + comma]
        else:
            # 닫는 줄 j 직전에 삽입. 직전 항목에 쉼표 없으면 추가
            k = j - 1
            while k > i and not lines[k].strip():
                k -= 1
            if k > i and not lines[k].rstrip().endswith(',') and not lines[k].rstrip().endswith('['):
                lines[k] = lines[k].rstrip() + ','
            lines.insert(j, new)
        applied += 1
        log.append('OK %s -> %s (%s:%d)' % (p['source'], href, fp, j + 1))
    if not DRY:
        open(full, 'w', encoding='utf-8', newline='').write(NL.join(lines))
open(os.path.join(OUT, 'apply_links.log'), 'w', encoding='utf-8').write('\n'.join(log))
print('applied', applied, 'skipped', skipped, 'files', len(by_file), 'DRY' if DRY else 'WRITTEN')
print('\n'.join(l for l in log if not l.startswith('OK'))[:3000])
