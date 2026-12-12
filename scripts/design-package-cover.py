"""Design the default package cover used across the catalog."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "images" / "brand" / "package-cover.webp"

W, H = 1600, 1000
PLUM = (74, 35, 74)
GOLD = (200, 150, 46)
CREAM = (247, 241, 231)


def cover_crop(path: Path, size: tuple[int, int], focus=(0.5, 0.48)) -> Image.Image:
    img = Image.open(path).convert("RGB")
    return ImageOps.fit(img, size, method=Image.Resampling.LANCZOS, centering=focus)


def star(draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int, fill) -> None:
    pts = []
    import math

    for i in range(8):
        ang = math.radians(-90 + i * 45)
        rad = r if i % 2 == 0 else r * 0.42
        pts.append((cx + rad * math.cos(ang), cy + rad * math.sin(ang)))
    draw.polygon(pts, outline=fill)


def main() -> None:
    banquet = cover_crop(ROOT / "public/images/brand/story/government.webp", (W, H), (0.52, 0.46))
    table = cover_crop(ROOT / "public/images/brand/story/custom.webp", (W, H), (0.5, 0.55))
    dessert = cover_crop(ROOT / "public/images/brand/story/individuals.webp", (720, H), (0.55, 0.5))

    banquet = ImageEnhance.Color(banquet).enhance(1.08)
    banquet = ImageEnhance.Contrast(banquet).enhance(1.06)
    banquet = ImageEnhance.Brightness(banquet).enhance(1.02)

    canvas = banquet.copy()

    # Soft left panel from the place-setting photo, faded into the banquet scene.
    fade = Image.new("L", (720, H), 0)
    fade_draw = ImageDraw.Draw(fade)
    for x in range(720):
        alpha = int(55 * (1 - x / 720) ** 1.6)
        fade_draw.line([(x, 0), (x, H)], fill=alpha)
    table_panel = table.crop((0, 0, 720, H))
    canvas.paste(table_panel, (0, 0), fade)

    dessert_fade = Image.new("L", (720, H), 0)
    ddraw = ImageDraw.Draw(dessert_fade)
    for x in range(720):
        alpha = int(36 * (x / 720) ** 1.8)
        ddraw.line([(x, 0), (x, H)], fill=alpha)
    canvas.paste(dessert, (W - 720, 0), dessert_fade)

    wash = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    wash_draw = ImageDraw.Draw(wash)
    for y in range(H):
        t = y / H
        if t > 0.62:
            a = int(150 * ((t - 0.62) / 0.38) ** 1.15)
            wash_draw.line([(0, y), (W, y)], fill=(*PLUM, a))
        if t < 0.18:
            a = int(70 * (1 - t / 0.18))
            wash_draw.line([(0, y), (W, y)], fill=(*PLUM, a))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), wash)

    vignette = Image.new("L", (W, H), 0)
    vdraw = ImageDraw.Draw(vignette)
    vdraw.ellipse((-180, -140, W + 180, H + 160), fill=255)
    vignette = vignette.filter(ImageFilter.GaussianBlur(90))
    dark = Image.new("RGBA", (W, H), (*PLUM, 90))
    inv = ImageOps.invert(vignette)
    canvas = Image.composite(dark, canvas, inv).convert("RGBA")

    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    inset = 28
    draw.rounded_rectangle((inset, inset, W - inset, H - inset), radius=18, outline=(*GOLD, 210), width=3)
    draw.rounded_rectangle((inset + 10, inset + 10, W - inset - 10, H - inset - 10), radius=12, outline=(*CREAM, 90), width=1)

    for cx, cy in ((70, 70), (W - 70, 70), (70, H - 70), (W - 70, H - 70)):
        star(draw, cx, cy, 16, (*GOLD, 220))
        draw.ellipse((cx - 3, cy - 3, cx + 3, cy + 3), fill=(*GOLD, 230))

    # Fine gold lattice near the lower edge, kept away from the center subject.
    for i, y in enumerate(range(H - 118, H - 58, 12)):
        draw.line((90, y, W - 90, y), fill=(*GOLD, 28 + i * 4), width=1)

    canvas = Image.alpha_composite(canvas, overlay).convert("RGB")
    canvas = canvas.filter(ImageFilter.UnsharpMask(radius=1.2, percent=80, threshold=2))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT, "WEBP", quality=86, method=6)
    print(OUT, OUT.stat().st_size, canvas.size)


if __name__ == "__main__":
    main()
