# CAV rooming house register import

Last run 16 Nov 2026 (V2 PDF, 2112 records). Needs `pypdf` (use a throwaway venv).

1. Extract PDF text with pypdf to `v2.txt`
2. `parse.py v2.txt v2flat.txt` flattens it; `parse2.py v2flat.txt v2.json` gives {street, suburb, postcode}
3. Work out which records have no coords in lib/data/addresses -> `togeo.json`, then `geo.py <dir>` geocodes via OpenStreetMap Nominatim (Google key has no Geocoding API enabled)
4. `build.py <dir> <app> write` rewrites lib/data/addresses/*, vic-suburbs-extra.json, and a new rooming-house-register-YYYY-MM.json
5. `mock.py <dir> <app>` updates curated counts in lib/mock-data.ts. Check split suburbs with 0 houses (Kurunjang, Melton West) did not pick up the postcode total.

Edit the hard-coded bits in build.py first: extractedAt, totalRecords, NEW suburbs list, and the one malformed Seymour record.
Split postcodes (3020, 3021, 3028, 3214, 3216, 3337, 3555) are assigned by the suburb printed on each register entry.
