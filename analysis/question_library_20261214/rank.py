"""Compare new search briefs with the rendered base revision. Requires lxml."""
import argparse
import csv
import json
import re
from collections import Counter, defaultdict
from math import log, sqrt
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree

from lxml import html

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = ROOT / 'web/src/data/guide-series/questions-20261214.json'
GENERIC = re.compile('어떻게|있나요|할까요|하나요|인가요|해요|되나요|될까요|경우|확인|했어요|주세요|아닌가요')


def normalize(text):
    return re.sub('[^가-힣a-z0-9]', '', text.lower().split('|')[0])


def extract(app):
    records, names = [], set()
    counts = Counter()
    for row in ElementTree.parse(app/'sitemap.xml.body').getroot():
        path = unquote(urlsplit(row.findtext('{*}loc')).path) or '/'
        src = app / ((path.strip('/') or 'index')+'.html')
        doc = html.fromstring(src.read_text(encoding='utf8'))
        title = ' '.join(doc.xpath('//title/text()')).strip()
        h1 = ' '.join(doc.xpath('//h1//text()')).strip()
        desc = ' '.join(doc.xpath('//meta[@name="description"]/@content')).strip()
        headings = [el.text_content().strip() for el in doc.xpath('//h2|//h3|//summary|//h4')]
        names.update(normalize(x) for x in [title, h1, *headings])
        counts.update(set(headings))
        records.append((path, [h1 or title, title.split('|')[0], desc], headings))
    return [(p, fields, [h for h in hh if 6 < len(h) < 145 and counts[h] < 35])
            for p, fields, hh in records], names


def briefs():
    for group in json.loads(DATA.read_text(encoding='utf8')):
        root = '/guide/'+group['domain']
        title = group['title']
        yield (root+'/topics/'+group['key'], [title, title, group['lead']], [])
        for q in group['questions']:
            yield (root+'/questions/'+q['key'], [q['title'], q['title'], q['intent']], [])


def vectors(records):
    df, weights = Counter(), []
    for _, fields, hh in records:
        v = {}
        for mul, text in [*zip([1, .95, .6], fields), *((.4, h) for h in hh)]:
            s = normalize(GENERIC.sub('', text))
            for n in (2, 3):
                for i in range(len(s)-n+1):
                    term = s[i:i+n]
                    v[term] = max(mul, v.get(term, 0))
        df.update(v.keys())
        weights.append(v)
    for v in weights:
        for term in v:
            v[term] *= 1+log((len(records)+1)/(1+df[term]))
        norm = sqrt(sum(w*w for w in v.values())) or 1
        for term in v:
            v[term] /= norm
    return weights


def run(app, out):
    with (HERE.parent/'guide_growth_20261213/pilot.csv').open(encoding='utf8') as stream:
        pilot = {row['path'] for row in csv.DictReader(stream)}
    old, names = extract(app)
    new = list(briefs())
    records = old+new
    split = len(old)
    protected = [i for i, row in enumerate(old) if row[0] in pilot]
    if (split, len(new), len(protected)) != (5311, 120, 53):
        raise ValueError('Use the production build of 10b6af2 as the input')
    if len({row[0] for row in records}) != len(records):
        raise ValueError('URL collision')
    weights = vectors(records)
    index = defaultdict(list)
    for i, vec in enumerate(weights):
        for term, w in vec.items():
            index[term].append((i, w))
    rows = []
    for i, (path, fields, _) in enumerate(new, split):
        title = normalize(fields[0])
        if title in names:
            raise ValueError('Exact normalized match at '+path)
        names.add(title)
        score = defaultdict(float)
        for term, w in weights[i].items():
            for j, other in index[term]:
                if j != i:
                    score[j] += w * other
        peers = [j for j in range(split, len(records)) if j != i
                 and ('/topics/' in records[j][0]) == ('/topics/' in path)]
        a, b, c = [max(pool, key=lambda j: score.get(j, 0)) for pool in (range(split), peers, protected)]
        rows.append([path, fields[0], fields[2], old[a][0], old[a][1][0], round(score[a], 4),
                     records[b][0], round(score[b], 4), old[c][0], round(score[c], 4)])
    with out.open('w', encoding='utf-8-sig', newline='') as stream:
        writer = csv.writer(stream, lineterminator='\n')
        writer.writerow(['주소', '제목', '검색 의도', '기존 유사 URL', '기존 H1', '기존 유사도',
                         '신규 유사 URL', '신규 유사도', '실험군 최근접 URL', '실험군 유사도'])
        writer.writerows(rows)
    print(len(old), 'old,', len(new), 'new, exact 0, maxima', [max(r[i] for r in rows) for i in (5, 7, 9)])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--app', type=Path, required=True, help='previous/web/.next/server/app')
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    run(args.app, args.out)
