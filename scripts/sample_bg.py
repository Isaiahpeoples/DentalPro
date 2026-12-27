from PIL import Image

files = [
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\public\hero.png",
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\public\confused.png",
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\public\cta.png",
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\public\email-sent.png",
]

for path in files:
    im = Image.open(path).convert("RGB")
    w, h = im.size
    px = im.load()
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1], px[10, 10], px[w // 2, 5]]
    dark = 0
    total = 0
    maxes = []
    for x in range(0, w, 8):
        for y in (0, 1, 2, h - 1, h - 2):
            r, g, b = px[x, y]
            maxes.append(max(r, g, b))
            total += 1
            if max(r, g, b) <= 20:
                dark += 1
    print(
        path.split("\\")[-1],
        im.size,
        "corners",
        corners,
        "edge<=20",
        dark,
        "/",
        total,
        "edge max range",
        min(maxes),
        max(maxes),
    )
