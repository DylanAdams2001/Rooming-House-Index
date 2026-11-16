import re,json,sys
S,APP=sys.argv[1],sys.argv[2]; p=APP+'/lib/mock-data.ts'
src=open(p).read(); fc=json.load(open(S+'/filecount.json'))
def sub(m):
    sid,pc,body=m.group(1),m.group(2),m.group(0)
    n=fc.get(sid, fc.get(pc,0))
    return re.sub(r'numRoomingHouses: \d+',f'numRoomingHouses: {n}',body,count=1)
src,k=re.subn(r'id: "([^"]+)",\s*name: "[^"]+",\s*postcode: "(\d+)".*?numRoomingHouses: \d+',sub,src,flags=re.S)
print('curated updated',k)
src=src.replace("(registers.consumer.vic.gov.au/rhrsearch/browse, 1968 records, exported 25 Jul 2026 —\n// see lib/data/rooming-house-register-2026-07.json for the full postcode breakdown).",
 "(registers.consumer.vic.gov.au/rhrsearch/browse, 2112 records, exported 16 Nov 2026 —\n// see lib/data/rooming-house-register-2026-11.json for the full postcode breakdown).")
src=src.replace("lib/data/vic-suburbs-extra.json and rooming-house-register-2026-07.json","lib/data/vic-suburbs-extra.json and rooming-house-register-2026-11.json")
src=src.replace('dataUpdated: "25 Jul 2026"','dataUpdated: "16 Nov 2026"')
src=src.replace("split out here (reverse-geocoded from the Consumer Affairs Victoria register's postcode-level address list)","split out here (using the suburb named on each Consumer Affairs Victoria register entry)")
src=src.replace("split out here since it now has real verified rent data of its own. No addresses from this suburb have turned up in the CAV register scrape yet.\",\n    rentalTrend: rentalTrend(320)","split out here since it now has real verified rent data of its own.\",\n    rentalTrend: rentalTrend(320)")
src=src.replace("Golden Square is a Bendigo suburb with real verified rent data of its own. No addresses from this suburb have turned up in the CAV register scrape yet.","Golden Square is a Bendigo suburb with real verified rent data of its own.")
open(p,'w').write(src)
