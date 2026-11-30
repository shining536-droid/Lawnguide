# -*- coding: utf-8 -*-
"""검증 법률정보 Override 계층 (2026-12-01)

원칙
  - kb/ 원본(legal_facts.json, amounts.json, molab_procedure.json …)은 손대지 않는다.
  - 현행값은 scripts/legal_volatile_registry.json 의 overrides[] 한 곳에만 적는다(각 override 는 entries[] 의
    검증 항목을 가리킨다 → 법령명·조문·위반행위·현행 법정형·시행일·구법 적용기간·법제처 출처·검증일이 거기 있다).
  - 소비처
      * scripts/generate-procedure-data.mjs : kind=procedure override 를 빌드 시 적용 → procedure-data-generated.ts
      * 이 스크립트 `build`                 : kind=legal_facts / amounts override 를 적용해 kb/{domain}/legal_facts_current.json,
                                             kb/{domain}/amounts_current.json 을 만든다. 스포크·블로그 생성 에이전트는 원본 대신 이 파일을 읽는다.
  - override 가 없는 항목은 '현행'이라고 가정하지 않는다: legal_status = unverified_since_extraction 으로 표시된다.

사용
  python -I -X utf8 scripts/legal_overrides.py build          # *_current.json 생성(커밋 대상)
  python -I -X utf8 scripts/legal_overrides.py check          # 원본 from 문자열 존재·생성물 최신 여부 검사 (게이트가 호출)
  python -I -X utf8 scripts/legal_overrides.py diff           # override 별 변경 전/후 출력 (보고용)
  python -I -X utf8 scripts/legal_overrides.py show wage      # 도메인별 검증 항목·override 표 (생성 에이전트 브리핑용)
"""
import json, os, re, sys, copy, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'scripts', 'legal_volatile_registry.json')
CURRENT_DOMAINS = ['wage', 'retirement', 'dismissal', 'defamation']   # override 가 있는 도메인 (build 대상)
UNVERIFIED_NOTE = ('KB 추출 시점(2026-03-08 생활법령) 원문 그대로이며 이후 개정 여부를 확인하지 않았다. '
                   '법정형·기한·금액을 현행으로 인용하기 전에 scripts/legal_volatile_registry.json 또는 법제처 현행 조문을 확인할 것')


def load_registry():
    return json.load(open(REG, encoding='utf8'))


def _rel(p):
    return p.replace('\\', '/')


def _load_json(relpath):
    return json.load(open(os.path.join(ROOT, relpath), encoding='utf8'))


def _entry_meta(reg, ov):
    e = next((x for x in reg['entries'] if x['id'] == ov['entry']), None)
    if not e:
        raise SystemExit('override %s 가 가리키는 entry %s 없음' % (ov['id'], ov['entry']))
    # 항목마다는 짧게(어느 override 로 바뀌었는지), 전체 메타(위반행위·현행·적용조건·구법·출처)는 파일 머리 _overrides 에 한 번
    return {
        'override_id': ov['id'], 'entry': e['id'], 'law': e['law'], 'article': e.get('article'),
        'effective': e.get('effective'), 'verified_on': ov.get('verified_on', e.get('verified_on')),
        'detail': '_overrides.%s' % ov['id'],
    }


def _full_meta(reg, ov):
    e = next(x for x in reg['entries'] if x['id'] == ov['entry'])
    m = {k: e.get(k) for k in ('law', 'law_id', 'article', 'violation', 'current', 'effective', 'applies_when', 'old_law', 'sources', 'status')}
    m.update({'override_id': ov['id'], 'kind': ov['kind'], 'mode': ov.get('mode', 'replace'),
              'kb_field': ov.get('kb_field') or ov.get('fact_ids') or ov.get('paths'), 'why': ov.get('why'),
              'verified_on': ov.get('verified_on', e.get('verified_on'))})
    return m


def resolve_path(obj, path):
    """'categories.임금[24]' → (container, key). 마지막 토큰만 분리해 돌려준다."""
    toks = re.findall(r'([^.\[\]]+)|\[(\d+)\]', path)
    cur, parent, key = obj, None, None
    for name, idx in toks:
        parent, key = cur, (int(idx) if idx else name)
        cur = cur[key]
    return parent, key


# ---------------------------------------------------------------- procedure (molab 등)
def apply_procedure(data, ov):
    """parsed procedure JSON 에 override 적용. (before, after) 반환. from 불일치면 ValueError."""
    loc = ov['locator']
    if 'procedure_id' in loc:
        proc = next((p for p in data.get('procedures', []) if p.get('id') == loc['procedure_id']), None)
        if proc is None:
            raise ValueError('%s: procedure %s 없음' % (ov['id'], loc['procedure_id']))
        step = next((s for s in proc.get('steps', []) if s.get('step') == loc['step']), None)
        if step is None:
            raise ValueError('%s: step %s 없음' % (ov['id'], loc['step']))
        container, key = step, loc['field']
    else:
        container, key = data[loc['list']], loc['index']
    before = container[key]
    if ov['from'] not in before:
        raise ValueError('%s: 원문에 from 문자열이 없음 (원본이 바뀌었으면 registry override 를 갱신) — 현재값: %s' % (ov['id'], before[:120]))
    container[key] = before.replace(ov['from'], ov['to'])
    return before, container[key]


# ---------------------------------------------------------------- legal_facts
def apply_legal_facts(data, ov, meta):
    changed = []
    ids = set(ov['fact_ids'])
    for f in data['facts']:
        if f['id'] not in ids:
            continue
        before = copy.deepcopy({'statement': f.get('statement'), 'law_refs': f.get('law_refs')})
        if ov.get('mode') != 'confirm':
            st = f.get('statement', '')
            for a, b in ov.get('statement_replace', []):
                st = st.replace(a, b)
            f['statement'] = st
            m = ov.get('law_refs_map', {})
            f['law_refs'] = [m.get(r, r) for r in f.get('law_refs', [])]
            if 'exceptions' in f:
                f['exceptions'] = [_apply_pairs(x, ov.get('statement_replace', [])) for x in f['exceptions']]
        f['legal_status'] = 'verified_current'
        f['legal_override'] = meta
        if before['statement'] != f['statement'] or before['law_refs'] != f['law_refs']:
            changed.append((f['id'], before, {'statement': f['statement'], 'law_refs': f['law_refs']}))
    missing = ids - {f['id'] for f in data['facts']}
    if missing:
        raise ValueError('%s: fact id 없음 %s' % (ov['id'], sorted(missing)))
    return changed


def _apply_pairs(s, pairs):
    for a, b in pairs:
        s = s.replace(a, b)
    return s


# ---------------------------------------------------------------- amounts
def apply_amounts(data, ov, meta):
    changed = []
    for p in ov['paths']:
        container, key = resolve_path(data, p)
        item = container[key]
        before = copy.deepcopy(item)
        if ov.get('mode') != 'confirm':
            hit = False
            for a, b in ov.get('replace', []):
                for fld in ('context', 'text', 'statement'):
                    if isinstance(item.get(fld), str) and a in item[fld]:
                        item[fld] = item[fld].replace(a, b); hit = True
            if not hit:
                raise ValueError('%s: %s 에 replace 대상 문자열 없음 — 현재: %s' % (ov['id'], p, json.dumps(item, ensure_ascii=False)[:160]))
        for k, v in ov.get('set', {}).items():
            item[k] = v
        item['legal_status'] = 'verified_current'
        item['legal_override'] = meta
        if before != {k: v for k, v in item.items() if k not in ('legal_status', 'legal_override')}:
            changed.append((p, before, {k: v for k, v in item.items() if k not in ('legal_status', 'legal_override')}))
        else:
            changed.append((p, before, None))   # confirm: 값 변경 없음
    return changed


# ---------------------------------------------------------------- build
def _header(kind, src, reg):
    return {
        '_generated': 'scripts/legal_overrides.py build — 원본 %s 은 수정하지 않음. 이 파일을 직접 고치지 말 것(재생성 시 덮어씀)' % src,
        '_registry': 'scripts/legal_volatile_registry.json (schema %s)' % reg.get('schema_version'),
        '_legal_status_legend': reg['status_legend'],
        '_rule': '법정형·기한·금액 인용은 legal_status=verified_current 항목만 현행으로 쓴다. unverified_since_extraction 은 추출 시점 원문이므로 현행 단정 금지',
    }


def build_domain(reg, dom, write=True):
    out = {}
    changes = []
    for kind, fname in (('legal_facts', 'legal_facts.json'), ('amounts', 'amounts.json')):
        src = 'kb/%s/%s' % (dom, fname)
        if not os.path.exists(os.path.join(ROOT, src)):
            continue
        data = _load_json(src)
        for ov in reg['overrides']:
            if ov['kind'] != kind or _rel(ov['file']) != src:
                continue
            meta = _entry_meta(reg, ov)
            if kind == 'legal_facts':
                for fid, b, a in apply_legal_facts(data, ov, meta):
                    changes.append((ov['id'], src, fid, b, a))
            else:
                for p, b, a in apply_amounts(data, ov, meta):
                    changes.append((ov['id'], src, p, b, a))
        # override 없는 항목 상태 표시
        if kind == 'legal_facts':
            for f in data['facts']:
                if 'legal_status' not in f:
                    f['legal_status'] = 'unverified_since_extraction'
                    f['legal_note'] = UNVERIFIED_NOTE
        else:
            for cat, arr in data.get('categories', {}).items():
                for it in arr:
                    if isinstance(it, dict) and 'legal_status' not in it:
                        it['legal_status'] = 'unverified_since_extraction'
        merged = dict(_header(kind, src, reg))
        merged['_overrides'] = {ov['id']: _full_meta(reg, ov) for ov in reg['overrides'] if ov['kind'] == kind and _rel(ov['file']) == src}
        merged.update(data)
        out[kind] = merged
        if write:
            dst = os.path.join(ROOT, 'kb', dom, fname.replace('.json', '_current.json'))
            json.dump(merged, open(dst, 'w', encoding='utf8', newline='\n'), ensure_ascii=False, indent=2)
    return out, changes


def build(write=True):
    reg = load_registry()
    all_changes = []
    for dom in CURRENT_DOMAINS:
        _, ch = build_domain(reg, dom, write)
        all_changes += ch
    return all_changes


# ---------------------------------------------------------------- check (게이트에서 호출)
def check(verbose=True):
    """반환: 문제 목록(빈 리스트면 통과).
    1) procedure override: 원본 파일에 from 문자열이 있어야 한다(없으면 원본이 바뀐 것 → override 갱신 필요)
    2) legal_facts/amounts override: build 가 예외 없이 끝나야 한다
    3) kb/{domain}/*_current.json 이 지금 build 한 결과와 같아야 한다(원본·registry 가 바뀌었는데 재생성 안 함)
    4) procedure-data-generated.ts 에 procedure override 의 to 가 있고 from 이 없어야 한다(재생성 안 함)
    """
    reg = load_registry()
    problems = []
    for ov in reg['overrides']:
        if ov['kind'] != 'procedure':
            continue
        for f in ov['files']:
            try:
                apply_procedure(_load_json(f), ov)
            except Exception as ex:
                problems.append('OVERRIDE_SOURCE_MISMATCH %s %s: %s' % (ov['id'], f, ex))
    try:
        for dom in CURRENT_DOMAINS:
            built, _ = build_domain(reg, dom, write=False)
            for kind, merged in built.items():
                dst = os.path.join(ROOT, 'kb', dom, '%s_current.json' % kind)
                if not os.path.exists(dst):
                    problems.append('CURRENT_FILE_MISSING %s — `python -I -X utf8 scripts/legal_overrides.py build` 실행' % _rel(os.path.relpath(dst, ROOT)))
                    continue
                on_disk = json.load(open(dst, encoding='utf8'))
                if on_disk != merged:
                    problems.append('CURRENT_FILE_STALE %s — 원본 또는 registry 가 바뀜. build 재실행' % _rel(os.path.relpath(dst, ROOT)))
    except Exception as ex:
        problems.append('OVERRIDE_APPLY_ERROR %s' % ex)
    gen = os.path.join(ROOT, 'web', 'src', 'data', 'procedure-data-generated.ts')
    if os.path.exists(gen):
        t = open(gen, encoding='utf8').read()
        for ov in reg['overrides']:
            if ov['kind'] != 'procedure' or 'procedure_id' not in ov['locator']:
                continue   # penalties 같은 미소비 필드는 생성물에 없음
            if json.dumps(ov['to'], ensure_ascii=False)[1:-1] not in t:
                problems.append('GENERATED_NOT_OVERRIDDEN %s — `node scripts/generate-procedure-data.mjs` 재실행' % ov['id'])
            if json.dumps(ov['from'], ensure_ascii=False)[1:-1] in t:
                problems.append('GENERATED_HAS_OLD_TEXT %s — 재생성 필요' % ov['id'])
    if verbose:
        for p in problems:
            print(p)
        print('legal_overrides check:', 'OK' if not problems else '%d problem(s)' % len(problems),
              '| overrides:', len(reg['overrides']), '| domains:', CURRENT_DOMAINS)
    return problems


# ---------------------------------------------------------------- diff / show
def diff():
    reg = load_registry()
    print('# procedure overrides')
    for ov in reg['overrides']:
        if ov['kind'] != 'procedure':
            continue
        for f in ov['files']:
            b, a = apply_procedure(_load_json(f), ov)
            print('\n[%s] %s :: %s' % (ov['id'], f, ov['kb_field']))
            print('  전:', b)
            print('  후:', a)
    print('\n# legal_facts / amounts overrides')
    for oid, src, where, b, a in build(write=False):
        print('\n[%s] %s :: %s' % (oid, src, where))
        if a is None:
            print('  확인(변경 없음):', json.dumps(b, ensure_ascii=False)[:200])
            continue
        for k in a:
            if b.get(k) != a.get(k):
                print('  전 %s: %s' % (k, json.dumps(b.get(k), ensure_ascii=False)[:300]))
                print('  후 %s: %s' % (k, json.dumps(a.get(k), ensure_ascii=False)[:300]))


def show(dom=None):
    reg = load_registry()
    rows = []
    for e in reg['entries']:
        if dom and dom not in (e.get('used_in', '') + ' '.join(e.get('kb_fields', []))) and not any(dom in _rel(f) for ov in reg['overrides'] if ov['entry'] == e['id'] for f in (ov.get('files') or [ov.get('file', '')])):
            continue
        cur = e.get('current', {}).get('penalty') if isinstance(e.get('current'), dict) else None
        rows.append('%-18s %s %s | 현행: %s | 시행 %s | 구법: %s | %s | 확인 %s' % (
            e['id'], e['law'], e.get('article', ''), cur or ' / '.join(e.get('expect', [])), e.get('effective', '-'),
            (e.get('old_law') or {}).get('penalty', '-'), e.get('status'), e.get('verified_on')))
    print('\n'.join(rows) or '(해당 도메인 항목 없음)')
    print('\n# overrides')
    for ov in reg['overrides']:
        files = ov.get('files') or [ov.get('file')]
        if dom and not any(dom in _rel(f) for f in files):
            continue
        print('%-6s %-12s %s → %s' % (ov['id'], ov['kind'], ', '.join(files), ov.get('kb_field') or ov.get('fact_ids') or ov.get('paths')))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'check'
    if cmd == 'build':
        ch = build(write=True)
        print('built %s → kb/{domain}/legal_facts_current.json, amounts_current.json | changed items: %d' % (CURRENT_DOMAINS, len([c for c in ch if c[4] is not None])))
    elif cmd == 'check':
        sys.exit(1 if check() else 0)
    elif cmd == 'diff':
        diff()
    elif cmd == 'show':
        show(sys.argv[2] if len(sys.argv) > 2 else None)
    else:
        raise SystemExit(__doc__)
