# -*- coding: utf-8 -*-
"""광고주 제안용 트래픽 실측 집계 (GA4 CSV export → 표). 2026-12-01

입력 폴더(docs/ads/01_TRAFFIC_STATS_PROCEDURE.md §3 의 파일명):
  users_country_channel.csv  국가, 세션 기본 채널 그룹, 활성 사용자, 세션
  home_pageviews.csv         페이지 경로…, 조회수, 활성 사용자        (페이지 경로 '/' 필터)
  events_funnel.csv          이벤트 이름, 국가, 이벤트 수, 총 사용자
  events_by_domain.csv       (선택) 이벤트 이름, domain|guide_domain, 이벤트 수
출력: analysis/lawyer_ads_prep_20261201/traffic_<folder>.md  — 실측값만. 없는 파일은 '[실측 후 기입]'.
사용: python -I -X utf8 scripts/ads_stats_from_csv.py data/ads/ga4/20261201
"""
import os, sys, csv, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KR = {'South Korea', '한국', 'Korea', '대한민국'}
SUSPECT = {'Singapore', '싱가포르'}
START = {'chat_start', 'situation_start'}
COMPLETE = {'chat_complete', 'situation_complete'}

def rows(path):
    if not os.path.exists(path):
        return None
    with open(path, encoding='utf-8-sig') as f:
        lines = [l for l in f if not l.startswith('#')]
    return list(csv.DictReader(lines))

def pick(r, *names):
    for n in names:
        for k in r:
            if k and k.strip() == n:
                return r[k]
    return None

def num(v):
    try:
        return float(str(v).replace(',', '').strip())
    except (TypeError, ValueError):
        return 0.0

def main():
    folder = sys.argv[1]
    label = os.path.basename(folder.rstrip('/\\'))
    out = ['# 트래픽 실측 (GA4 export %s)' % label, '', '정의는 docs/ads/01_TRAFFIC_STATS_PROCEDURE.md §1. 아래 값은 export 그대로이며 환산·추정을 하지 않았다.', '']
    # 1) 국내 유효 방문자
    r = rows(os.path.join(folder, 'users_country_channel.csv'))
    if r is None:
        out.append('| 국내 유효 방문자(활성 사용자) | [실측 후 기입] |')
    else:
        kr_u = kr_s = sg_u = other_u = unassigned = 0
        for x in r:
            c = (pick(x, '국가', 'Country') or '').strip(); ch = (pick(x, '세션 기본 채널 그룹', 'Session default channel group') or '').strip()
            u, s = num(pick(x, '활성 사용자', 'Active users')), num(pick(x, '세션', 'Sessions'))
            if c in KR:
                if ch.lower() == 'unassigned':
                    unassigned += u
                else:
                    kr_u += u; kr_s += s
            elif c in SUSPECT:
                sg_u += u
            else:
                other_u += u
        out += ['| 지표 | 값 | 비고 |', '|---|---|---|',
                '| 국내 유효 방문자(활성 사용자, Unassigned 제외) | %d | 세션 %d. 국가×채널 행 합산이라 중복 사용자가 포함될 수 있음(GA4 사용자 합산 한계) → 제안서에는 "약" 없이 이 값과 정의를 함께 표기 |' % (kr_u, kr_s),
                '| 국내 Unassigned 사용자(제외분) | %d | 봇·리퍼러 누락 |' % unassigned,
                '| 싱가포르 사용자(의심 트래픽, 제외) | %d | |' % sg_u,
                '| 기타 해외 사용자(제외) | %d | |' % other_u]
    # 2) 홈 방문
    r = rows(os.path.join(folder, 'home_pageviews.csv'))
    if r is None:
        out.append('| 홈페이지(/) 조회수 / 활성 사용자 | [실측 후 기입] |')
    else:
        pv = sum(num(pick(x, '조회수', 'Views')) for x in r if (pick(x, '페이지 경로 및 화면 클래스', '페이지 경로', 'Page path and screen class', 'Page path') or '').strip() in ('/', ''))
        au = sum(num(pick(x, '활성 사용자', 'Active users')) for x in r if (pick(x, '페이지 경로 및 화면 클래스', '페이지 경로', 'Page path and screen class', 'Page path') or '').strip() in ('/', ''))
        out.append('| 홈페이지(/) 조회수 / 활성 사용자 | %d / %d | 국가 필터 없음(홈 export 에 국가 열이 없으면 전체) |' % (pv, au))
    # 3) 진단 시작·완료
    r = rows(os.path.join(folder, 'events_funnel.csv'))
    if r is None:
        out += ['| 진단 시작(chat_start+situation_start) | [실측 후 기입] |', '| 진단 완료(chat_complete+situation_complete) | [실측 후 기입] |']
    else:
        agg = collections.defaultdict(lambda: [0, 0])
        for x in r:
            e = (pick(x, '이벤트 이름', 'Event name') or '').strip(); c = (pick(x, '국가', 'Country') or '').strip()
            key = (e, 'KR' if c in KR else ('SG' if c in SUSPECT else 'OTHER') if c else 'ALL')
            agg[key][0] += num(pick(x, '이벤트 수', 'Event count')); agg[key][1] += num(pick(x, '총 사용자', 'Total users'))
        def tot(names, geo):
            return sum(agg[(e, geo)][0] for e in names), sum(agg[(e, geo)][1] for e in names)
        geo = 'KR' if any(k[1] == 'KR' for k in agg) else 'ALL'
        s_e, s_u = tot(START, geo); c_e, c_u = tot(COMPLETE, geo)
        out += ['| 진단 시작 (%s) | 이벤트 %d / 사용자 %d | chat_start+situation_start |' % (geo, s_e, s_u),
                '| 진단 완료 (%s) = 결과 카드 노출 | 이벤트 %d / 사용자 %d | chat_complete+situation_complete |' % (geo, c_e, c_u),
                '| 완료율 | %s | 완료 이벤트 / 시작 이벤트 |' % ('%.1f%%' % (100 * c_e / s_e) if s_e else '-')]
        for e in ('cta_click', 'expert_modal_view', 'expert_waitlist_click'):
            ev, us = agg[(e, geo)]
            out.append('| %s (%s) | 이벤트 %d / 사용자 %d | 변호사 상담 수요 신호 |' % (e, geo, ev, us))
    # 4) 분야 분해
    r = rows(os.path.join(folder, 'events_by_domain.csv'))
    if r:
        by = collections.Counter()
        for x in r:
            e = (pick(x, '이벤트 이름', 'Event name') or '').strip()
            if e in COMPLETE:
                by[(pick(x, 'domain', 'guide_domain') or '(not set)').strip()] += num(pick(x, '이벤트 수', 'Event count'))
        out += ['', '## 분야별 진단 완료(결과 카드 노출) — 광고 수용 인원 산정 근거', '', '| 분야 | 완료 수 | 월 수용 광고주 수 = min(완료/150, 3) |', '|---|---|---|']
        for d, v in by.most_common():
            out.append('| %s | %d | %d |' % (d, v, min(int(v // 150), 3)))
    else:
        out += ['', '분야별 분해: events_by_domain.csv 없음 — GA4 맞춤 측정기준(domain/guide_domain) 미등록이면 "측정 불가" 로 둔다.']
    dst = os.path.join(ROOT, 'analysis', 'lawyer_ads_prep_20261201', 'traffic_%s.md' % label)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, 'w', encoding='utf8').write('\n'.join(out) + '\n')
    print('→', os.path.relpath(dst, ROOT)); print('\n'.join(out))

if __name__ == '__main__':
    main()
