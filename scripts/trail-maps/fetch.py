# Downloads each trail's ways from OpenStreetMap (Overpass API) into cache/<id>.osm.json.
# Usage: python3 scripts/trail-maps/fetch.py [id ...]   (public servers are often busy; it retries)
import json, os, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SERVERS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']
trails = {k: v for k, v in json.load(open(f'{HERE}/trails.json')).items() if k != '_'}
os.makedirs(f'{HERE}/cache', exist_ok=True)

for k in sys.argv[1:] or trails:
    t = trails[k]
    (lat, lng), r = t['trailhead'], t['radius']
    q = f'[out:json][timeout:60];way(around:{r},{lat},{lng})[highway~"path|footway|track|cycleway|bridleway|service|pedestrian"][name~"{t["match"]}",i];out geom tags;'
    data = urllib.parse.urlencode({'data': q}).encode()
    for attempt in range(6):
        req = urllib.request.Request(SERVERS[attempt % 2], data=data, headers={'User-Agent': 'borp-prototype/1.0'})
        try:
            res = json.load(urllib.request.urlopen(req, timeout=60))
            break
        except Exception as e:
            print(k, 'retrying:', e, flush=True)
            time.sleep(10 + attempt * 10)
    else:
        print(k, 'FAILED', flush=True)
        continue
    json.dump(res, open(f'{HERE}/cache/{k}.osm.json', 'w'))
    names = {}
    for el in res['elements']:
        n = el['tags'].get('name')
        names[n] = names.get(n, 0) + len(el.get('geometry', []))
    print(k, names, flush=True)
    time.sleep(5)
