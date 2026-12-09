"""Read PNG alpha channels; write frame coordinates without modifying images.
Run from repository root. Optional development dependencies: Pillow, NumPy.
"""
from PIL import Image
import numpy as np
import json
from pathlib import Path
meta = {}
for p in sorted(Path('expedition/assets/v8').glob('hero-??.png')):
    a = np.array(Image.open(p))[:, :, 3]
    h, w = a.shape
    ink = a > 50
    rows = ink.sum(1)
    cuts = [0]
    for r in range(1, 6):
        center = h * r / 6
        cuts.append(min(range(int(center-h*.025), int(center+h*.025)), key=lambda y: rows[y]+abs(y-center)*.05))
    cuts.append(h)
    rects = []
    for row in range(6):
        y0, y1 = cuts[row:row+2]
        cols = ink[y0:y1].sum(0)
        xs = [0]
        for col in range(1, 10):
            center = w * col / 10
            xs.append(min(range(int(center-w*.009), int(center+w*.009)), key=lambda x: cols[x]+abs(x-center)*.05))
        xs.append(w)
        for col in range(10):
            x0, x1 = xs[col:col+2]
            ys = np.where(ink[y0:y1, x0:x1].any(1))[0]
            bottom = int(ys[-1]+1) if len(ys) else y1-y0
            rects.append([x0, y0, x1-x0, y1-y0, round((col+.5)*w/10-x0, 2), bottom])
    meta[int(p.stem[-2:])-1] = {'unit': w/10, 'rects': rects}
Path('expedition/atlas-metadata.js').write_text('/* Alpha-derived frame rectangles; original PNG files remain unchanged. */\n(function(r){const data='+json.dumps(meta,separators=(',', ':'))+';if(typeof module==="object"&&module.exports)module.exports=data;else r.SpectrAtlas=data;})(typeof window==="object"?window:globalThis);\n')
print('Measured', len(meta), 'atlases')
