"""Read source alpha channels to align frames. The original PNGs are not edited."""
from pathlib import Path
from PIL import Image
import numpy as np
import json

root = Path(__file__).resolve().parents[1]
data = {}
for path in sorted((root / 'expedition/assets/npc-cn').glob('*.png')):
    alpha = np.array(Image.open(path))[:, :, 3]
    height, width = alpha.shape
    rects = []
    for row in range(4):
        y0, y1 = row * height // 4, (row + 1) * height // 4
        count = 7 if path.stem == 'black-flame' and row == 3 else 6
        ink = alpha[y0:y1] > 45
        columns = ink.sum(0)
        cuts = [0]
        for col in range(1, count):
            center = width * col / count
            cuts.append(min(range(int(center-14), int(center+14)), key=lambda x: columns[x] + abs(x-center)*.3))
        cuts.append(width)
        for col in range(count):
            x0, x1 = cuts[col:col+2]
            solid = alpha[y0:y1, x0:x1] > 180
            ys = np.where(solid.any(1))[0]
            bottom = int(ys[-1]+1)
            feet = np.where(solid[max(0,bottom-12):bottom].any(0))[0]
            anchor = round((int(feet[0])+int(feet[-1]))/2, 2)
            rects.append([x0, y0, x1-x0, y1-y0, anchor, bottom])
    data[path.stem] = {'unit': 240, 'rects': rects}
(root / 'expedition/npc-atlas.js').write_text('/* Source PNGs remain unchanged. Alpha-measured feet and source rectangles. */\n(function(r){const data='+json.dumps(data,separators=(',',':'))+';if(typeof module==="object"&&module.exports)module.exports=data;else r.SpectrNPCAtlas=data;})(typeof window==="object"?window:globalThis);\n')
print('Measured', len(data), 'NPC sheets')
