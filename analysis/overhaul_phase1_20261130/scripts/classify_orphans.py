#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""고아 스포크(큐레이션 인바운드 0) 분류 → 200개 선별 → 100개 연결 대상.
입력: inventory.json, _audit_seo/pairs.json(2026-09-28 유사도), gsc pages_merged.json(2026-04-30 실측)
출력: orphans_all.csv, orphans_200.csv, link_targets_100.csv
점수 설계(실측 없는 항목은 구조 지표 = '추정'):
  demand  : GSC 노출(실측, 2026-04-30 기준) 로그 스케일 — 없으면 0 (수요를 만들어내지 않음)
  quality : 본문 글자수·FAQ·판례·공식링크·타임라인 (구조 지표)
  domain  : 우선 도메인 가중 (노동·교통·사기·이혼 등 사이트 트래픽 핵심)
  dup     : 0.60+ 유사쌍 존재 → 통합 검토 후보(연결 제외), 0.55~0.60 → 감점
"""
import json, os, csv, math, collections
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'analysis', 'overhaul_phase1_20261130')
inv = json.load(open(os.path.join(OUT, 'inventory.json'), encoding='utf-8'))
byk = {o['domain'] + '/' + o['slug']: o for o in inv}
gsc = json.load(open(os.path.join(OUT, 'gsc_20260430', 'pages_merged.json'), encoding='utf-8'))
pairs = json.load(open(os.path.join(ROOT, '_audit_seo', 'pairs.json'), encoding='utf-8'))

# 유사쌍: slug 기준 최대 점수 + 상대
best = {}
for p in pairs:
    for a, b in ((p['a'], p['b']), (p['b'], p['a'])):
        k = p['domain'] + '/' + a
        if k not in best or p['score'] > best[k][0]:
            best[k] = (p['score'], p['domain'] + '/' + b)

DOMAIN_W = {'unemployment': 1.0, 'dismissal': 0.9, 'wage': 0.9, 'retirement': 0.9, 'traffic-accident': 0.9,
            'fraud': 0.8, 'divorce': 0.8, 'jeonse-fraud': 0.8, 'jeonse': 0.8, 'inheritance': 0.8, 'dui': 0.7,
            'defamation': 0.7, 'stalking': 0.7, 'child-support': 0.8, 'rehabilitation': 0.7, 'bankruptcy': 0.7,
            'assault': 0.5, 'sex-crime': 0.4, 'industrial-accident': 0.7, 'small-claims': 0.7,
            'neighbor-dispute': 0.6, 'real-estate-sale': 0.6, 'real-estate-auction': 0.6, 'sangga': 0.6,
            'school-violence': 0.6, 'digital-sex-crime': 0.6, 'sexual-harassment': 0.6}

rows = []
for o in inv:
    if o['inbound'] != 0:
        continue
    k = o['domain'] + '/' + o['slug']
    g = gsc.get('/guide/' + k, {'clicks': 0, 'impr': 0, 'pos': None})
    demand = math.log1p(g['impr']) / math.log1p(300)  # 0~1, 실측 노출만
    quality = min(o['body_chars'] / 3000, 1.0) * 0.4 + min(o['n_faq'] / 5, 1.0) * 0.2 \
        + min(o['n_cases'], 1) * 0.2 + min(o['n_official_links'] / 2, 1.0) * 0.1 + (0.1 if o['has_timeline'] else 0)
    dw = DOMAIN_W.get(o['domain'], 0.3)
    sim, partner = best.get(k, (0.0, ''))
    partner_orphan = byk.get(partner, {}).get('inbound', 1) == 0 if partner else False
    if sim >= 0.60:
        cls = 'MERGE_REVIEW'      # 검색의도 중복 → 연결 대신 통합 검토
    elif o['body_chars'] < 1200 or o['n_faq'] == 0:
        cls = 'THIN'             # 얇음 → 보강 전 연결 보류
    elif o['domain'] in ('industrial-accident1', 'industrial-accident2'):
        cls = 'NAMESPACE_FIX'    # 오염 네임스페이스 → 별도 정리
    else:
        cls = 'LINK'
    score = demand * 0.45 + quality * 0.30 + dw * 0.25 - (0.15 if 0.55 <= sim < 0.60 else 0)
    rows.append(dict(key=k, domain=o['domain'], slug=o['slug'], file=o['file'], cls=cls, score=round(score, 4),
                     gsc_impr=g['impr'], gsc_clicks=g['clicks'], gsc_pos=g['pos'], body_chars=o['body_chars'],
                     n_faq=o['n_faq'], n_cases=o['n_cases'], n_official=o['n_official_links'], type=o.get('type', ''),
                     perspective=o.get('perspective', ''), keyword=o.get('keyword', ''), question=o.get('questionKeyword', ''),
                     sim_max=round(sim, 3), sim_partner=partner, partner_is_orphan=partner_orphan,
                     demand_basis='GSC 2026-04-30 실측' if g['impr'] else '실측 없음(구조지표만, 추정)'))

rows.sort(key=lambda r: -r['score'])
def dump(name, rs):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rs[0].keys())); w.writeheader(); w.writerows(rs)
dump('orphans_all.csv', rows)
def pick(rs, n, cap, pred=lambda r: True):
    """점수순 선별 + 도메인 상한(링크팜·단일 도메인 편중 방지)."""
    out, cnt = [], collections.Counter()
    for r in rs:
        if len(out) >= n: break
        if not pred(r) or cnt[r['domain']] >= cap: continue
        out.append(r); cnt[r['domain']] += 1
    return out
top200 = pick(rows, 200, 36)
dump('orphans_200.csv', top200)
link100 = pick(top200, 100, 18, lambda r: r['cls'] == 'LINK')
dump('link_targets_100.csv', link100)
print('orphans', len(rows))
print('class all:', collections.Counter(r['cls'] for r in rows).most_common())
print('class top200:', collections.Counter(r['cls'] for r in top200).most_common())
print('top200 by domain:', collections.Counter(r['domain'] for r in top200).most_common())
print('link100 by domain:', collections.Counter(r['domain'] for r in link100).most_common())
print('link100 with GSC impressions:', sum(1 for r in link100 if r['gsc_impr']), 'impr sum', sum(r['gsc_impr'] for r in link100))
print('top200 with GSC impressions:', sum(1 for r in top200 if r['gsc_impr']))
