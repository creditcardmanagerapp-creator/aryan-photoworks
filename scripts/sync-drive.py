#!/usr/bin/env python3
"""Pulls photos from the Google Drive folder "Aryan Photoworks Website" into the site.

  1 Fixed Images (replace)   Hero (first 3 photos A-Z)  ·  About (first photo)  ·  Story (first 5 photos)   -> REPLACE the current photos
  2 Collections              Pre-wedding · Mehndi & Haldi · Wedding · Engagement                             -> EXTRA photos added to that gallery
  3 Portfolio                one folder per wedding ("01 Petals & Marigolds"); the site is built from these -> every photo shows in its story AND in the Work gallery of its category.
                             Name files  prewed_001_x.jpg / mehndi-haldi_002_x.jpg / wedding_003_x.jpg / engagement_004_x.jpg
                             (category_order_anything). A new folder = a new story.
  4 Selected Frames          any photos                                                                      -> ADDED to "A few moments we love"

The root folder (and everything inside) must be shared as "Anyone with the link: Viewer".
Works on a Mac and on Netlify's Linux build servers (needs Pillow; opencv-python-headless is optional, for faces).
Usage:  python3 scripts/sync-drive.py [ROOT_FOLDER_ID]      then  npm run build
"""
import json, os, re, subprocess, sys, html, urllib.request, shutil, hashlib, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS = None
try:
    import cv2
    FACES = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
except Exception:
    cv2 = None

ROOT_ID = sys.argv[1] if len(sys.argv) > 1 else '140oxDOUOJxVLNQ4CUBL4NeOP9BHeKacN'
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '..')
cache = os.path.join(here, '.drive-cache'); os.makedirs(cache, exist_ok=True)
out = os.path.join(root, 'public/images/drive')
UA = {'User-Agent': 'Mozilla/5.0'}

FAILED = []
focus_cache_path = os.path.join(here, 'focus-cache.json')
focus_cache = json.load(open(focus_cache_path)) if os.path.exists(focus_cache_path) else {}

def get(url):
    for attempt in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
        except Exception:
            if attempt == 3: raise
            time.sleep(2 * (attempt + 1))

def listing(fid):
    """[(id, name, is_folder)] of a shared folder, sorted A-Z."""
    page = get(f'https://drive.google.com/embeddedfolderview?id={fid}#list').decode('utf8', 'ignore')
    items = []
    for m in re.finditer(r'<div class="flip-entry" id="entry-([^"]+)".*?<div class="flip-entry-title">(.*?)</div>', page, re.S):
        eid, name = m.group(1), html.unescape(m.group(2)).strip()
        seg = page[m.start(): m.start() + 1500]
        items.append((eid, name, '/folders/' + eid in seg))
    return sorted(items, key=lambda x: x[1].lower())

def sub(fid):
    return {n.lower(): (i, n) for i, n, f in listing(fid) if f}

def photos(fid):
    return [(i, n) for i, n, f in listing(fid) if not f and re.search(r'\.(jpe?g|png|webp|heic)$', n, re.I)]

# portfolio photo names look like  wedding_012_ary-3325.jpg  ->  category _ order _ camera name
CATS = {'prewed': 'prewed', 'pre-wedding': 'prewed', 'mehndi-haldi': 'mehndi-haldi', 'mehndi': 'mehndi-haldi', 'haldi': 'mehndi-haldi', 'wedding': 'wedding', 'engagement': 'engagement'}
def parse_name(name):
    m = re.match(r'^(prewed|pre-wedding|mehndi-haldi|mehndi|haldi|wedding|engagement)[_ ]+(\d+)[_ ]+(.+?)\.\w+$', name, re.I)
    if m: return CATS[m.group(1).lower()], m.group(3).lower()
    return 'wedding', re.sub(r'\.\w+$', '', name).lower()

def download(fid):
    p = os.path.join(cache, fid + '.bin')
    if not os.path.exists(p):
        try: data = get(f'https://drive.usercontent.google.com/download?id={fid}&export=download&confirm=t')
        except Exception as e:
            print('  download failed:', fid, e); FAILED.append(fid); return None
        if not (data[:3] == b'\xff\xd8\xff' or data[:8] == b'\x89PNG\r\n\x1a\n' or data[:4] == b'RIFF'):
            print('  skipped (not an image / not shared):', fid); FAILED.append(fid); return None
        open(p, 'wb').write(data)
    return p

def process(args):
    fid, name, folder = args
    src = download(fid)
    if not src: return None
    stem = hashlib.md5(fid.encode()).hexdigest()[:10]
    os.makedirs(f'{out}/{folder}', exist_ok=True)
    full, thumb = f'{out}/{folder}/{stem}.jpg', f'{out}/{folder}/{stem}-t.jpg'
    try:
        im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
        for size, dst, q in ((1800, full, 76), (900, thumb, 72)):
            c = im.copy(); c.thumbnail((size, size), Image.LANCZOS); c.save(dst, 'JPEG', quality=q, optimize=True, progressive=True)
            if dst == full: w, h = c.size
    except Exception as e:
        print('  could not read image:', name, e); FAILED.append(fid); return None
    rel = f'/images/drive/{folder}/{stem}'
    return {'src': rel + '.jpg', 'thumb': rel + '-t.jpg', 'w': w, 'h': h, 'orig': 'drive-' + stem, 'name': name}

def mac_focus(folder):
    """face / saliency focal points from macOS Vision (only on a Mac with swiftc)"""
    if sys.platform != 'darwin': return {}
    exe = os.path.join(here, '.focus')
    if not os.path.exists(exe):
        try:
            if subprocess.run(['swiftc', '-O', '-o', exe, os.path.join(here, 'focus.swift')], capture_output=True).returncode != 0: return {}
        except Exception: return {}
    try: return json.loads(subprocess.run([exe, f'{out}/{folder}'], capture_output=True, text=True).stdout or '{}')
    except Exception: return {}

def cv_focus(path):
    """face centre via OpenCV when a photo is not in the cache (Netlify)"""
    if cv2 is None: return None
    g = cv2.imread(path, cv2.IMREAD_GRAYSCALE)
    if g is None: return None
    H, W = g.shape
    f = FACES.detectMultiScale(g, 1.1, 6, minSize=(max(24, W // 25),) * 2)
    if len(f) == 0: return None
    tot = sum(w * h for x, y, w, h in f)
    fx = sum((x + w / 2) * w * h for x, y, w, h in f) / tot / W
    fy = sum((y + h / 2) * w * h for x, y, w, h in f) / tot / H
    return [fx, min(0.9, fy + 0.05)]

def focus(items, folder):
    """focal points so crops stay on the subject: saved cache first, then macOS Vision, then OpenCV faces"""
    todo = [it for it in items if os.path.basename(it['thumb'])[:-6] not in focus_cache]
    mac = mac_focus(folder) if todo else {}
    for it in items:
        stem = os.path.basename(it['thumb'])[:-6]
        v = focus_cache.get(stem)
        if v is None:
            k = os.path.basename(it['thumb'])
            if k in mac: v = [mac[k][0], min(0.9, mac[k][1] + (0.05 if mac[k][2] else 0))]
            else: v = cv_focus(f'{out}/{folder}/{k}')
            if v: focus_cache[stem] = [round(v[0], 3), round(v[1], 3)]
        if v: it['fx'], it['fy'] = round(v[0], 3), round(v[1], 3)

def run(listing_items, folder, keep_names=False):
    with ThreadPoolExecutor(6) as ex:
        res = [r for r in ex.map(process, [(i, n, folder) for i, n in listing_items]) if r]
    focus(res, folder)
    if not keep_names:
        for r in res: r.pop('name', None)
    return res

shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
top = sub(ROOT_ID)
if not top: sys.exit('Could not read the Drive folder. Share "Aryan Photoworks Website" as "Anyone with the link: Viewer" and try again.')
def find(prefix): return next((v for k, v in top.items() if k.startswith(prefix)), None)

data = {'hero': [], 'about': None, 'story': [], 'cats': {}, 'frames': [], 'stories': []}

fx = find('1')
if fx:
    s = sub(fx[0])
    if 'hero' in s: data['hero'] = run(photos(s['hero'][0])[:3], 'hero')
    if 'about' in s:
        a = run(photos(s['about'][0])[:1], 'about'); data['about'] = a[0] if a else None
    if 'story' in s: data['story'] = run(photos(s['story'][0])[:5], 'story')

col = find('2')
if col:
    ids = {'pre-wedding': 'prewed', 'mehndi & haldi': 'mehndi-haldi', 'wedding': 'wedding', 'engagement': 'engagement'}
    for k, (fid, _) in sub(col[0]).items():
        if k in ids: data['cats'][ids[k]] = run(photos(fid), 'cat-' + ids[k])

por = find('3')
if por:
    for k, (fid, name) in sorted(sub(por[0]).items()):
        title = re.sub(r'^\s*\d+\s*[-.)]?\s*', '', name).strip() or name
        items = run(photos(fid), 'story-' + re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-'), keep_names=True)
        for it in items:
            it['cat'], it['orig'] = parse_name(it.pop('name'))
        if items: data['stories'].append({'title': title, 'items': items})

fr = find('4')
if fr: data['frames'] = run(photos(fr[0]), 'frames')

if FAILED and (os.environ.get('CI') or os.environ.get('NETLIFY')):
    sys.exit(f'{len(FAILED)} photo(s) could not be fetched from Drive. Stopping so the live site keeps its last good version.')
json.dump(focus_cache, open(focus_cache_path, 'w'), separators=(',', ':'))
json.dump(data, open(os.path.join(root, 'src/data/drive.json'), 'w'), indent=1)
n = sum(len(v) for v in data['cats'].values()) + len(data['frames']) + len(data['hero']) + len(data['story']) + sum(len(s['items']) for s in data['stories']) + (1 if data['about'] else 0)
print(f'Synced {n} photos from Drive.')
