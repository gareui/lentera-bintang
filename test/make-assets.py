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

# --- v10.1: UI kit + proyektil/VFX + ikon slot (paket Gemini v10) ---
def save_fit(im, box, name, q=88):
    im = im.copy(); im.thumbnail(box, Image.LANCZOS)
    im.save(OUT / name, "WEBP", quality=q, method=6)
    print(name, im.size, (OUT / name).stat().st_size // 1024, "KB")

# Grid UI kit tidak rata (elemen menyeberang batas sel) -> ekstrak 9
# komponen terhubung terbesar, urut baris lalu kolom.
def components(path, count):
    import numpy as np
    from scipy import ndimage
    im = clean(Image.open(path))
    lab, _ = ndimage.label(np.array(im)[:, :, 3] > 12, np.ones((3, 3)))
    comps = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        area = int((lab[sl] == i).sum())
        if area > 800:
            comps.append((area, sl))
    comps = sorted(comps, key=lambda c: -c[0])[:count]
    comps.sort(key=lambda c: (round(((c[1][0].start + c[1][0].stop) / 2) / 400),
                              (c[1][1].start + c[1][1].stop) / 2))
    out = []
    for _, sl in comps:
        box = (sl[1].start, sl[0].start, sl[1].stop, sl[0].stop)
        crop = im.crop(box)
        mask = Image.fromarray(((lab[sl] > 0) & (lab[sl] == lab[sl][lab[sl] > 0][0])).astype("uint8") * 255)
        # hanya komponen ini: piksel komponen lain di bbox dibuang
        keep = np.array(crop)
        keep[:, :, 3] = np.where(lab[sl] == lab[sl][np.unravel_index(np.argmax(lab[sl] > 0), lab[sl].shape)],
                                 keep[:, :, 3], 0)
        out.append(Image.fromarray(keep))
    return out

ui = components(SRC / "ui-kit-transparan.png", 9)
# 1 panel, 2 kartu, 3 tombol batu, 4 tombol emas, 5 bar HP, 6 bar XP,
# 7 cakram analog, 8 kenop lentera, 9 banner pita
save_fit(ui[0], (720, 480), "ui-panel.webp")
save_fit(ui[1], (520, 640), "ui-card.webp")
save_fit(ui[2], (640, 220), "ui-btn.webp")
save_fit(ui[3], (640, 220), "ui-btn-gold.webp")
for idx, nm in [(4, "ui-bar-hp.webp"), (5, "ui-bar-xp.webp")]:
    bar = ui[idx].resize((720, 132), Image.LANCZOS)
    px = bar.load()  # kosongkan interior: frame art, isi dinamis dari CSS
    for y in range(44, 90):
        for x in range(58, 662):
            px[x, y] = (10, 8, 32, 0)
    bar.save(OUT / nm, "WEBP", quality=88, method=6)
    print(nm, bar.size, (OUT / nm).stat().st_size // 1024, "KB")
save_fit(ui[6], (320, 320), "ui-joy-disc.webp")
save_fit(ui[7], (220, 220), "ui-joy-knob.webp")
save_fit(ui[8], (760, 300), "ui-banner.webp")

# Proyektil/VFX 4x3 hadap kanan: bintang, spora, sabit, gear, gelombang,
# api, panah, petir, cincin korona, mahkota es, ledakan rawa, tebasan api
pack(cells(SRC / "proyektil-vfx-transparan.png", 4, 3), 4, 192, 144,
     "proj-vfx.webp", align="center", pad=4)
# Ikon slot 4x2: api, es, petir, racun, lentera, mata bulan, bintang wild
pack(cells(SRC / "ikon-slot-transparan.png", 4, 2)[:7], 4, 160, 160,
     "icons-slot.webp", align="center", pad=2)
print("TOTAL v10.1", sum(p.stat().st_size for p in OUT.iterdir() if p.suffix in (".webp", ".jpg")) // 1024, "KB")
