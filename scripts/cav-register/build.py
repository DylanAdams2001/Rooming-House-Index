import json,re,glob,collections,math,sys,os
S,APP=sys.argv[1],sys.argv[2]; D=APP+'/lib/data'
def norm(s): return re.sub(r'\W','',s.lower())
recs=json.load(open(S+'/v2.json'))
recs.append({'street':'17 Alfred Street','suburb':'Seymour','postcode':'3660','raw':'17 Alfred Street Seymour'})
# coordinate sources
cache={}
for f in glob.glob(D+'/addresses/*.json'):
    pc=re.search(r'(\d{4})\.json',f).group(1)
    for a in json.load(open(f)): cache[(norm(a['street']),pc)]=(a['lat'],a['lng'])
geo=json.load(open(S+'/geo_out.json')) if os.path.exists(S+'/geo_out.json') else {}
# postcode centroids from existing data for sanity check
cent=collections.defaultdict(list)
for (k,pc),v in cache.items(): cent[pc].append(v)
extra=json.load(open(D+'/vic-suburbs-extra.json'))
for s in extra: cent.setdefault(s['postcode'],[(s['lat'],s['lng'])])
def km(a,b): return math.hypot((a[0]-b[0])*111,(a[1]-b[1])*88)
SPLIT={'3020':{'Sunshine':'sunshine-3020','Sunshine West':'sunshine-west-3020','Albion':'albion-3020','*':'sunshine-3020'},
 '3021':{'St Albans':'st-albans-3021','Albanvale':'albanvale-3021','Kealba':'kealba-3021','Kings Park':'albanvale-3021','*':'st-albans-3021'},
 '3028':{'Laverton':'laverton-3028','Altona Meadows':'altona-meadows-3028','*':'laverton-3028'},
 '3214':{'Corio':'corio-3214','*':'3214'},'3216':{'Marshall':'marshall-3216','*':'3216'},
 '3337':{'Kurunjang':'kurunjang-3337','Melton West':'melton-west-3337','*':'3337'},'3555':{'Golden Square':'golden-square-3555','*':'3555'}}
files=collections.defaultdict(list); counts=collections.Counter(); filecount=collections.Counter()
nocoord=[];rejected=[];newgeo=0
for r in recs:
    pc=r['postcode']; counts[pc]+=1
    fk=SPLIT[pc].get(r['suburb'],SPLIT[pc]['*']) if pc in SPLIT else pc
    filecount[fk]+=1
    c=cache.get((norm(r['street']),pc))
    if not c:
        g=geo.get(r['street']+'|'+pc)
        if g:
            ref=cent.get(pc)
            refc=(sum(x[0] for x in ref)/len(ref),sum(x[1] for x in ref)/len(ref)) if ref else None
            if g['pc']==pc or (refc and km(refc,(g['lat'],g['lng']))<15): c=(g['lat'],g['lng']); newgeo+=1
            else: rejected.append((r['street'],pc,g['pc'],g['name']))
    if c: files[fk].append({'street':r['street'],'lat':c[0],'lng':c[1]})
    else: nocoord.append(r['street']+' '+pc)
print('records',len(recs),'postcodes',len(counts),'geocoded new',newgeo,'no coords',len(nocoord),'rejected',len(rejected))
for x in rejected: print('  REJ',x)
mode=sys.argv[3] if len(sys.argv)>3 else 'dry'
allkeys=set(filecount)|{os.path.basename(f)[:-5] for f in glob.glob(D+'/addresses/*.json')}
if mode=='write':
    for fk in allkeys:
        pts=sorted(files.get(fk,[]),key=lambda a:a['street'])
        json.dump(pts,open(f"{D}/addresses/{fk}.json",'w'))
    old=json.load(open(D+'/rooming-house-register-2026-07.json'))
    new={'source':old['source'].replace('(manually exported by user as PDF)','(PDF export, V2)'),'sourceUrl':old['sourceUrl'],
         'extractedAt':'2026-11-16T19:18:00+11:00','totalRecords':2112,'recordsParsed':len(recs),
         'note':'Counts are number of registered rooming house addresses per postcode, parsed from the CAV register export of 16 Nov 2026. Replaces the 25 Jul 2026 export (rooming-house-register-2026-07.json).',
         'countsByPostcode':{k:counts[k] for k in sorted(counts)}}
    json.dump(new,open(D+'/rooming-house-register-2026-11.json','w'),indent=2); open(D+'/rooming-house-register-2026-11.json','a').write('\n')
    FIX={'3046':'Merri-bek City Council','3055':'Merri-bek City Council','3056':'Merri-bek City Council','3057':'Merri-bek City Council','3058':'Merri-bek City Council',
         '3280':'Warrnambool City Council','3374':'Northern Grampians Shire Council','3380':'Northern Grampians Shire Council','3498':'Mildura Rural City Council',
         '3500':'Mildura Rural City Council','3505':'Mildura Rural City Council','3549':'Swan Hill Rural City Council','3585':'Swan Hill Rural City Council',
         '3660':'Mitchell Shire Council','3756':'Mitchell Shire Council','3764':'Mitchell Shire Council'}
    NEW=[('parkville-3052','Parkville','3052','Melbourne City Council'),('maddingley-3340','Maddingley','3340','Moorabool Shire Council'),
         ('diggers-rest-3427','Diggers Rest','3427','Melton City Council'),('tyabb-3913','Tyabb','3913','Mornington Peninsula Shire Council'),
         ('wonthaggi-3995','Wonthaggi','3995','Bass Coast Shire Council')]
    for sid,name,pc,cn in NEW:
        pts=files[pc]; extra.append({'id':sid,'name':name,'postcode':pc,'council':cn,
            'lat':round(sum(p['lat'] for p in pts)/len(pts),7),'lng':round(sum(p['lng'] for p in pts)/len(pts),7),'numRoomingHouses':0})
    for s in extra:
        pc=s['postcode']
        if pc in FIX: s['council']=FIX[pc]
        fk=s['id'] if s['id'] in filecount or s['id'] in allkeys else pc
        s['numRoomingHouses']=filecount.get(fk,0)
    extra.sort(key=lambda s:(s['postcode'],s['name']))
    json.dump(extra,open(D+'/vic-suburbs-extra.json','w'),indent=2,ensure_ascii=False)
    json.dump(dict(filecount),open(S+'/filecount.json','w'),indent=1)
    print('written')
