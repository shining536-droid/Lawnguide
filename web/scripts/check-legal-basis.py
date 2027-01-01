"""Collect all statutory references from the actual diagnostic result datasets.
Optional --online retrieves only the Ministry's public statutes. No customer data.
Run with Python 3, requests and beautifulsoup4 for the online option."""
from pathlib import Path
from datetime import date, datetime, timezone, timedelta
import re, json, sys, argparse, csv, time
from urllib.parse import urlencode
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict

base = Path(__file__).resolve().parents[2]
names = {'전자상거래법':'전자상거래등에서의소비자보호에관한법률','헌법':'대한민국헌법',
         '정보통신망법':'정보통신망이용촉진및정보보호등에관한법률','채무자회생법':'채무자회생및파산에관한법률','특정범죄가중처벌법':'특정범죄가중처벌등에관한법률',
         '집합건물법':'집합건물의소유및관리에관한법률','소음진동관리법':'소음ㆍ진동관리법',
         '환경분쟁조정법':'환경분쟁조정및환경피해구제등에관한법률'}

def normal(s):
    key=re.sub('[「」 ]','',s).replace('·','ㆍ')
    return names.get(key,key)

def parts(domain, line):
    prev='근로자퇴직급여보장법' if domain=='retirement' else ''
    if not re.search('제[0-9]+조',line):
        for name in line.split(','):yield normal(name),''
        return
    law=''
    # Distinguish ranges, different Acts joined by '및', and trailing titles with no article.
    def expand(m):
        a,b=map(int,m.groups())
        return ', '.join(f'제{i}조' for i in range(a,b+1)) if 0<=b-a<=50 else m[0]
    line=re.sub(r'제(\d+)조\s*(?:부터|~)\s*제(\d+)조',expand,line.partition('—')[0])
    line=re.sub(r'(?<=조) 및 (?=[^,]*제\d+조)',', ',line)
    for part in re.split(r'[,~](?![^(]*\))',line):
        m=re.search(r'제(\d+)조(?:의(\d+))?',part)
        if not m:
            title=normal(part).replace('동법',law or prev)
            if re.search(r'(?:법|규칙|시행령|별표\d+)(?:\([^)]*\))?$',title):
                yield title,''
            continue
        prefix=normal(part[:m.start()])
        if prefix:law=prefix.replace('동법',law or prev)
        if not law or law.startswith(('시행령','시행규칙')):
            raise ValueError('법령명을 식별할 수 없습니다. '+line)
        yield law,m[0]

def endpoint(law,article):
    if not article:
        if law.startswith('대법원'):return 'https://www.law.go.kr/판례/('+law[3:-2]+')'
        return 'https://www.law.go.kr/법령/'+law.split('(')[0].split('별표')[0].split('제32장')[0]
    nums=re.findall(r'\d+',article)
    key=nums[0].zfill(4)+(nums[1] if len(nums)>1 else '0').zfill(2)
    return 'https://www.law.go.kr/LSW/lsLinkProc.do?'+urlencode(dict(lsNm=law,joNo=key,mode=10))

def fetch(pair):
    import requests, bs4
    law,num=pair
    if not num or ((law,num)==('스토킹범죄의처벌등에관한법률','제17조의6') and day<'2027-04-22'):return
    dest=out/(law+'_'+num+'.json')
    if dest.exists() and json.loads(dest.read_text('utf8')).get('title'):return
    time.sleep(.45)
    url=endpoint(law,num)
    try:
        r=requests.get(url,timeout=12)
        r.raise_for_status()
        txt=' '.join(bs4.BeautifulSoup(r.content.decode('utf8','ignore'),'html.parser').stripped_strings)
        m=re.search(r'조문연혁\s*(.*?)\s*\[시행 (\d+)\.\s*(\d+)\.\s*(\d+)\.',txt)
        h=re.search(re.escape(num)+r'\s*(?:\(([^)]+)\)|(삭제))',txt)
        dt=date(*map(int,m.groups()[1:])).isoformat() if m else None
        title=(h[1] or h[2]) if h and m and normal(m[1])==law and dt<=day and not h[2] else ''
        # Constitution articles have no individually printed article titles.
        if law=="대한민국헌법" and m and normal(m[1])==law and dt<=day and re.search(re.escape(num)+r"\s*①",txt):
            title="조문 제목 없음"
        data=dict(url=url,dt=dt,title=title,source=txt,checked=day)
        dest.write_text(json.dumps(data,ensure_ascii=False),'utf8')
        if not title:print(law,num,dt,txt[:100],flush=True)
    except Exception as ex: print(law,num,str(ex)[:100],flush=True)

if __name__=='__main__':
    opts=argparse.ArgumentParser()
    opts.add_argument('--online',action='store_true')
    opts.add_argument('--out',type=Path,required=True)
    args=opts.parse_args()
    day=datetime.now(timezone(timedelta(hours=9))).date().isoformat()
    out=args.out/day
    out.mkdir(exist_ok=True,parents=True)
    sources=defaultdict(set)
    for f in sorted((base/'domains').glob('*/results.json')):
        for row in json.loads(f.read_text('utf8'))['results']:
            for line in row['legal_basis']:
                for pair in parts(f.parent.name,line):
                    sources[pair].add(f.parent.name+'/'+row['type_id'])
    print("Results",len(sources),sum(bool(n) for l,n in sources),"articles")
    for f in sorted((base/"domains"/"chat-config").glob("subtypes*.json")):
        def visit(v,trail):
            if isinstance(v,list):
                for i,a in enumerate(v):visit(a,trail+[str(i)])
            if isinstance(v,dict):
                for k,a in v.items():
                    if k=="legalBasis":
                        for pair in parts(trail[0],a):
                            sources[pair].add("chat/"+"/".join(trail))
                    else:visit(a,trail+[k])
        visit(json.loads(f.read_text("utf8")),[])
    print(len(sources),'pairs',sum(bool(n) for l,n in sources),'articles',flush=True)
    print([l for l,n in sources if not n],flush=True)
    for law,number in sources:
        if not law or re.search(r'[\\/:*?"<>|]',law):
            raise ValueError('법령명을 확인하세요. '+law)
    if args.online:
        with ThreadPoolExecutor(2) as pool:list(pool.map(fetch,sources))
    issues=0
    with (out/'citations.csv').open('w',encoding='utf-8-sig',newline='') as stream:
        write=csv.writer(stream).writerow
        write(['법령','조문','시행일','조문명','확인 범위','공식 링크','분야 및 결과'])
        for (l,n),used in sorted(sources.items()):
            file=out/(l+'_'+n+'.json')
            info=json.loads(file.read_text('utf8')) if file.exists() else {}
            good=info.get('title')
            pending=(l,n)==("스토킹범죄의처벌등에관한법률","제17조의6") and day<"2027-04-22"
            if pending:
                issues+=int(bool(good))
                write([l,n,"2027-04-22","피해자보호명령","시행 예정 • 현행 아님","https://www.law.go.kr/lsInfoP.do?efYd=20270422&lsiSeq=289995"," ".join(sorted(used))])
                continue
            issues+=int(bool(n and not good))
            write([l,n,info.get('dt'),good,'조문 존재·시행일 대조' if good else '직접 확인 필요' if n else '조 번호 없는 법령 인용',endpoint(l,n),' '.join(sorted(used))])
    print('Unverified numbered references',issues)
    if issues:sys.exit(1)
