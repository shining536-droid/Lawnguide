"""Verify the first release against the last main snapshot and static production files."""
import argparse
import csv
import html
import json
import re
from pathlib import Path
from urllib.parse import unquote
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
APP = ROOT / 'web/.next/server/app'
ORIGIN = 'https://www.lawnguide.co.kr'
GROUPS = json.loads((ROOT/'web/src/data/guide-series/questions-20261214.json').read_text(encoding='utf8'))


def read_page(url):
    return (APP / (url.strip('/') + '.html')).read_text(encoding='utf8')


def links(doc):
    return {unquote(html.unescape(h)) for h in re.findall(r'<a\b[^>]*\bhref="([^"]+)"', doc)}


def inspect(url, expected, required, sources, pilot, sitemap, schema_type):
    doc = read_page(url)
    assert 'G-DVMXWW15NR' in doc and 'noindex' not in doc and doc.count('<h1') == 1, url
    assert re.findall(r'<link rel="canonical" href="([^"]+)"', doc) == [ORIGIN+url], url
    assert url in sitemap and sitemap[url] == '2026-12-14', url
    body = html.unescape(re.sub('<[^>]+>', '', re.sub('<script.*?</script>', '', doc, flags=re.S)))
    for item in required:
        assert item in body, (url, item)
    hrefs = links(doc)
    assert not hrefs & pilot, (url, hrefs & pilot)
    assert expected <= hrefs, (url, expected - hrefs)
    assert sources <= hrefs, (url, sources - hrefs)
    for href in hrefs:
        if href.startswith('/guide/'):
            assert href.split('?')[0] in sitemap, (url, href)
    nodes = []
    for source in re.findall(r'<script type="application/ld\+json">(.*?)</script>', doc, flags=re.S):
        entry = json.loads(source)
        nodes.extend(entry.get('@graph', [entry]))
    node, = [v for v in nodes if v.get('@type') == schema_type and v.get('url') == ORIGIN+url]
    breadcrumb, = [v for v in nodes if v.get('@type') == 'BreadcrumbList']
    assert breadcrumb['itemListElement'][-1]['item'] == ORIGIN+url
    if schema_type == 'Article':
        assert node['headline'] == required[0] and node['description'] == required[1]
        assert set(node['citation']) == sources and node['dateModified'] == sitemap[url]
    else:
        assert {v['url'] for v in node['mainEntity']['itemListElement']} == {
            ORIGIN+p for p in expected if '/questions/' in p}
    return hrefs


def check(before, after):
    assert __debug__
    with (HERE.parent/'guide_growth_20261213/pilot.csv').open(encoding='utf8') as f:
        pilot = {row['path'] for row in csv.DictReader(f)}
    with (HERE/'intents.csv').open(encoding='utf-8-sig') as f:
        inventory = {row['주소']: row for row in csv.DictReader(f)}
    assert len(inventory) == 120 and len(pilot) == 53
    tree = ElementTree.parse(APP/'sitemap.xml.body')
    sitemap = {v.findtext('{*}loc').removeprefix(ORIGIN): v.findtext('{*}lastmod')[:10]
               for v in tree.getroot()}
    assert len(sitemap) == len(tree.getroot())
    paths, parents = set(), set()
    for g in GROUPS:
        d = g['domain']
        parent = '/guide/'+d
        parents.add(parent)
        hub = parent+'/topics/'+g['key']
        assert hub in links(read_page(parent)), hub
        questions = {parent+'/questions/'+q['key']:q for q in g['questions']}
        assert len(questions) == 5 and inventory[hub]['제목'] == g['title']
        paths.update([hub, *questions])
        actions = {parent, '/chat?domain='+d, '/diagnosis/'+d}
        sources = {v['ref'] for v in g['laws']+g['judgments']}
        basis = [g[k] for k in ['rule','holding','caution']]
        related = inspect(hub, set(questions)|actions, [g['title'],g['lead'],*basis], sources, pilot,
                          sitemap, 'CollectionPage')
        for url, q in questions.items():
            assert inventory[url]['제목'] == q['title'] and inventory[url]['검색 의도'] == q['intent']
            required = [q[k] for k in ['title','answer','example','action','intent']]
            hrefs = inspect(url, (set(questions)-{url})|{hub}|actions, required+basis, sources, pilot,
                            sitemap, 'Article')
            assert url not in hrefs, url
            assert any(p.startswith(parent+'/') and p not in paths for p in hrefs & related)
    assert len(paths) == 120 and paths == set(inventory)
    print('PASS 20 hubs / 100 questions / texts, citations, JSON-LD, sitemap, links and diagnosis CTAs')
    if before and after:
        a, b = [json.loads(p.read_text(encoding='utf8')) for p in (before,after)]
        assert set(a['sitemap']) | paths == set(b['sitemap']) and not set(a['sitemap']) & paths
        assert set(b['pages']) == set(a['pages']) | paths
        for p, old in a['pages'].items():
            new = b['pages'][p]
            if p in parents:
                assert new['links_n'] > old['links_n']
                for k in ['canonical', 'robots', 'noindex', 'title', 'desc', 'h1', 'status', 'ga4']:
                    assert old[k] == new[k], (p,k)
            else:
                assert old == new, (p, [k for k in old if old[k]!=new[k]])
                assert a['sitemap'].get(p) == b['sitemap'].get(p), p
        assert pilot <= set(a['pages']) - parents
        print('PASS unchanged 53 pilot records and all pages outside 10 directories, +120 URLs')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Do not use -O')
    parser = argparse.ArgumentParser()
    parser.add_argument('--before', type=Path)
    parser.add_argument('--after', type=Path)
    opts = parser.parse_args()
    if bool(opts.before) != bool(opts.after):
        parser.error('supply both snapshots')
    check(opts.before, opts.after)
