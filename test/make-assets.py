#!/usr/bin/env python3
"""v9: potong sheet art Gemini/ChatGPT -> sheet WebP teroptimasi di assets/.
Sumber: ~/workspace/game-dev/lentera-bintang-art-chatgpt/*-transparan.png
Grid sel di-trim, baseline kaki diratakan (bottom-align), fringe magenta dibuang.
"""
from PIL import Image, ImageEnhance
import pathlib

SRC = pathlib.Path.home() / "workspace/game-dev/lentera-bintang-art-chatgpt"
OUT = pathlib.Path(__file__).resolve().parent.parent / "assets"
OUT.mkdir(exist_ok=True)

def clean(im):
    im = im.convert("RGBA")
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and r > 140 and b > 140 and g < 130 and r - g > 70 and b - g > 70:
                px[x, y] = (r, g, b, 0)
    return im

def cells(path, cols, rows):
    im = clean(Image.open(path))
    cw, ch = im.width // cols, im.height // rows
    out = []
    for r in range(rows):
        for c in range(cols):
            cell = im.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
            bbox = cell.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
            out.append(cell.crop(bbox) if bbox else cell)
    return out

def pack(items, cols, cell_w, cell_h, name, align="bottom", pad=6, q=86):
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * cell_w, rows * cell_h), (0, 0, 0, 0))
    for i, it in enumerate(items):
        scale = min((cell_w - pad * 2) / it.width, (cell_h - pad * 2) / it.height)
        w, h = max(1, round(it.width * scale)), max(1, round(it.height * scale))
        it = it.resize((w, h), Image.LANCZOS)
        x = (i % cols) * cell_w + (cell_w - w) // 2
        y = (i // cols) * cell_h + (cell_h - h - pad if align == "bottom" else (cell_h - h) // 2)
        sheet.alpha_composite(it, (x, y))
    sheet.save(OUT / name, "WEBP", quality=q, method=6)
    print(name, sheet.size, (OUT / name).stat().st_size // 1024, "KB")

# Hero 4x3 idle/walk/attack
for hero in ["penjaga", "tabib", "pemburu", "arsitek", "penyanyi", "ksatria"]:
    pack(cells(SRC / f"hero-{hero}-mini-pixel-transparan.png", 4, 3), 4, 208, 176, f"hero-{hero}.webp")

# Musuh: baris sheet pasangan -> sheet per tipe 4 frame
pairs = [
    ("musuh-husk-charger-mini-pixel-transparan.png", ["husk", "charger"]),
    ("musuh-splitter-sprinter-mini-pixel-transparan.png", ["splitter", "sprinter"]),
    ("musuh-cultist-leech-mini-pixel-transparan.png", ["cultist", "leech"]),
    ("musuh-warden-summoner-transparan.png", ["warden", "summoner"]),
    ("musuh-spitter-shade-transparan.png", ["spitter", "shade"]),
]
for fn, names in pairs:
    cs = cells(SRC / fn, 4, 2)
    for i, n in enumerate(names):
        pack(cs[i * 4:(i + 1) * 4], 4, 208, 176, f"enemy-{n}.webp")
cs = cells(SRC / "musuh-brute-boss-colossus-transparan.png", 4, 2)
pack(cs[:4], 4, 232, 200, "enemy-brute.webp")
pack(cs[4:], 4, 272, 240, "boss-padang.webp")
cs = cells(SRC / "boss-swampmother-tyrant-transparan.png", 4, 2)
pack(cs[:4], 4, 272, 240, "boss-rawa.webp")
pack(cs[4:], 4, 272, 240, "boss-reruntuhan.webp")

# Props gabungan 4x3: tiang, gerbang, pilar, pohon, shrine, peti,
# batu bintang, tulang, kristal XP, kristal pelangi, hati, koin
props = cells(SRC / "props-arena-1-transparan.png", 3, 2) + cells(SRC / "props-arena-2-transparan.png", 3, 2)
pack(props, 4, 256, 256, "props.webp")

# Ikon (urutan persis paket Gemini prompt 11-14)
pack(cells(SRC / "ikon-skill-aktif-transparan.png", 4, 4)[:13], 4, 128, 128, "icons-aktif.webp", align="center", pad=2)
pack(cells(SRC / "ikon-pasif-transparan.png", 4, 3)[:11], 4, 128, 128, "icons-pasif.webp", align="center", pad=2)
pack(cells(SRC / "ikon-combine-transparan.png", 4, 4)[:13], 4, 128, 128, "icons-combine.webp", align="center", pad=2)
pack(cells(SRC / "ikon-senjata-ultimate-transparan.png", 4, 3), 4, 128, 128, "icons-senjata-ultimate.webp", align="center", pad=2)

# Portrait 3x2 painterly
im = Image.open(SRC / "portrait-6-hero.png").convert("RGB").resize((1536, 864), Image.LANCZOS)
im.save(OUT / "portrait-6-hero.webp", "WEBP", quality=82, method=6)
print("portrait-6-hero.webp", (OUT / "portrait-6-hero.webp").stat().st_size // 1024, "KB")

# Tekstur lantai v10: grade ke palet charcoal-indigo karakter agar lantai dan
# sprite satu dunia (feedback Klein: lantai terang tidak menyatu). Padang
# paling terang digelapkan paling kuat; semua didesaturasi + tint indigo.
for name, bright, color in [("padang-gerhana", .52, .6), ("rawa-kabut", .7, .68), ("reruntuhan-lentera", .5, .55)]:
    im = Image.open(SRC / f"tekstur-{name}.png").convert("RGB").resize((1024, 1024), Image.LANCZOS)
    im = ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(bright)).enhance(color)
    r, g, b = im.split()
    im = Image.merge("RGB", (r.point(lambda v: int(v * .8)), g.point(lambda v: int(v * .85)),
                             b.point(lambda v: min(255, int(v * 1.1)))))
    im.save(OUT / f"tekstur-{name}.webp", "WEBP", quality=80, method=6)
    print(f"tekstur-{name}.webp", (OUT / f"tekstur-{name}.webp").stat().st_size // 1024, "KB")

# Key art style-lock FINAL jadi poster title
im = Image.open(SRC / "style-lock-FINAL.png").convert("RGB")
im.thumbnail((1600, 1600), Image.LANCZOS)
im.save(OUT / "title-poster.jpg", quality=84)
print("title-poster.jpg", im.size, (OUT / "title-poster.jpg").stat().st_size // 1024, "KB")
print("TOTAL", sum(p.stat().st_size for p in OUT.iterdir() if p.suffix in (".webp", ".jpg")) // 1024, "KB")
