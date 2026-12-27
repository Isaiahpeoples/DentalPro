from collections import deque
from pathlib import Path

from PIL import Image

BACKUP = Path(
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\scripts\bg-backup"
)


def components(path, thresh=18):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    px = im.load()
    seen = [[False] * w for _ in range(h)]
    comps = []

    def is_dark(x, y):
        r, g, b = px[x, y]
        return max(r, g, b) <= thresh

    for y in range(h):
        for x in range(w):
            if seen[y][x] or not is_dark(x, y):
                continue
            q = deque([(x, y)])
            seen[y][x] = True
            cells = []
            minx = maxx = x
            miny = maxy = y
            while q:
                cx, cy = q.popleft()
                cells.append((cx, cy))
                minx = min(minx, cx)
                maxx = max(maxx, cx)
                miny = min(miny, cy)
                maxy = max(maxy, cy)
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and is_dark(nx, ny):
                        seen[ny][nx] = True
                        q.append((nx, ny))
            if len(cells) >= 20:
                # average color
                rs = gs = bs = 0
                for cx, cy in cells:
                    r, g, b = px[cx, cy]
                    rs += r
                    gs += g
                    bs += b
                n = len(cells)
                comps.append(
                    {
                        "size": n,
                        "bbox": (minx, miny, maxx, maxy),
                        "avg": (rs // n, gs // n, bs // n),
                    }
                )
    comps.sort(key=lambda c: c["size"], reverse=True)
    print(path.name)
    for c in comps[:12]:
        print(" ", c)


for name in ["hero.png", "confused.png", "cta.png", "email-sent.png"]:
    components(BACKUP / name)
