"""Run after npm run verify:prod. Verify the pilot against the generated HTML."""
import csv
import json
import re
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree

HERE = Path(__file__).resolve().parent
APP = HERE.parents[1] / 'web/.next/server/app'


def check():
    if not __debug__:
        raise RuntimeError('Run without -O')
    with (HERE / 'pilot.csv').open(encoding='utf8') as file:
        rows = list(csv.DictReader(file))
    assert len({row['path'] for row in rows}) == len(rows) == 53
    assert Counter(row['group'] for row in rows) == {
        'context': 10, 'comparison': 10, 'cta_fix': 29, 'correction': 4,
    }
    for group in ('context', 'comparison'):
        assert sorted(r['pair'] for r in rows if r['group'] == group) == [
            f'P{i:02}' for i in range(1, 11)
        ]
    urls = {e.text for e in ElementTree.parse(APP / 'sitemap.xml.body').iterfind('.//{*}loc')}
    controls = {r['path'] for r in rows if r['group'] == 'comparison'}
    for row in rows:
        path = row['path']
        domain = path.split('/')[2]
        html = (APP / (path[1:] + '.html')).read_text(encoding='utf8')
        body = html.split('</main>')[0]
        assert 'https://www.lawnguide.co.kr' + path in urls, path
        assert f'href="/guide/{domain}"' in body, path
        assert '3분 AI 진단' not in body and 'AI 무료 상담 시작' not in body, path
        assert '이 글을 읽은 분이 함께 본 글' not in body, path
        assert row['bottom_destination'] == f'/chat?domain={domain}'
        for label, dest in [('단계별 상황 정리', '/diagnosis/' + domain),
                            ('AI 무료 법률진단', row['bottom_destination'])]:
            actions = re.findall(fr'<aside aria-label="{label}"[^>]*>(.*?)</aside>', body, re.S)
            assert len(actions) == 1 and re.findall(r'href="([^"]+)"', actions[0]) == [dest], path
        if domain == 'traffic-accident':
            assert 'href="/guide/drug-crime/' not in body
        targets = row['context_links'].split('|') if row['context_links'] else []
        assert len(targets) == (2 if row['group'] in ('context', 'correction') else 0)
        cards = re.findall(r'data-guide-zone="context".*?</ul>', body, re.S)
        assert re.findall(r'href="([^"]+)"', ''.join(cards)) == targets, path
        for target in targets:
            assert target not in controls and target != path
            assert 'https://www.lawnguide.co.kr' + target in urls
            assert (APP / (target[1:] + '.html')).is_file()
        if row['case_id']:
            assert row['case_id'] in body
            data = [json.loads(ld) for ld in re.findall(
                r'<script type="application/ld\+json">(.*?)</script>', body, re.S)]
            assert any(d.get('@type') == 'Article' and d['url'].endswith(path) for d in data)
            assert any(d.get('@type') == 'FAQPage' and d['mainEntity'] for d in data)
    print('PASS: 53 guides, 106 diagnosis buttons, 28 contextual links, 10 pairs, 4 case updates')


if __name__ == '__main__':
    check()
