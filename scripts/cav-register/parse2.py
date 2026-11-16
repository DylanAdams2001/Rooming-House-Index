import re,sys,json,collections
t=open(sys.argv[1]).read()
chunks=t.split('Registered Email ')
# council names: doubled pattern "X X"
cnt=collections.Counter()
for c in chunks[1:]:
    w=c.split(' ')
    for n in range(1,6):
        a=' '.join(w[:n]); b=' '.join(w[n:2*n])
        if a==b: cnt[a]+=1
councils=sorted([c for c in cnt]+['Merri-bek City','Mitchell Shire','Mitchell','Northern Grampians Shire Council','Moorabool Shire Council','Swan Hill Rural City','Mount Alexander Shire','Mildura Rural City','Warrnambool City'],key=len,reverse=True)
recs=[];bad=[]
first=chunks[0]
body=[first]+chunks[1:-1]  # each record's main text ends right before 'Registered Email'
for c in body:
    s=c.strip()
    # strip leading contact council(s)
    for _ in range(3):
        for k in councils+['Mildur Rural City','Warrnamboo City','Swan Hill Rural Cit','Northern Grampians Shire Counc','Moorabool Shire Counc']:
            if s.startswith(k+' '):
                s=s[len(k)+1:]; break
    m=re.search(r'^(.*?)\s*\bVIC\s*(\d{4})\b',s)
    if not m: bad.append(c[:200]); continue
    addr=m.group(1).strip(); pc=m.group(2)
    mm=re.match(r'^(.*?)\s*((?:[A-Z][A-Z\'\-]+\s*)+)$',addr)
    if mm: street,sub=mm.group(1).strip(),mm.group(2).strip()
    else: street,sub=addr,''
    pm=re.search(r'(?:^|\s)((?:Unit|Level|Room|Shop|Lot|Flat|Suite|Apt)?\s*\S*\d.*)$',street)
    if pm: street=pm.group(1).strip()
    recs.append({'street':street,'suburb':sub.title(),'postcode':pc,'raw':addr})
print(len(recs),'bad',len(bad),file=sys.stderr)
for b in bad[:10]: print('BAD',b,file=sys.stderr)
json.dump(recs,open(sys.argv[2],'w'),indent=0)
