#!/usr/bin/env python3
"""v25: ikon PWA prosedural Lentera Bintang (orisinal, kode sendiri).

Maskot lentera heksagon Gerhana Amber di atas indigo gerhana, digambar
dari primitif PIL pada supersample 4x lalu diperkecil. Motif utama
berada di zona aman tengah (~62% lebar) agar aman sebagai ikon
maskable. Output: icons/icon-192.png + icons/icon-512.png.

Jalankan: python3 test/make-pwa-icons.py
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
OUT.mkdir(exist_ok=True)

INK = (16, 13, 42, 255)
INDIGO = (23, 20, 58, 255)
INDIGO2 = (43, 33, 99, 255)
VIOLET = (91, 61, 240, 255)
NEBULA = (139, 108, 255, 255)
AMBER = (255, 183, 3, 255)
GOLD2 = (255, 209, 102, 255)
CREAM = (255, 243, 214, 255)
AURORA = (34, 211, 197, 255)
CORAL = (255, 93, 115, 255)


def star(d, cx, cy, r, fill):
    pts = []
    for i in range(8):
        a = -math.pi / 2 + i * math.pi / 4
        rad = r if i % 2 == 0 else r * 0.34
        pts.append((cx + math.cos(a) * rad, cy + math.sin(a) * rad))
    d.polygon(pts, fill=fill)


def hexpts(cx, cy, r):
    # heksagon lentera: titik atas/bawah (sama seperti motif UI)
    return [(cx + math.cos(math.radians(60 * i - 90)) * r,
             cy + math.sin(math.radians(60 * i - 90)) * r) for i in range(6)]


def draw(size):
    ss = 4
    s = size * ss
    img = Image.new("RGBA", (s, s), INDIGO)
    d = ImageDraw.Draw(img)  # opaque penuh: alpha parsial pucat di launcher
    cx = cy = s / 2
    # langit gerhana: cincin violet + nebula + bintang kecil
    for r, col, w in [(0.46, VIOLET, 10), (0.40, NEBULA, 5)]:
        d.ellipse([cx - s * r, cy - s * r, cx + s * r, cy + s * r],
                  outline=col, width=int(w * ss / 2))
    d.ellipse([cx - s * .34, cy - s * .38, cx + s * .34, cy + s * .30],
              fill=INDIGO2)
    for fx, fy, fr, col in [(.16, .20, .020, GOLD2), (.84, .16, .016, CREAM),
                            (.78, .82, .020, AURORA), (.14, .78, .014, CORAL),
                            (.88, .52, .012, GOLD2), (.10, .46, .012, CREAM)]:
        star(d, s * fx, s * fy, s * fr, col)
    # gagang lentera
    d.line([cx, s * .155, cx, s * .235], fill=GOLD2, width=int(s * .022))
    d.ellipse([cx - s * .035, s * .115, cx + s * .035, s * .185],
              outline=GOLD2, width=int(s * .018))
    # badan lentera heksagon (zona aman maskable)
    outer = hexpts(cx, cy + s * .02, s * .295)
    d.polygon(outer, fill=AMBER, outline=INK, width=int(s * .016))
    inner = hexpts(cx, cy + s * .02, s * .225)
    d.polygon(inner, fill=(255, 145, 20, 255))
    core = hexpts(cx, cy + s * .02, s * .165)
    d.polygon(core, fill=GOLD2)
    # rusuk lentera
    for x, y in outer:
        d.line([cx, cy + s * .02, x, y], fill=(90, 70, 30, 255),
               width=int(s * .008))
    # bintang empat sudut krem di inti
    star(d, cx, cy + s * .02, s * .125, CREAM)
    star(d, cx, cy + s * .02, s * .055, (255, 255, 255, 255))
    # alas lentera
    d.polygon([(cx - s * .10, s * .845), (cx + s * .10, s * .845),
               (cx + s * .065, s * .885), (cx - s * .065, s * .885)], fill=INK)
    return img.resize((size, size), Image.LANCZOS)


for size in (192, 512):
    p = OUT / f"icon-{size}.png"
    draw(size).save(p, optimize=True)
    print(p, p.stat().st_size)
