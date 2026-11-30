#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""스포크 전수 인벤토리 (phase1 overhaul 2026-11-30).
verify_routes.py 의 파서 규약을 그대로 따르되(주석 제거·DOM_LINE 분할), 필드를 더 뽑는다.
출력: analysis/overhaul_phase1_20261130/inventory.json
  각 항목: domain, slug, file, line_start, line_end, keyword, questionKeyword, type, perspective,
          metaTitle, metaDesc, intro_len, section_titles, n_sections, n_faq, n_cases, case_titles,
          body_chars(HTML 태그 제거 근사), hrefs(out), hub_hrefs, cta, inbound(큐레이션 인바운드 수),
          inbound_from(list of 'domain/slug'), has_timeline, has_comparison
"""
import re, os, sys, json, glob
from collections import Counter, defaultdict
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from verify_routes import strip_comments_keep_lines, DOM_LINE, SLUG_LINE, HREF_SPOKE, HREF_HUB, CTA_LINK, SPOKE_DIR

FIELD = re.compile(r"^ {2,6}(keyword|questionKeyword|ctaKeyword|type|perspective): '([^']*)',?\s*$")
MTITLE = re.compile(r"^ {4,8}title: '([^']*)',?\s*$")
MDESC = re.compile(r"^ {4,8}description: '([^']*)',?\s*$")
SEC_TITLE = re.compile(r"^ {6,10}title: '([^']*)',?\s*$")
INTRO = re.compile(r"^ {2,6}intro: '(.*)',?\s*$")
QUESTION = re.compile(r"^ {6,10}question: '")
TAG = re.compile(r"<[^>]+>")

def main():
    objs = []
    for fp in sorted(glob.glob(os.path.join(SPOKE_DIR, '*.ts'))):
        raw = open(fp, encoding='utf-8').read()
        lines = strip_comments_keep_lines(raw).split('\n')
        starts = [i for i, l in enumerate(lines) if DOM_LINE.match(l)] + [len(lines)]
        for n in range(len(starts) - 1):
            lo, hi = starts[n], starts[n + 1]
            # 객체 끝: 다음 domain 직전의 '  },' 까지로 좁힘
            blk = lines[lo:hi]
            dom = DOM_LINE.match(lines[lo]).group(1)
            sm = next((SLUG_LINE.match(l) for l in blk if SLUG_LINE.match(l)), None)
            if not sm: continue
            o = {'domain': dom, 'slug': sm.group(1), 'file': os.path.relpath(fp, ROOT).replace(os.sep, '/'),
                 'line_start': lo + 1, 'line_end': hi}
            state = None; in_meta = False; sec_titles = []; case_titles = []; nfaq = 0
            for l in blk:
                m = FIELD.match(l)
                if m: o[m.group(1)] = m.group(2); continue
                if re.match(r"^ {2,6}meta: \{", l): in_meta = True; continue
                if in_meta:
                    mt = MTITLE.match(l)
                    if mt: o['metaTitle'] = mt.group(1); continue
                    md = MDESC.match(l)
                    if md: o['metaDesc'] = md.group(1); in_meta = False; continue
                mi = INTRO.match(l)
                if mi: o['intro_len'] = len(mi.group(1)); continue
                if re.match(r"^ {2,6}sections: \[", l): state = 'sections'; continue
                if re.match(r"^ {2,6}cases: \[", l): state = 'cases'; continue
                if re.match(r"^ {2,6}faq: \[", l): state = 'faq'; continue
                if re.match(r"^ {2,6}(cta|internalLinks|comparison|timelineSteps):", l): state = None
                st = SEC_TITLE.match(l)
                if st and state == 'sections': sec_titles.append(st.group(1)); continue
                if st and state == 'cases': case_titles.append(st.group(1)); continue
                if state == 'faq' and QUESTION.match(l): nfaq += 1
            o['section_titles'] = sec_titles; o['n_sections'] = len(sec_titles)
            o['case_titles'] = case_titles; o['n_cases'] = len(case_titles); o['n_faq'] = nfaq
            txt = '\n'.join(blk)
            # 본문 글자수 근사: content/intro/answer 문자열의 태그 제거 길이
            body = ''.join(re.findall(r"(?:content|intro|answer|summary|takeaway):\s*\n?\s*'((?:[^'\\]|\\.)*)'", txt))
            o['body_chars'] = len(re.sub(r"\s+", "", TAG.sub('', body)))
            o['has_timeline'] = 'timelineSteps:' in txt
            o['has_comparison'] = 'comparison:' in txt
            o['hrefs'] = sorted(set('%s/%s' % (d, s) for d, s in HREF_SPOKE.findall(txt)))
            o['hub_hrefs'] = sorted(set(HREF_HUB.findall(txt)) - set(x.split('/')[0] for x in []))
            cm = CTA_LINK.search(txt); o['cta'] = cm.group(1) if cm else None
            o['n_official_links'] = len(re.findall(r"https?://[a-z0-9.-]*\.(?:go\.kr|or\.kr)", txt))
            o['case_numbers'] = sorted(set(re.findall(r"(?:19|20)\d{2}[가-힣]{1,3}\d{2,7}", txt)))
            objs.append(o)
    inbound = defaultdict(list)
    for o in objs:
        for h in o['hrefs']:
            if h != o['domain'] + '/' + o['slug']:
                inbound[h].append(o['domain'] + '/' + o['slug'])
    for o in objs:
        k = o['domain'] + '/' + o['slug']
        o['inbound'] = len(inbound.get(k, [])); o['inbound_from'] = inbound.get(k, [])
    out = os.path.join(ROOT, 'analysis', 'overhaul_phase1_20261130', 'inventory.json')
    json.dump(objs, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    orphans = [o for o in objs if o['inbound'] == 0]
    print('spokes', len(objs), 'orphans(curated inbound 0)', len(orphans))
    print('by domain (total/orphan):')
    tot = Counter(o['domain'] for o in objs); orp = Counter(o['domain'] for o in orphans)
    for d, n in tot.most_common(): print('  %-22s %4d / %4d' % (d, n, orp.get(d, 0)))
    print('missing fields:', Counter(k for o in objs for k in ('keyword','metaTitle','type') if k not in o))
    print('body_chars median', sorted(o['body_chars'] for o in objs)[len(objs)//2])
if __name__ == '__main__': main()
