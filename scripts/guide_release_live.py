"""Read-only production checks. Does not publish files or merge branches."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import sys
import time
import seo_release_guard as guard

SITE = 'https://www.lawnguide.co.kr'


def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))


def check_keys(expected, observed):
    if observed['sitemap'] != expected['sitemap']:
        return False
    if set(observed['pages']) != set(expected['keys']):
        return False
    for url, record in observed['pages'].items():
        target = expected['pages'][url]
        if record.get('status') != 200 or not record.get('ga4'):
            return False
        if not target.get('dynamic') and target != record:
            return False
    _, issues = guard.compare(expected, observed, guard.load_policy())
    return not any(i['sev'] in ('FAIL', 'WARN') for i in issues)


def check_url(url, expected):
    status, _, body = guard._fetch(SITE + url)
    if status != 200:
        return False
    record, _ = guard.parse_html(body, url)
    record['status'] = status
    if url not in expected['keys']:
        guard.compact(record)
    return record == expected['pages'][url]


def main(before, expected):
    changed = sorted(p for p, r in expected['pages'].items()
                     if not r.get('dynamic') and r != before['pages'].get(p))
    if any(not p.startswith('/') or p.startswith('//') for p in changed):
        raise SystemExit('Invalid path')
    for attempt in range(16):
        if attempt:
            time.sleep(30)
        try:
            if changed and not check_url(changed[0], expected):
                continue
            live = guard.snapshot_http(SITE, workers=4)
            if not check_keys(expected, live):
                continue
            with ThreadPoolExecutor(max_workers=4) as pool:
                matches = pool.map(lambda p: check_url(p, expected), changed)
                failed = [p for p, ok in zip(changed, matches) if not ok]
            if not failed:
                print('Production OK', len(changed), 'changed,', len(expected['keys']),
                      'key URLs,', len(expected['sitemap']), 'sitemap URLs')
                return
            print('Mismatch', failed[:5])
        except (SystemExit, OSError) as exc:
            print('Waiting for production', str(exc)[:120])
    raise SystemExit('Production has not matched this revision. Inspect deployment before continuing.')


if __name__ == '__main__':
    main(read(sys.argv[1]), read(sys.argv[2]))
