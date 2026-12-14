"""Run after npm --prefix web run verify:prod. This checks rendered data, not legal interpretation."""
import csv
import json
import re
from html import unescape
from pathlib import Path
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
APP = ROOT / 'web/.next/server/app'
DATA = ROOT / 'web/src/data'
ORIGIN = 'https://www.lawnguide.co.kr'


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def page(path):
    return (APP / (path[1:] + '.html')).read_text(encoding='utf-8').split('</main>')[0]


def links(html):
    return [unescape(u) for u in re.findall(r'<a\b[^>]*\bhref="([^"]+)"', html)]


def check():
    if not __debug__:
        raise RuntimeError('Run without -O')
    sitemap = {n.text for n in ElementTree.parse(APP / 'sitemap.xml.body').iterfind('.//{*}loc')}
    fixes = read(DATA / 'reviewed-dec14.json')
    citations = read(DATA / 'guide-evidence.json')
    new = read(DATA / 'guide-series/cases-20261214.json')
    additions = {f"/guide/{r['domain']}/cases/{r['key']}": r for r in new}
    targets = set(fixes) | set(additions)
    assert len(fixes) == 20 and len(additions) == 30 and len(targets) == 50
    with (HERE.parent / 'guide_growth_20261213/pilot.csv').open(encoding='utf-8') as f:
        assert targets.isdisjoint(row['path'] for row in csv.DictReader(f))
    with (HERE / 'review.csv').open(encoding='utf-8') as f:
        rows = list(csv.DictReader(f))
    index = {row['path']: row for row in rows}
    assert len(rows) == 50 and set(index) == targets
    assert sum(bool(r['old_case']) for r in rows) == 12
    assert sum(r['group'] == 'search' for r in rows) == 8
    hubs = set()
    for url in sorted(targets):
        html = page(url)
        hrefs = links(html)
        assert index[url]['source'] in hrefs, url
        canonical = ORIGIN + url
        assert canonical in sitemap, url
        assert re.findall(r'<link rel="canonical" href="([^"]+)"', html) == [canonical], url
        assert 'noindex' not in html and html.count('<h1') == 1, url
        domain = url.split('/')[2]
        actions = ('/diagnosis/' + domain, '/chat?domain=' + domain)
        assert sum(h in actions for h in hrefs) >= 2, url
        for href in hrefs:
            if href.startswith('/guide/'):
                assert ORIGIN + href in sitemap, (url, href)
        data = []
        for raw in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
            item = json.loads(raw)
            data.extend(item.get('@graph', [item]))
        articles = [d for d in data if d.get('@type') == 'Article' and d.get('url') == canonical]
        assert len(articles) == 1, url
        visible = unescape(re.sub(r'<[^>]+>', '', re.sub(r'<script\b.*?</script>', '', html, flags=re.S)))
        if url in additions:
            case = additions[url]
            hub = f"/guide/{domain}/topics/{case['topic']}"
            hubs.add(hub)
            assert url in links(page(hub)) and hub in hrefs, url
            assert set(case['links'] + list(actions) + [case['ref']]) <= set(hrefs), url
            assert articles[0]['citation'] == case['ref'], url
            for key in ('title', 'answer', 'story', 'decision', 'caution', 'number'):
                assert case[key] in visible, (url, key)
            assert all(s in visible for s in case['evidence']), url
        else:
            review, source = fixes[url], citations[url]
            assert articles[0]['dateModified'] == review['reviewedAt'], url
            assert source['note'] in visible and source['url'] in hrefs, url
            assert all(s['url'] in hrefs for s in review['sources']), url
            assert any(d.get('@type') == 'FAQPage' and len(d['mainEntity']) == len(review['faq'])
                       for d in data), url
            for faq in review['faq']:
                assert faq['question'] in visible and faq['answer'] in visible, url
            old_case = index[url]['old_case']
            if old_case:
                assert (old_case in visible) == (old_case in source['label']), url
                assert source['original'] not in visible, url
            assert all(s['title'] in visible for s in review['sections']), url
    assert len(hubs) == 20
    print('PASS 50 guides, 20 reviewed FAQs, 30 linked rulings, 20 hubs, sitemap and canonical')


if __name__ == '__main__':
    check()
