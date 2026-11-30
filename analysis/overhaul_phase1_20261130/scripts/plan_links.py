#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""고아 100개 → 소스 페이지 선정 (dry-run 계획). 적용은 apply_links.py.
원칙:
  - 소스는 같은 도메인의 비고아 스포크. 유사도 0.30~0.58 (관련 있으나 중복 아님) 중 인바운드 높은 대표 페이지 우선.
  - 유사쌍이 없으면 같은 도메인·같은 perspective·다른 type 의 인바운드 상위 페이지(허브급) 로 폴백.
  - 소스 1페이지당 신규 링크 ≤ 2, 고아 1개당 소스 2개(가능하면). 상호링크(A↔B 동시 신설) 금지.
  - 이미 해당 href 를 가진 소스는 제외(중복링크 방지). 자기링크 금지.
출력: link_plan.csv (orphan, source, sim, label)
"""
import json, os, csv, collections
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = os.path.join(ROOT, 'analysis', 'overhaul_phase1_20261130')
inv = json.load(open(os.path.join(OUT, 'inventory.json'), encoding='utf-8'))
byk = {o['domain'] + '/' + o['slug']: o for o in inv}
pairs = json.load(open(os.path.join(ROOT, '_audit_seo', 'pairs.json'), encoding='utf-8'))
targets = list(csv.DictReader(open(os.path.join(OUT, 'link_targets_100.csv'), encoding='utf-8-sig')))

sim = collections.defaultdict(dict)
for p in pairs:
    a, b = p['domain'] + '/' + p['a'], p['domain'] + '/' + p['b']
    sim[a][b] = p['score']; sim[b][a] = p['score']

budget = collections.Counter()  # source → 신규 링크 수
plan = []
for t in targets:
    k = t['key']; o = byk[k]
    cands = []
    for s, sc in sim.get(k, {}).items():
        so = byk.get(s)
        if not so or so['inbound'] == 0 or not (0.30 <= sc < 0.58): continue
        if k in so['hrefs'] or budget[s] >= 2: continue
        if s in o['hrefs']: pass  # 고아가 이미 소스를 가리키는 건 허용(일방 → 쌍방이 되지만 신설 상호링크는 아님)
        cands.append((sc * 0.5 + min(so['inbound'], 30) / 30 * 0.5, sc, s))
    cands.sort(reverse=True)
    chosen = [(sc, s, 'sim') for _, sc, s in cands[:2]]
    if len(chosen) < 2:
        # 폴백: 같은 도메인·같은 perspective·인바운드 상위
        def mk(min_inb, same_persp):
            return [so for so in inv if so['domain'] == o['domain'] and so['inbound'] >= min_inb
                    and (not same_persp or so.get('perspective') == o.get('perspective'))
                    and k not in so['hrefs'] and budget[so['domain'] + '/' + so['slug']] < 2
                    and (so['domain'] + '/' + so['slug']) not in {s for _, s, _ in chosen} and so['slug'] != o['slug']]
        pool = mk(5, True) or mk(2, True) or mk(1, False)  # 소규모 도메인은 조건 완화
        pool.sort(key=lambda so: -so['inbound'])
        for so in pool[:2 - len(chosen)]:
            chosen.append((0.0, so['domain'] + '/' + so['slug'], 'fallback-hub-like'))
    for sc, s, how in chosen:
        budget[s] += 1
        plan.append(dict(orphan=k, source=s, source_file=byk[s]['file'], sim=round(sc, 3), how=how,
                         label=(o.get('questionKeyword') or o.get('keyword') or '')[:60], source_inbound=byk[s]['inbound']))
with open(os.path.join(OUT, 'link_plan.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(plan[0].keys())); w.writeheader(); w.writerows(plan)
got = collections.Counter(p['orphan'] for p in plan)
print('orphans', len(targets), 'with>=1 source', sum(1 for t in targets if got[t['key']]), 'with 2', sum(1 for t in targets if got[t['key']] == 2))
print('links planned', len(plan), 'sources used', len(budget), 'max per source', max(budget.values()))
print('how', collections.Counter(p['how'] for p in plan))
print('no source:', [t['key'] for t in targets if not got[t['key']]])
