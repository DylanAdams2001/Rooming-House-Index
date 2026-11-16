import re,sys,json
txt=open(sys.argv[1]).read()
lines=[l for l in txt.split('\n') if not re.match(r'^(\d\d/\d\d/\d{4}, \d\d:\d\d Browse|https://registers|Local council Full address)',l)]
t=' '.join(l.strip() for l in lines)
t=re.sub(r'\s+',' ',t)
# start after header
i=t.find('All rooming houses.'); t=t[i+19:]
parts=re.split(r'\bRegistered (?:Email|Phone|Website)?\s*',t)
recs=[];bad=[]
# each record: [council][address] VIC dddd [operator][abn digits]; trailing council contact belongs to start of next part
# council contact name prefixes next part: next part = "<contact> <council> <address>...". contact==council typically.
prev_contact=None
chunks=re.split(r'(?:Registered) Email ',t)
out=[]
for k,c in enumerate(chunks):
    out.append(c)
recs=[]
# Simplify: find all "X VIC dddd" with preceding council: use known council list from 'Registered Email <Council>' tail
councils=set()
for m in re.finditer(r'Registered Email ((?:[A-Z][a-zA-Z\-]*\s)+?(?:City|Shire|Council|Borough|Rural City|Melbourne|Yarra|Bayside|Boroondara|Darebin|Merri-bek|Moreland|Monash|Whitehorse|Kingston|Knox|Hobsons Bay|Maribyrnong|Banyule|Brimbank|Hume|Melton|Wyndham|Whittlesea|Nillumbik|Manningham|Maroondah|Glen Eira|Stonnington|Port Phillip|Frankston|Casey|Cardinia|Dandenong|Mornington Peninsula)\b)',t):
    pass
print(len(t))
open(sys.argv[2],'w').write(t)
