from collections import deque
from pathlib import Path

from PIL import Image

PUBLIC = Path(
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\public"
)
BACKUP = Path(
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\scripts\bg-backup"
)
FILES = ["hero.png", "confused.png", "cta.png", "email-sent.png"]

FILL_MAX = 18
FRINGE_MAX = 48
HOLE_AVG_MAX = 4
HOLE_MIN_SIZE = 200


def remove_black_background(src: Path, dst: Path) -> None:
    image = Image.open(src).convert("RGBA")
    width, height = image.size
    pixels = image.load()

    background = [[False] * width for _ in range(height)]
    queue = deque()

    def is_fill(x, y):
        r, g, b, _ = pixels[x, y]
        return max(r, g, b) <= FILL_MAX

    def try_enqueue(x, y):
        if x < 0 or y < 0 or x >= width or y >= height:
            return
        if background[y][x]:
            return
        if is_fill(x, y):
            background[y][x] = True
            queue.append((x, y))

    for x in range(width):
        try_enqueue(x, 0)
        try_enqueue(x, height - 1)
    for y in range(height):
        try_enqueue(0, y)
        try_enqueue(width - 1, y)

    while queue:
        x, y = queue.popleft()
        try_enqueue(x + 1, y)
        try_enqueue(x - 1, y)
        try_enqueue(x, y + 1)
        try_enqueue(x, y - 1)

    seen = [[False] * width for _ in range(height)]
    for y in range(height):
        for x in range(width):
            if seen[y][x] or background[y][x] or not is_fill(x, y):
                continue
            q = deque([(x, y)])
            seen[y][x] = True
            cells = []
            brightness_sum = 0
            while q:
                cx, cy = q.popleft()
                cells.append((cx, cy))
                r, g, b, _ = pixels[cx, cy]
                brightness_sum += max(r, g, b)
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if (
                        0 <= nx < width
                        and 0 <= ny < height
                        and not seen[ny][nx]
                        and not background[ny][nx]
                        and is_fill(nx, ny)
                    ):
                        seen[ny][nx] = True
                        q.append((nx, ny))
            avg = brightness_sum / len(cells)
            if len(cells) >= HOLE_MIN_SIZE and avg <= HOLE_AVG_MAX:
                for cx, cy in cells:
                    background[cy][cx] = True

    for y in range(height):
        for x in range(width):
            r, g, b, _ = pixels[x, y]
            if background[y][x]:
                pixels[x, y] = (0, 0, 0, 0)
                continue

            near_bg = False
            for nx, ny in (
                (x + 1, y),
                (x - 1, y),
                (x, y + 1),
                (x, y - 1),
                (x + 1, y + 1),
                (x - 1, y - 1),
                (x + 1, y - 1),
                (x - 1, y + 1),
            ):
                if 0 <= nx < width and 0 <= ny < height and background[ny][nx]:
                    near_bg = True
                    break

            if not near_bg:
                pixels[x, y] = (r, g, b, 255)
                continue

            brightness = max(r, g, b)
            if brightness <= FRINGE_MAX:
                alpha = int(round(255 * (brightness / FRINGE_MAX)))
            else:
                alpha = min(255, int(round(brightness * 1.15)))

            if alpha <= 8:
                pixels[x, y] = (0, 0, 0, 0)
                continue

            scale = 255 / alpha
            pixels[x, y] = (
                min(255, int(round(r * scale))),
                min(255, int(round(g * scale))),
                min(255, int(round(b * scale))),
                alpha,
            )

    image.save(dst, "PNG")
    print(f"wrote {dst.name} {width}x{height}")


if __name__ == "__main__":
    for name in FILES:
        remove_black_background(BACKUP / name, PUBLIC / name)
