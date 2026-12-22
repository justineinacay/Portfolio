#!/usr/bin/env python3
"""Check published links and discover public repo candidates; never expose new repos automatically."""
import concurrent.futures, datetime, json, os, pathlib, re, urllib.error, urllib.parse, urllib.request
ROOT=pathlib.Path(__file__).resolve().parent
SOURCE=(ROOT/'catalogue.js').read_text()
records=json.loads(re.search(r'window.JL_V9_DATA.projects = (.*);',SOURCE)[1])
def request(url, api=False):
    headers={'User-Agent':'PortfolioCatalogue/1.0'}
    if api and os.getenv('GH_TOKEN'):
        headers.update({'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Accept':'application/vnd.github+json'})
    return urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=12)
def check(p):
    row={'id':p['id'],'url':p.get('url'),'state':'no_public_link'}
    if not row['url']: return row
    try:
        with request(row['url']) as r:
            row.update(state='reachable' if r.status==200 else 'review',http_status=r.status)
    except urllib.error.HTTPError as e: row.update(state='review',http_status=e.code)
    except Exception: row['state']='unverified'
    return row
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
    rows=list(ex.map(check,records))
checked=datetime.datetime.now(datetime.timezone.utc).date().isoformat()
(ROOT/'project-registry.json').write_text(json.dumps({'checked':checked,'projects':rows},indent=2)+'\n')
# Only public repositories from known portfolio owner accounts. Candidates stay in the review artifact.
known=set()
owners={'justineinacay','ourcollectives','ourcodecollectives','ourcreativecollectives'}
for p in records:
    u=urllib.parse.urlparse(p.get('url',''))
    if u.hostname and u.hostname.endswith('.github.io'):
        owner=u.hostname.removesuffix('.github.io'); owners.add(owner)
        if u.path.strip('/'): known.add((owner+'/'+u.path.strip('/').split('/')[0]).lower())
candidates=[]; failures=[]
if os.getenv('GH_TOKEN'):
    for owner in sorted(owners):
        try:
            for page in range(1,11):
                with request(f'https://api.github.com/users/{owner}/repos?type=public&per_page=100&page={page}',True) as r: repos=json.load(r)
                for repo in repos:
                    if repo.get('private') is False and not repo.get('fork') and not repo.get('archived') and repo['full_name'].lower() not in known:
                        candidates.append({k:repo.get(k) for k in ('full_name','html_url','homepage','pushed_at')})
                if len(repos)<100: break
        except Exception: failures.append(owner)
pathlib.Path(os.getenv('CATALOGUE_REPORT','catalogue-review.json')).write_text(json.dumps({'checked':checked,'candidates':candidates,'discovery_unavailable':failures,'review_required':True,'links_needing_review':[r for r in rows if r['state'] in ('review','unverified')]},indent=2)+'\n')
print(f'Checked {len(rows)} projects; {sum(r["state"]=="reachable" for r in rows)} reachable; {len(candidates)} public candidates for manual review.')
