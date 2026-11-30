#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""핵심 스포크 50개 선정.
A(15) 클릭 상위 — GSC 2026-04-30 export 실측 (3개월: 2026-01-30~04-30 추정 구간, 사이트 전체 클릭 102)
B(20) 노출 대비 개선 여지 — 노출 상위 & 클릭 ≤1 & 평균순위 4~25 (실측)
C(15) 법률진단 연결 잠재력 — 자격확인/상황/Q&A/판단/비교형 + 노출 ≥8 (노출은 실측, '진단 잠재력' 판단은 추정)
주의: 7개월 전 export 라 현재 순위·클릭과 다를 수 있음 → 보고서에 '구형 실측' 으로 명시.
"""
import json, os, csv, collections
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'analysis', 'overhaul_phase1_20261130')
ex = [r for r in json.load(open(os.path.join(OUT, 'gsc_20260430', 'spokes_with_gsc.json'), encoding='utf-8')) if r['exists']]
inv = {o['domain'] + '/' + o['slug']: o for o in json.load(open(os.path.join(OUT, 'inventory.json'), encoding='utf-8'))}

A = sorted(ex, key=lambda r: (-r['clicks'], -r['impr']))[:15]
Ak = {r['key'] for r in A}
B = [r for r in sorted(ex, key=lambda r: -r['impr']) if r['clicks'] <= 1 and 4 <= r['pos'] <= 25 and r['key'] not in Ak][:20]
Bk = {r['key'] for r in B}
diag_types = {'자격확인형', 'Q&A형', '판단형', '상황형', '비교형', '비교분석형', '어디부터형', '수치기한형', '체크리스트형'}
Cc = [r for r in sorted(ex, key=lambda r: -r['impr']) if r['key'] not in Ak | Bk and r['type'] in diag_types and r['impr'] >= 8]
# 도메인 다양성: C 는 도메인당 최대 3
C, cnt = [], collections.Counter()
for r in Cc:
    d = r['key'].split('/')[0]
    if cnt[d] >= 3: continue
    C.append(r); cnt[d] += 1
    if len(C) == 15: break

rows = []
for tier, lst, basis in (('A', A, 'GSC 클릭 실측(2026-04-30 export)'), ('B', B, 'GSC 노출·순위 실측(2026-04-30 export)'),
                         ('C', C, '노출=실측 / 진단연결 잠재력=유형 기반 추정')):
    for r in lst:
        o = inv[r['key']]
        rows.append(dict(tier=tier, key=r['key'], domain=o['domain'], slug=o['slug'], file=o['file'], line=o['line_start'],
                         clicks=r['clicks'], impr=r['impr'], pos=r['pos'], type=o.get('type', ''), inbound=o['inbound'],
                         body_chars=o['body_chars'], n_faq=o['n_faq'], n_cases=o['n_cases'], n_official=o['n_official_links'],
                         metaTitle=o.get('metaTitle', ''), keyword=o.get('keyword', ''), basis=basis))
with open(os.path.join(OUT, 'core50_selection.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
print('selected', len(rows), collections.Counter(r['tier'] for r in rows))
print('domains', collections.Counter(r['domain'] for r in rows).most_common())
print('files', len({r['file'] for r in rows}))
for r in rows: print(r['tier'], r['clicks'], r['impr'], r['pos'], r['type'], r['n_official'], r['key'])
