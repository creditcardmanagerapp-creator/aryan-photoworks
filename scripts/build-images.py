#!/usr/bin/env python3
"""Makes web copies (1800px) + thumbnails (900px) of the originals and writes src/data/images.json.
Photo -> couple/category assignment lives in scripts/photo-map.json. Originals are never modified."""
import json, os, re, subprocess, shutil
from concurrent.futures import ThreadPoolExecutor
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '..')
SOURCES = ['/Users/bhartijindal/Developer/Aryan Website/for website APW', '/Users/bhartijindal/Downloads/for website APW']
out = os.path.join(root, 'public/images'); shutil.rmtree(out, ignore_errors=True)
os.makedirs(out + '/full'); os.makedirs(out + '/thumb')
entries = json.load(open(os.path.join(here, 'photo-map.json')))

def find(key):
    for s in SOURCES:
        p = os.path.join(s, key)
        if os.path.exists(p): return p
    raise FileNotFoundError(key)

def job(e):
    name = f"{e['story']}-{e['order']:03d}.jpg"; src = find(e['key'])
    subprocess.run(['sips', '-Z', '1800', '-s', 'format', 'jpeg', '-s', 'formatOptions', '74', src, '--out', f'{out}/full/{name}'], capture_output=True)
    subprocess.run(['sips', '-Z', '900', '-s', 'format', 'jpeg', '-s', 'formatOptions', '72', src, '--out', f'{out}/thumb/{name}'], capture_output=True)
    o = subprocess.run(['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', f'{out}/full/{name}'], capture_output=True, text=True).stdout
    w = int(re.search(r'pixelWidth: (\d+)', o).group(1)); h = int(re.search(r'pixelHeight: (\d+)', o).group(1))
    return {'src': f'/images/full/{name}', 'thumb': f'/images/thumb/{name}', 'w': w, 'h': h, 'cat': e['cat'], 'story': e['story'], 'orig': e['orig']}

with ThreadPoolExecutor(8) as ex: items = list(ex.map(job, entries))
# focal points (faces / saliency, from macOS Vision) keep crops on the subject
FOCUS = json.load(open(os.path.join(here, 'focus.json')))
for it in items:
    fx, fy, n = FOCUS[it['thumb'].split('/')[-1]]; it['fx'] = round(fx, 3); it['fy'] = round(min(0.9, fy + (0.05 if n else 0)), 3)
json.dump(items, open(os.path.join(root, 'src/data/images.json'), 'w'))
print(len(items), 'images')
