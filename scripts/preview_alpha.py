from pathlib import Path

from PIL import Image

PUBLIC = Path(
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\public"
)
OUT = Path(
    r"c:\Users\isaia\Desktop\Web Development Projects\My Completed Projects\Dental Pro\scripts\preview"
)
OUT.mkdir(exist_ok=True)

for name in ["hero.png", "confused.png", "cta.png", "email-sent.png"]:
    im = Image.open(PUBLIC / name).convert("RGBA")
    for label, color in [("light", (243, 244, 246, 255)), ("dark", (24, 24, 27, 255))]:
        bg = Image.new("RGBA", im.size, color)
        composed = Image.alpha_composite(bg, im).convert("RGB")
        composed.save(OUT / f"{Path(name).stem}-{label}.jpg", quality=90)
        print("preview", name, label)
