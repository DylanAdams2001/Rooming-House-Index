import json,re,time,urllib.request,urllib.parse,sys,os
S=sys.argv[1]
recs=json.load(open(S+'/togeo.json'))
outp=S+'/geo_out.json'
done=json.load(open(outp)) if os.path.exists(outp) else {}
UA={'User-Agent':'rooming-house-register-geocoder/1.0'}
def q(params):
    params.update(format='jsonv2',countrycodes='au',limit=1,addressdetails=1)
    url='https://nominatim.openstreetmap.org/search?'+urllib.parse.urlencode(params)
    for i in range(3):
        try:
            time.sleep(1.1)
            return json.load(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=30))
        except Exception as e: time.sleep(5)
    return []
for r in recs:
    k=r['street']+'|'+r['postcode']
    if k in done: continue
    st=r['street'].replace('ﬁ','fi').replace('ﬂ','fl')
    st=re.sub(r'^(?:Unit|Room|Level|Flat|Apt|Shop|Suite)\s*\S+\s*,?\s*','',st,flags=re.I)
    st=re.sub(r'^\d+[A-Za-z]?\s*[/,]?\s*(?=\d)','',st)   # unit numbers "1 25 X St" / "1/25"
    sub=r['suburb'] or ''
    if not sub:
        m=re.match(r'^(.*?\b(?:St|Street|Rd|Road|Ave|Avenue|Ct|Court|Dr|Drive|Cres|Crescent|Pde|Parade|Hwy|Highway|Gr|Grove|Pl|Place|Way|Tce|Terrace|Bvd|Boulevard|Cl|Close|Ln|Lane))\b\s*(.*)$',st,re.I)
        if m: st,sub=m.group(1),m.group(2)
    res=q({'street':st,'city':sub,'postalcode':r['postcode'],'state':'Victoria'}) if sub else []
    if not res: res=q({'street':st,'postalcode':r['postcode'],'state':'Victoria'})
    if not res: res=q({'q':f"{st}, {sub} VIC {r['postcode']}, Australia"})
    hit=None
    if res:
        a=res[0]; pc=a.get('address',{}).get('postcode','')
        ok = a.get('addresstype') in ('building','house','place','residential','amenity','office','shop','tourism','leisure','road','construction') or True
        hit={'lat':round(float(a['lat']),7),'lng':round(float(a['lon']),7),'type':a.get('addresstype'),'pc':pc,'name':a.get('display_name')}
    done[k]=hit
    json.dump(done,open(outp,'w'))
    print(len(done),k,'->',hit and (hit['type'],hit['pc']),flush=True)
