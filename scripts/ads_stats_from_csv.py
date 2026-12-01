# -*- coding: utf-8 -*-
"""광고주 제안용 트래픽 실측 집계 v2 (GA4 탐색 CSV export → 표). 2026-12-01

입력 폴더(docs/ads/01_TRAFFIC_STATS_PROCEDURE.md §3 의 파일명):
  users_country_channel.csv   국가, 세션 기본 채널 그룹 | 활성 사용자, 세션, 참여 세션수, 참여율, 세션당 이벤트, 세션당 평균 참여 시간, 이벤트 수
  home_page.csv               국가 | 조회수, 세션, 활성 사용자            (페이지 경로 '/' 필터)
  events_by_name_country.csv  이벤트 이름, 국가 | 이벤트 수, 총 사용자
  unique_start_users.csv      국가 | 총 사용자  (이벤트 이름 = situation_start 정확히 일치. chat_start 는 페이지 진입이라 시작자에 넣지 않음)
  unique_complete_users.csv   국가 | 총 사용자  (chat_complete|situation_complete)
  events_by_domain.csv        (선택) 이벤트 이름, guide_domain | 이벤트 수, 총 사용자
출력: analysis/lawyer_ads_prep_20261201/traffic_<folder>.md — 실측값만, 없는 파일은 '[실측 후 기입]'.
원칙: 사용자·세션·페이지뷰·이벤트를 섞지 않는다. 행별 사용자를 합산하지 않는다(국가 단위 KR 행만 읽는다).
      Unassigned 를 채널 이름만으로 빼지 않는다. 의심 세그먼트는 3조건(참여율<10%, 세션당 이벤트≤2, 평균 참여시간<3초) 모두 충족 시.
사용: python -I -X utf8 scripts/ads_stats_from_csv.py data/ads/ga4/20261201
"""
import os, sys, csv, collections, io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KR = {'South Korea', '한국', 'Korea', '대한민국', 'Republic of Korea'}
START = ('chat_start', 'situation_start')
COMPLETE = ('chat_complete', 'situation_complete')
SIGNALS = ('cta_click', 'expert_modal_view', 'expert_waitlist_click')
NA = '[실측 후 기입]'

COLS = {
    'country': ('국가', 'Country'),
    'channel': ('세션 기본 채널 그룹', 'Session default channel group'),
    'users': ('활성 사용자', 'Active users'),
    'total_users': ('총 사용자', 'Total users'),
    'sessions': ('세션', 'Sessions'),
    'engaged': ('참여 세션수', '참여 세션 수', 'Engaged sessions'),
    'eng_rate': ('참여율', 'Engagement rate'),
    'ev_per_sess': ('세션당 이벤트', 'Events per session'),
    'avg_eng': ('세션당 평균 참여 시간', 'Average engagement time per session'),
    'events': ('이벤트 수', 'Event count'),
    'views': ('조회수', 'Views'),
    'event': ('이벤트 이름', 'Event name'),
    'domain': ('guide_domain', 'page_domain', 'domain'),
}


def rows(folder, name):
    p = os.path.join(folder, name)
    if not os.path.exists(p):
        return None
    with open(p, encoding='utf-8-sig') as f:
        lines = [l for l in f if not l.startswith('#') and l.strip()]
    return list(csv.DictReader(lines))


def col(r, key):
    for n in COLS[key]:
        for k in r:
            if k and k.strip() == n:
                return r[k]
    return None


def num(v):
    if v is None:
        return None
    s = str(v).replace(',', '').replace('%', '').strip()
    if s in ('', '-'):
        return None
    try:
        return float(s)
    except ValueError:
        return None


def rate(v):
    """참여율: GA4 export 가 0.12 또는 12% 로 올 수 있다 → 0~1 로 정규화."""
    x = num(v)
    if x is None:
        return None
    return x / 100.0 if x > 1 else x


def is_kr(c):
    return (c or '').strip() in KR


def fmt(x):
    return NA if x is None else ('%d' % x if float(x).is_integer() else '%.1f' % x)


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(2)
    folder = sys.argv[1]
    label = os.path.basename(folder.rstrip('/\\'))
    out = ['# 트래픽 실측 (GA4 export %s)' % label, '',
           '정의: docs/ads/01_TRAFFIC_STATS_PROCEDURE.md §1·§3. 값은 export 그대로이며 환산·추정하지 않았다. 단위를 반드시 함께 읽는다.', '',
           '제안서 기간: 2026-11-01 ~ 2026-11-30 만 사용. export 품질 확인(01 §3-2 기준점·샘플링·(other)·행 수): ' + (io.open(os.path.join(folder, 'export_notes.txt'), encoding='utf-8').read().strip().replace('\n', ' / ') if os.path.exists(os.path.join(folder, 'export_notes.txt')) else '**export_notes.txt 없음 — 기준점·샘플링 여부 미확인, 제안서에 쓰기 전 확인 필요**'), '']

    # ── 1·2. 국내 사용자 + 자동화 의심 세그먼트 ──
    r = rows(folder, 'users_country_channel.csv')
    kr_total_users = kr_total_sessions = None
    if r is None:
        out += ['## 1·2. 국내 사용자', '', '| 국내 사용자(전체)=공식 UV | %s |' % NA, '| (참고) 의심 세그먼트 제외 시 | %s |' % NA, '']
    else:
        segs, foreign = [], collections.Counter()
        for x in r:
            c, ch = (col(x, 'country') or '').strip(), (col(x, 'channel') or '').strip()
            u, s = num(col(x, 'users')) or 0, num(col(x, 'sessions')) or 0
            if not is_kr(c):
                foreign[c or '(not set)'] += u
                continue
            er, eps, aet = rate(col(x, 'eng_rate')), num(col(x, 'ev_per_sess')), num(col(x, 'avg_eng'))
            conds = [er is not None and er < 0.10, eps is not None and eps <= 2, aet is not None and aet < 3]
            verdict = '의심(참고치에서만 제외, 봇 확정 아님)' if all(conds) else ('검토(포함)' if sum(conds) == 2 else '정상')
            segs.append((ch or '(not set)', u, s, er, eps, aet, verdict))
        kr_total_users = sum(x[1] for x in segs)      # 국가×채널 행 합 — 사용자 중복 가능성 주석
        kr_total_sessions = sum(x[2] for x in segs)
        excluded_u = sum(x[1] for x in segs if x[6].startswith('의심'))
        out += ['## 1·2. 국내 사용자 (국가 = 대한민국)', '',
                '| 지표 | 값 | 단위 | 비고 |', '|---|---|---|---|',
                '| **국내 사용자(전체) = 공식 UV** | %s | 사용자 | 채널 행 합산값. 같은 사용자가 두 채널에 걸치면 중복될 수 있음 → GA4 보고서에서 국가=KR 단일 행의 활성 사용자를 확인해 그 값으로 덮어쓴다 |' % fmt(kr_total_users),
                '| 국내 세션 | %s | 세션 | 사용자와 다른 단위 |' % fmt(kr_total_sessions),
                '| (참고) 국내 사용자 — 자동화 의심 세그먼트 제외 시 | %s | 사용자 | 공식 UV 아님. 아래 표에서 "의심" 행의 사용자만 뺀 참고값. 의심 = 확정 아님, Unassigned 는 채널 이름만으로 빼지 않음 |' % fmt(kr_total_users - excluded_u),
                '| (참고) 의심 세그먼트 사용자 | %s | 사용자 | 공식 UV 에서 빼지 않음 |' % fmt(excluded_u), '',
                '### 채널별 세그먼트 (의심 판정: 참여율<10% AND 세션당 이벤트≤2 AND 평균 참여시간<3초)', '',
                '| 채널 | 사용자 | 세션 | 참여율 | 세션당 이벤트 | 평균 참여시간(초) | 판정 |', '|---|---|---|---|---|---|---|']
        for ch, u, s, er, eps, aet, v in sorted(segs, key=lambda t: -t[1]):
            out.append('| %s | %s | %s | %s | %s | %s | %s |' % (ch, fmt(u), fmt(s), NA if er is None else '%.1f%%' % (er * 100), fmt(eps), fmt(aet), v))
        out += ['', '### 해외 사용자 (국내 수치에 포함되지 않음, 참고)', '', '| 국가 | 사용자 |', '|---|---|']
        for c, u in foreign.most_common(8):
            out.append('| %s | %s |' % (c, fmt(u)))
        out.append('')

    # ── 3. 홈페이지 ──
    r = rows(folder, 'home_page.csv')
    out += ['## 3. 홈페이지 `/`', '']
    if r is None:
        out += ['| 조회수 / 세션 / 사용자 | %s |' % NA, '']
    else:
        kr = [x for x in r if is_kr(col(x, 'country'))] or r
        scope = 'KR' if any(is_kr(col(x, 'country')) for x in r) else '전체(국가 열 없음)'
        pv = sum(num(col(x, 'views')) or 0 for x in kr); se = sum(num(col(x, 'sessions')) or 0 for x in kr); us = sum(num(col(x, 'users')) or 0 for x in kr)
        out += ['| 지표 | 값 | 단위 |', '|---|---|---|',
                '| `/` 조회수 (%s) | %s | 페이지뷰 |' % (scope, fmt(pv)),
                '| `/` 세션 (%s) | %s | 세션 |' % (scope, fmt(se)),
                '| `/` 사용자 (%s) | %s | 사용자 |' % (scope, fmt(us)), '']

    # ── 4·6·9. 이벤트별 (각각, 합산 안 함) ──
    r = rows(folder, 'events_by_name_country.csv')
    out += ['## 4·6·9. 진단 이벤트 — 각각 집계 (chat_start = /chat **페이지 진입**(진단 시작 아님), situation_start = /diagnosis **첫 답변**(실제 시작), *_complete = 결과 화면 도달(완료) → 더하지 않음. /chat 첫 답변은 이벤트 없음 → 측정 불가)', '']
    if r is None:
        out += ['| chat_start / situation_start / chat_complete / situation_complete | %s |' % NA, '']
    else:
        agg = {}
        has_kr = any(is_kr(col(x, 'country')) for x in r)
        for x in r:
            if has_kr and not is_kr(col(x, 'country')):
                continue
            e = (col(x, 'event') or '').strip()
            a = agg.setdefault(e, [0, 0])
            a[0] += num(col(x, 'events')) or 0; a[1] += num(col(x, 'total_users')) or 0
        scope = 'KR' if has_kr else '전체(국가 열 없음)'
        out += ['| 이벤트 (%s) | 이벤트 수 | 총 사용자 | 발사 시점 |' % scope, '|---|---|---|---|']
        when = {'chat_start': '/chat 페이지 진입(답변 전, 진단 시작 아님)', 'situation_start': '/diagnosis 첫 답변', 'chat_complete': '/chat 결과 카드', 'situation_complete': '/diagnosis 결과',
                'cta_click': '스포크·결과 CTA 클릭', 'expert_modal_view': '결과 카드 "전문가 상담 안내 보기"', 'expert_waitlist_click': '대기 신청 클릭'}
        for e in START + COMPLETE + SIGNALS:
            ev, us = agg.get(e, [None, None])
            out.append('| `%s` | %s | %s | %s |' % (e, fmt(ev), fmt(us), when[e]))
        cc, sc = agg.get('chat_complete', [0, 0])[0], agg.get('situation_complete', [0, 0])[0]
        cs, ss = agg.get('chat_start', [0, 0])[0], agg.get('situation_start', [0, 0])[0]
        out += ['', '| 경로별 완료율 (이벤트 수 기준) | 값 |', '|---|---|',
                '| /chat: chat_complete ÷ chat_start (진입→완료, 시작→완료 아님) | %s |' % ('%.1f%%' % (100 * cc / cs) if cs else NA),
                '| /diagnosis: situation_complete ÷ situation_start | %s |' % ('%.1f%%' % (100 * sc / ss) if ss else NA), '']

    # ── 5·7. 고유 시작자·완료자 (GA4 중복 제거) ──
    out += ['## 5·7. 고유 진단 시작자·완료자 (이벤트 필터 보고서의 총 사용자 = GA4 중복 제거값, 사용자 단위). /chat 페이지 진입자는 §4 의 chat_start 총 사용자(참고)', '',
            '| 지표 | 값 | 단위 |', '|---|---|---|']
    for name, lab in (('unique_start_users.csv', '고유 진단 시작자 (situation_start 만 — chat_start 는 페이지 진입이라 제외)'), ('unique_complete_users.csv', '고유 진단 완료자 (chat_complete ∪ situation_complete)')):
        r = rows(folder, name)
        if r is None:
            out.append('| %s | %s | 사용자 |' % (lab, NA)); continue
        kr = [x for x in r if is_kr(col(x, 'country'))]
        v = sum(num(col(x, 'total_users')) or 0 for x in (kr or r))
        out.append('| %s (%s) | %s | 사용자 |' % (lab, 'KR' if kr else '전체', fmt(v)))
    out.append('')

    # ── 8. 분야별 ──
    r = rows(folder, 'events_by_domain.csv')
    out += ['## 8. 분야별 진단 완료 (광고 수용 인원 산정 근거)', '']
    if r:
        by = collections.defaultdict(lambda: [0, 0])
        for x in r:
            e = (col(x, 'event') or '').strip()
            if e in COMPLETE:
                d = (col(x, 'domain') or '(not set)').strip()
                by[d][0] += num(col(x, 'events')) or 0; by[d][1] += num(col(x, 'total_users')) or 0
        out += ['| 분야 | 완료 이벤트 | 완료 사용자(행 내 중복 제거) | 월 수용 광고주 수 = min(완료 사용자/150, 3) |', '|---|---|---|---|']
        for d, (ev, us) in sorted(by.items(), key=lambda t: -t[1][1]):
            out.append('| %s | %s | %s | %d |' % (d, fmt(ev), fmt(us), min(int(us // 150), 3)))
    else:
        out.append('events_by_domain.csv 없음 — GA4 맞춤 측정기준(guide_domain) 미등록이면 "측정 불가" 로 둔다. chat_start 는 매개변수명이 page_domain 이라 시작 분해는 별도.')
    out.append('')

    dst = os.path.join(ROOT, 'analysis', 'lawyer_ads_prep_20261201', 'traffic_%s.md' % label)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(dst, 'w', encoding='utf8') as f:
        f.write('\n'.join(out) + '\n')
    print('→', os.path.relpath(dst, ROOT)); print('\n'.join(out))


if __name__ == '__main__':
    main()
