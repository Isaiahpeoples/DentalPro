from pathlib import Path

from PIL import Image

PREVIEW = Path(
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\scripts\preview"
)

crops = {
    "hero-light.jpg": (180, 80, 520, 360),
    "confused-light.jpg": (180, 250, 420, 560),
    "cta-light.jpg": (80, 180, 280, 420),
    "email-sent-light.jpg": (80, 360, 420, 640),
}

for name, box in crops.items():
    im = Image.open(PREVIEW / name)
    im.crop(box).save(PREVIEW / f"crop-{name}")
    print("cropped", name)
