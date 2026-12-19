#!/usr/bin/env python3
"""v11: generator aset ORISINAL Lentera Bintang (prosedural, kode sendiri).

Semua sprite/ikon/lantai/props/portrait/poster digambar dari primitif
pixel-art di file ini — palet Gerhana Amber, siluet per peran. Tidak ada
aset eksternal yang disalin. Output ke assets-own/ (assets/ lama Gemini
tetap utuh, hanya tidak lagi jadi ketergantungan visual utama).

Jalankan: python3 test/make-own-assets.py
          python3 test/make-own-assets.py --sprites   (hero/musuh/boss saja)

v17: rim-light + outline kontras pada sprite hero/musuh/boss — tepi atas/
kiri dibaur ke warna rim terang, tepi bawah/kanan digelapkan ke INK,
agar siluet mini-pixel terbaca di lantai gelap tanpa mengandalkan warna.

v23: identitas visual prosedural — panel jubah warna khas per hero
(2-tone + trim rim-light + mata glow + bayangan tudung), boss 3 map
siluet beda (cakram+tanduk amber / tanduk ranting+drip aurora+lumut /
halo patah+bahu batu, sayap segmentasi, cakar menyatu lengan), pasangan
musuh membingungkan dibedakan + semua mata coral/amber, ikon
clone/pierce/swamp/homing/multi digambar ulang stroke tebal, lantai
lebih tenang (bintik -60%, alpha turun, rumput per map), props fake-iso
sisi gelap + ellipse kontak, sprite anti-clip tepi frame (geser turun),
frame attack windup->strike->recover + walk kaki terlihat.

v27: hero ke-7 Peramal Kabut (panel mint-ungu, bola ramalan, mata glow
mint), ikon Rasi Penjaga + combine Peta Rasi, proyektil bintang ramalan,
portrait peramal terpisah, sheet senjata-ultimate 4 baris (7 ultimate).
"""
import math, random, sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets-own"
OUT.mkdir(exist_ok=True)
random.seed(20261220)
SPRITES_ONLY = "--sprites" in sys.argv

# Palet Gerhana Amber
INK    = (16, 13, 42, 255)      # outline
INDIGO = (36, 29, 94, 255)
INDIGO2= (55, 44, 128, 255)
VIOLET = (91, 61, 240, 255)
LILAC  = (139, 108, 255, 255)
AMBER  = (255, 183, 3, 255)
GOLD   = (255, 209, 102, 255)
CREAM  = (255, 243, 214, 255)
AURORA = (34, 211, 197, 255)
MINT   = (159, 245, 236, 255)
CORAL  = (255, 93, 115, 255)
EMBER  = (255, 140, 66, 255)
SKIN   = (242, 201, 160, 255)
DARK   = (23, 20, 58, 255)

def save(im, name, q=88):
    if name.endswith(".jpg"):
        im.convert("RGB").save(OUT / name, quality=86)
    else:
        # v22: WebP lossless — sprite mini-pixel warna datar: lebih kecil
        # dari lossy q88 (460K->196K total) dan tanpa artefak blur.
        im.save(OUT / name, "WEBP", lossless=True, method=6)
    print(name, im.size, (OUT / name).stat().st_size // 1024, "KB")

def _blend(c, target, k):
    return tuple(int(c[i] + (target[i] - c[i]) * k) for i in range(3)) + (c[3],)

def rim_light(im, rim, dark=(10, 8, 30, 255)):
    """v17: rim-light tepi atas/kiri + outline gelap tepi bawah/kanan.
    Hanya piksel tepi (tetangga transparan) yang diubah; interior utuh."""
    im = im.convert("RGBA")
    px = im.load()
    src = im.copy().load()
    W, H = im.size
    def opaque(x, y):
        return 0 <= x < W and 0 <= y < H and src[x, y][3] > 40
    for y in range(H):
        for x in range(W):
            c = src[x, y]
            if c[3] <= 40:
                continue
            if not opaque(x, y - 1):
                px[x, y] = _blend(c, rim, 0.62)
            elif not opaque(x - 1, y):
                px[x, y] = _blend(c, rim, 0.38)
            elif not opaque(x, y + 1) or not opaque(x + 1, y):
                px[x, y] = _blend(c, dark, 0.45)
    return im

def up(im, f):
    return im.resize((im.width * f, im.height * f), Image.NEAREST)

def star4(d, cx, cy, r, col):
    pts = []
    for i in range(8):
        a = -math.pi / 2 + i * math.pi / 4
        rad = r if i % 2 == 0 else r * 0.34
        pts.append((cx + math.cos(a) * rad, cy + math.sin(a) * rad))
    d.polygon(pts, fill=col)

def crescent(d, cx, cy, r, col, bg=None):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
    if bg:
        d.ellipse([cx - r * 0.25, cy - r * 1.18, cx + r * 1.35, cy + r * 0.42], fill=bg)

def hexlantern(d, cx, cy, r, core=AMBER):
    pts = [(cx + math.cos(math.pi / 6 + i * math.pi / 3) * r,
            cy + math.sin(math.pi / 6 + i * math.pi / 3) * r) for i in range(6)]
    d.polygon(pts, fill=core, outline=INK)
    star4(d, cx, cy, r * 0.52, CREAM)

# ---------------------------------------------------------------- hero
HEROES = {
    # cloak, panel khas (v23: warna identitas, bukan indigo sama semua),
    # trim/aksen, glow mata, senjata
    "penjaga":  dict(cloak=INDIGO,  panel=(86, 62, 190, 255),  trim=CORAL,  glow=AMBER,  weapon="lantern"),
    "tabib":    dict(cloak=(18, 77, 66, 255), panel=(22, 150, 112, 255), trim=AURORA, glow=MINT, weapon="leaf"),
    "pemburu":  dict(cloak=(44, 32, 92, 255), panel=(124, 78, 196, 255), trim=LILAC,  glow=LILAC, weapon="crescent"),
    "arsitek":  dict(cloak=(74, 52, 40, 255), panel=(186, 118, 52, 255), trim=GOLD,   glow=GOLD,  weapon="hammer"),
    "penyanyi": dict(cloak=(32, 58, 110, 255), panel=(36, 118, 196, 255), trim=MINT,  glow=AURORA, weapon="harp"),
    "ksatria":  dict(cloak=(92, 36, 52, 255), panel=(188, 54, 66, 255), trim=EMBER,  glow=EMBER, weapon="sword"),
    # v27 Peramal Kabut: jubah violet pekat, panel mint, trim lilac
    "peramal":  dict(cloak=(38, 32, 86, 255), panel=(32, 178, 166, 255), trim=LILAC, glow=MINT, weapon="orb"),
}

def draw_hero(hero, frame):
    """52x44 pixel-art. frame 0-3 idle, 4-7 walk, 8-11 attack.
    v23 attack sungguhan: 8 windup (senjata ditarik, badan mundur),
    9 strike (senjata jauh ke depan/atas, badan condong, kilau besar),
    10 follow-through, 11 recover. Walk: kaki/boots terlihat di bawah
    hem yang terangkat, langkah bergantian. Konten digeser turun agar
    tidak clip tepi atas frame."""
    h = HEROES[hero]
    im = Image.new("RGBA", (52, 44), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pose = frame // 4
    ph = frame % 4
    # pose attack per fase: (geser badan x, bob y, tangan dx, tangan dy, kilau)
    atk_pose = [(-2, 1, -3, 4, 0), (3, -1, 2, -5, 5), (2, 0, 1, -3, 4), (0, 0, 0, 1, 0)][ph]
    bob = [0, -1, 0, -1][ph] if pose != 2 else atk_pose[1]
    sway = [0, 1, 0, -1][ph] if pose == 1 else 0
    lean = atk_pose[0] if pose == 2 else sway // 2
    cx, top = 24 + lean, 9 + bob
    cloak, trim, glow, panel = h["cloak"], h["trim"], h["glow"], h["panel"]
    panel_hi = _blend(panel, CREAM, 0.30)     # 2-tone: sisi kiri terang
    panel_lo = _blend(panel, INK, 0.34)       # sisi kanan gelap
    # kaki walk DULU (di belakang hem, tapi menjulur keluar terlihat)
    if pose == 1:
        stride = [(-7, 42, 6, 39), (-3, 40, 3, 42), (6, 39, -7, 42), (3, 42, -3, 40)][ph]
        for fx, fy in [(cx + stride[0], stride[1]), (cx + stride[2], stride[3])]:
            d.line([(cx + (fx - cx) // 2, 34), (fx, fy - 2)], fill=INK, width=3)
            d.polygon([(fx - 3, fy - 2), (fx + 4, fy - 2), (fx + 4, fy), (fx - 3, fy)],
                      fill=trim, outline=INK)  # boot warna trim terbaca
    # jubah: siluet segitiga lebar, ujung bergerigi (hem terangkat saat walk)
    hem = 42 - (3 if pose == 1 else 0) + (1 if pose == 1 and ph % 2 else 0)
    d.polygon([(cx - 6, top + 9), (cx + 6, top + 9), (cx + 12 + sway, hem - 3),
               (cx + 7, hem), (cx + 2, hem - 3), (cx - 3, hem), (cx - 8, hem - 3),
               (cx - 12 + sway, hem - 4)], fill=cloak, outline=INK)
    # panel khas 2-tone (kiri terang, kanan gelap) + trim rim-light tepi
    d.polygon([(cx - 4, top + 12), (cx, top + 12), (cx, hem - 6),
               (cx - 7, hem - 4)], fill=panel_hi)
    d.polygon([(cx, top + 12), (cx + 4, top + 12), (cx + 7, hem - 4),
               (cx, hem - 6)], fill=panel_lo)
    d.line([(cx - 4, top + 12), (cx - 7, hem - 4)], fill=trim, width=2)
    d.line([(cx + 4, top + 12), (cx + 7, hem - 4)], fill=_blend(trim, INK, 0.35), width=2)
    star4(d, cx, top + 20, 3, glow)           # emblem dada warna hero
    d.line([(cx - 11 + sway, hem - 5), (cx, hem - 2), (cx + 11 + sway, hem - 4)], fill=trim, width=2)
    # syal aksen
    d.polygon([(cx - 6, top + 10), (cx + 6, top + 10), (cx + 3, top + 14),
               (cx - 9 - sway, top + 16), (cx - 5, top + 12)], fill=trim, outline=INK)
    # kepala + tudung: wajah dalam bayangan tudung (grim dewasa, tak imut)
    d.ellipse([cx - 6, top, cx + 6, top + 12], fill=cloak, outline=INK)
    d.ellipse([cx - 4, top + 3, cx + 4, top + 11], fill=_blend(SKIN, INK, 0.42))
    d.polygon([(cx - 6, top + 5), (cx, top - 2), (cx + 6, top + 5),
               (cx + 4, top + 3), (cx - 4, top + 3)], fill=_blend(cloak, INK, 0.25), outline=INK)
    d.rectangle([cx - 4, top + 5, cx + 4, top + 6], fill=(10, 8, 26, 255))  # bayangan tudung
    # mata glow warna hero (halo + inti terang)
    for ex in (cx - 3, cx + 2):
        d.rectangle([ex - 1, top + 6, ex + 2, top + 9], fill=_blend(glow, INK, 0.45))
        d.rectangle([ex, top + 7, ex + 1, top + 8], fill=glow)
    # ornamen kepala per hero
    if hero == "ksatria":   # jambul korona
        d.polygon([(cx, top - 5), (cx + 3, top), (cx - 1, top - 1)], fill=EMBER, outline=INK)
    elif hero == "pemburu":  # telinga tudung runcing
        d.polygon([(cx - 6, top + 2), (cx - 10, top - 3), (cx - 3, top)], fill=cloak, outline=INK)
        d.polygon([(cx + 6, top + 2), (cx + 10, top - 3), (cx + 3, top)], fill=cloak, outline=INK)
    elif hero == "penyanyi":  # rambut aurora
        d.polygon([(cx - 6, top + 2), (cx - 8, top + 16), (cx - 4, top + 12)], fill=AURORA)
        d.polygon([(cx + 6, top + 2), (cx + 8, top + 16), (cx + 4, top + 12)], fill=AURORA)
        star4(d, cx + 5, top, 3, GOLD)
    elif hero == "arsitek":  # kacamata gear
        d.ellipse([cx - 5, top + 5, cx - 1, top + 9], outline=GOLD, width=1)
        d.ellipse([cx + 1, top + 5, cx + 5, top + 9], outline=GOLD, width=1)
    elif hero == "tabib":    # daun di tudung
        d.polygon([(cx + 3, top), (cx + 9, top - 3), (cx + 7, top + 3)], fill=AURORA, outline=INK)
    elif hero == "peramal":  # v27: sabit + bintang ramalan di tudung
        crescent(d, cx + 5, top - 1, 4, MINT, bg=_blend(cloak, INK, 0.25))
        star4(d, cx - 5, top, 3, LILAC)
        d.polygon([(cx - 6, top + 2), (cx - 9, top + 15), (cx - 4, top + 11)], fill=LILAC)  # cadar kabut
        d.polygon([(cx + 6, top + 2), (cx + 9, top + 15), (cx + 4, top + 11)], fill=MINT)
    else:                    # penjaga: bintang kecil
        star4(d, cx, top - 1, 3, GOLD)
    # senjata kanan mengikuti fase attack (windup->strike->recover)
    atk = pose == 2
    hx = cx + 9 + (atk_pose[2] if atk else 0)
    hy = top + 18 + (atk_pose[3] if atk else 0)
    d.line([(cx + 5, top + 15), (hx, hy)], fill=_blend(SKIN, INK, 0.2), width=3)  # lengan
    w = h["weapon"]
    if w == "lantern":
        d.line([(hx, hy + 8), (hx, hy - 11)], fill=(107, 68, 35, 255), width=2)
        hexlantern(d, hx, hy - 14, 6)
    elif w == "leaf":
        d.line([(hx, hy + 8), (hx + 2, hy - 11)], fill=(90, 64, 38, 255), width=2)
        d.polygon([(hx + 2, hy - 17), (hx + 10, hy - 11), (hx + 3, hy - 6)], fill=AURORA, outline=INK)
        d.polygon([(hx + 2, hy - 13), (hx - 5, hy - 9), (hx + 2, hy - 5)], fill=(46, 230, 168, 255), outline=INK)
        d.ellipse([cx - 11, top + 20, cx - 5, top + 27], fill=(120, 84, 46, 255), outline=INK)  # tas
    elif w == "crescent":
        crescent(d, hx + 3, hy - 6, 9, LILAC, bg=None)
        cut = Image.new("RGBA", (52, 44), (0, 0, 0, 0))
        cd = ImageDraw.Draw(cut)
        cd.ellipse([hx - 1, hy - 17, hx + 15, hy], fill=(0, 0, 0, 255))
        im.paste((0, 0, 0, 0), (0, 0), cut.split()[3].point(lambda v: v))
        d = ImageDraw.Draw(im)
    elif w == "hammer":
        d.line([(hx, hy + 6), (hx + 3, hy - 9)], fill=(107, 68, 35, 255), width=3)
        d.rectangle([hx - 2, hy - 16, hx + 9, hy - 8], fill=(150, 140, 170, 255), outline=INK)
        d.rectangle([hx + 2, hy - 14, hx + 5, hy - 10], fill=GOLD)
        for i in range(8):  # gear punggung
            a = i * math.pi / 4
            d.rectangle([cx - 13 + math.cos(a) * 5 - 1, top + 15 + math.sin(a) * 5 - 1,
                         cx - 13 + math.cos(a) * 5 + 1, top + 15 + math.sin(a) * 5 + 1], fill=GOLD)
        d.ellipse([cx - 17, top + 11, cx - 9, top + 19], fill=GOLD, outline=INK)
        d.ellipse([cx - 15, top + 13, cx - 11, top + 17], fill=INK)
    elif w == "harp":
        d.arc([hx - 2, hy - 15, hx + 11, hy + 8], start=270, end=110, fill=GOLD, width=3)
        for i in range(3):
            d.line([(hx + 1 + i * 3, hy - 12 + i * 2), (hx + 1 + i * 3, hy + 5)], fill=MINT, width=1)
        if atk and ph in (1, 2):
            d.arc([hx + 2, hy - 16, hx + 11, hy - 2], start=300, end=60, fill=AURORA, width=2)
    elif w == "sword":
        tip = (hx + (11 if atk and ph == 1 else 8 if atk else 7),
               hy - (15 if atk and ph == 1 else 12 if atk else 12))
        d.line([(hx, hy), tip], fill=CREAM, width=3)
        d.line([(hx, hy), tip], fill=(190, 200, 230, 255), width=1)
        d.line([(hx - 4, hy - 2), (hx + 4, hy + 2)], fill=GOLD, width=2)
        d.polygon([(cx - 14, top + 14), (cx - 6, top + 14), (cx - 6, top + 24),
                   (cx - 10, top + 29), (cx - 14, top + 24)], fill=panel_lo, outline=INK)
        star4(d, cx - 10, top + 20, 4, EMBER)
    elif w == "orb":  # v27 bola ramalan mint-ungu di tangan + bintang orbit kecil
        d.line([(hx - 4, hy + 6), (hx + 5, hy + 6)], fill=GOLD, width=2)  # dudukan
        d.ellipse([hx - 6, hy - 15, hx + 7, hy - 2], fill=(64, 48, 140, 255), outline=INK)
        d.ellipse([hx - 4, hy - 13, hx + 2, hy - 7], fill=MINT)
        star4(d, hx + 1, hy - 8, 4, CREAM)
        star4(d, cx - 12, top + 13, 3, MINT)   # bintang rasi pengawal
        star4(d, cx - 9, top + 22, 2, LILAC)
        d.line([(cx - 12, top + 13), (cx - 9, top + 22)], fill=MINT, width=1)
    if atk and atk_pose[4]:   # kilau strike/follow saja, bukan windup/recover
        star4(d, min(45, hx + 7), max(5, hy - 14), atk_pose[4], glow)
        star4(d, cx - 12, top + 4, 3, glow)
    return im

for hero in HEROES:
    sheet = Image.new("RGBA", (52 * 4, 44 * 3), (0, 0, 0, 0))
    rim = _blend(HEROES[hero]["glow"], CREAM, 0.55)
    for f in range(12):
        sheet.alpha_composite(rim_light(draw_hero(hero, f), rim),
                              ((f % 4) * 52, (f // 4) * 44))
    save(up(sheet, 4), f"hero-{hero}.webp")   # 208x176 per frame

# ---------------------------------------------------------------- musuh
def draw_enemy(kind, frame, W=52, H=44):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    ph = frame % 4
    bob = [1, 0, 1, 0][ph]         # v23 anti-clip: konten turun 1-2px
    sq = [0, 1, 0, 1][ph]           # squash
    cx, base = W // 2, H - 2
    if kind == "shade":             # imp bertanduk sabit
        d.polygon([(cx - 5, 14 + bob), (cx + 5, 14 + bob), (cx + 11, base - 2),
                   (cx + 4, base), (cx, base - 4), (cx - 5, base), (cx - 11, base - 2)],
                  fill=(52, 40, 110, 255), outline=INK)
        d.ellipse([cx - 7, 5 + bob, cx + 7, 19 + bob], fill=(66, 50, 134, 255), outline=INK)
        d.polygon([(cx - 6, 8 + bob), (cx - 13, 2 + bob), (cx - 11, 10 + bob)], fill=GOLD, outline=INK)
        d.polygon([(cx + 6, 8 + bob), (cx + 13, 2 + bob), (cx + 11, 10 + bob)], fill=GOLD, outline=INK)
        d.ellipse([cx - 4, 11 + bob, cx - 1, 14 + bob], fill=CORAL)
        d.ellipse([cx + 1, 11 + bob, cx + 4, 14 + bob], fill=CORAL)
        d.polygon([(cx - 3, 16 + bob), (cx, 19 + bob), (cx + 3, 16 + bob)], fill=CREAM)
    elif kind == "husk":            # kerangka pucat
        d.polygon([(cx - 6, 16 + bob), (cx + 6, 16 + bob), (cx + 9, base), (cx - 9, base)],
                  fill=(120, 112, 140, 255), outline=INK)
        d.ellipse([cx - 6, 4 + bob, cx + 6, 17 + bob], fill=(232, 226, 205, 255), outline=INK)
        d.ellipse([cx - 4, 9 + bob, cx - 1, 13 + bob], fill=INK)
        d.ellipse([cx + 1, 9 + bob, cx + 4, 13 + bob], fill=INK)
        d.ellipse([cx - 3, 10 + bob, cx - 2, 12 + bob], fill=AMBER)
        d.ellipse([cx + 2, 10 + bob, cx + 3, 12 + bob], fill=AMBER)
        for i in range(3):
            d.line([(cx - 5, 21 + i * 5 + bob), (cx + 5, 21 + i * 5 + bob)], fill=INK, width=1)
        d.line([(cx - 8, 20 + bob), (cx - 13, 30 + bob)], fill=(232, 226, 205, 255), width=3)
        d.line([(cx + 8, 20 + bob), (cx + 13, 28 - bob)], fill=(232, 226, 205, 255), width=3)
    elif kind == "sprinter":        # komet coral ramping
        lean = 3
        d.polygon([(cx - 14, base - 4), (cx - 4, 22 + bob), (cx + 4 + lean, 12 + bob),
                   (cx + 10 + lean, 20 + bob), (cx + 6, base - 6), (cx - 2, base - 10)],
                  fill=(150, 52, 72, 255), outline=INK)
        d.ellipse([cx + 2 + lean, 6 + bob, cx + 14 + lean, 18 + bob], fill=CORAL, outline=INK)
        d.polygon([(cx + 4 + lean, 7 + bob), (cx - 4, 3 + bob), (cx + 8 + lean, 5 + bob)], fill=EMBER, outline=INK)
        d.ellipse([cx + 9 + lean, 10 + bob, cx + 12 + lean, 13 + bob], fill=AMBER)
        for i in range(3):  # ekor api
            d.polygon([(cx - 10 - i * 2, base - 8 - i * 4), (cx - 20 - i * 2, base - 12 - i * 4),
                       (cx - 9 - i * 2, base - 14 - i * 4)], fill=EMBER if i % 2 else GOLD)
        d.line([(cx - 2, base - 8), (cx - 6, base)], fill=INK, width=3)
        d.line([(cx + 5, base - 7), (cx + 9, base - (2 if ph % 2 else 0))], fill=INK, width=3)
    elif kind == "charger":         # banteng kabut
        d.ellipse([cx - 14, 16 + bob, cx + 14, base - 4], fill=(74, 64, 120, 255), outline=INK)
        d.ellipse([cx - 8, 10 + bob, cx + 8, 26 + bob], fill=(96, 82, 148, 255), outline=INK)
        d.polygon([(cx - 8, 12 + bob), (cx - 18, 4 + bob), (cx - 15, 14 + bob)], fill=CREAM, outline=INK)
        d.polygon([(cx + 8, 12 + bob), (cx + 18, 4 + bob), (cx + 15, 14 + bob)], fill=CREAM, outline=INK)
        d.ellipse([cx - 5, 16 + bob, cx - 2, 19 + bob], fill=CORAL)
        d.ellipse([cx + 2, 16 + bob, cx + 5, 19 + bob], fill=CORAL)
        d.ellipse([cx - 4, 21 + bob, cx + 4, 26 + bob], fill=(60, 50, 104, 255), outline=INK)
        d.rectangle([cx - 3, 22 + bob, cx - 2, 24 + bob], fill=INK)
        d.rectangle([cx + 2, 22 + bob, cx + 3, 24 + bob], fill=INK)
        for dx in (-10, -4, 5, 11):
            d.rectangle([cx + dx - 2, base - 7, cx + dx + 2, base], fill=INK)
    elif kind == "splitter":        # slime aurora dua inti
        d.ellipse([cx - 15, 12 + bob + sq, cx + 15, base], fill=(34, 92, 88, 255), outline=INK)
        d.ellipse([cx - 12, 15 + bob + sq, cx + 12, base - 3], fill=(52, 124, 116, 255))
        d.ellipse([cx - 9, 24 + bob, cx - 3, 31 + bob], fill=_blend(GOLD, INK, 0.3), outline=INK)   # inti 1
        d.ellipse([cx + 4, 20 + bob, cx + 9, 26 + bob], fill=_blend(CORAL, INK, 0.3), outline=INK)  # inti 2
        d.ellipse([cx - 5, 17 + bob, cx - 2, 20 + bob], fill=AMBER)
        d.ellipse([cx + 2, 17 + bob, cx + 5, 20 + bob], fill=AMBER)
        d.ellipse([cx - 11, 16 + bob, cx - 6, 20 + bob], fill=_blend(MINT, INK, 0.45))
    elif kind == "cultist":         # jubah + topeng bintang
        d.polygon([(cx, 4 + bob), (cx + 9, 18 + bob), (cx + 12, base), (cx - 12, base), (cx - 9, 18 + bob)],
                  fill=(88, 44, 110, 255), outline=INK)
        star4(d, cx, 13 + bob, 11, CREAM)          # topeng bintang besar
        star4(d, cx, 13 + bob, 7, VIOLET)
        d.ellipse([cx - 4, 11 + bob, cx - 2, 13 + bob], fill=CORAL)
        d.ellipse([cx + 2, 11 + bob, cx + 4, 13 + bob], fill=CORAL)
        d.line([(cx - 8, base - 6), (cx + 8, base - 6)], fill=GOLD, width=2)
        d.line([(cx + 9, 20 + bob), (cx + 14, 34 + bob)], fill=(107, 68, 35, 255), width=2)
        hexlantern(d, cx + 14, 16 + bob, 4, core=VIOLET)
    elif kind == "leech":           # lintah permata
        for i in range(4):
            r = 9 - i
            x = cx - 12 + i * 8
            y = base - 10 - i * 4 + (bob if i % 2 else 0)
            d.ellipse([x - r, y - r, x + r, y + r], fill=(128, 52, 96, 255), outline=INK)
        d.ellipse([cx + 6, base - 30 + bob, cx + 20, base - 14 + bob], fill=CORAL, outline=INK)
        d.ellipse([cx + 15, base - 25 + bob, cx + 18, base - 21 + bob], fill=AMBER)
        d.polygon([(cx + 18, base - 18 + bob), (cx + 24, base - 15 + bob), (cx + 17, base - 13 + bob)], fill=CREAM)
        star4(d, cx - 4, base - 16, 4, AURORA)  # permata curian di perut
    elif kind == "warden":          # v23 ramping tinggi + tombak (vs brute lebar)
        d.polygon([(cx - 7, 14 + bob), (cx + 7, 14 + bob), (cx + 6, base), (cx - 6, base)],
                  fill=(70, 66, 96, 255), outline=INK)
        d.rectangle([cx - 5, 5 + bob, cx + 5, 16 + bob], fill=(110, 104, 140, 255), outline=INK)
        d.rectangle([cx - 4, 9 + bob, cx + 4, 11 + bob], fill=CORAL)  # celah mata coral
        d.polygon([(cx, 2 + bob), (cx + 3, 6 + bob), (cx - 3, 6 + bob)], fill=GOLD, outline=INK)
        d.polygon([(cx - 16, 17 + bob), (cx - 7, 17 + bob), (cx - 7, 32 + bob),
                   (cx - 11, 37 + bob), (cx - 16, 32 + bob)], fill=INDIGO2, outline=INK)
        crescent(d, cx - 11, 25 + bob, 4, GOLD, bg=INDIGO2)
        # tombak tegak tinggi di kanan: batang + mata tombak besar
        d.line([(cx + 13, base), (cx + 13, 8 + bob)], fill=(150, 100, 56, 255), width=3)
        d.polygon([(cx + 13, 1 + bob), (cx + 17, 10 + bob), (cx + 13, 14 + bob), (cx + 9, 10 + bob)],
                  fill=CREAM, outline=INK)
        d.line([(cx + 6, 20 + bob), (cx + 13, 24 + bob)], fill=(150, 140, 170, 255), width=3)
        for i in range(3):
            d.line([(cx - 4, 20 + i * 6 + bob), (cx + 5, 20 + i * 6 + bob)], fill=GOLD, width=1)
    elif kind == "summoner":        # topi tinggi + bola
        d.polygon([(cx - 6, 18 + bob), (cx + 6, 18 + bob), (cx + 11, base), (cx - 11, base)],
                  fill=(40, 34, 96, 255), outline=INK)
        d.ellipse([cx - 5, 10 + bob, cx + 5, 20 + bob], fill=(210, 190, 230, 255), outline=INK)
        d.polygon([(cx - 8, 12 + bob), (cx + 2, 2 + bob), (cx + 8, 12 + bob)], fill=VIOLET, outline=INK)
        star4(d, cx + 1, 7 + bob, 3, GOLD)
        d.ellipse([cx - 3, 14 + bob, cx - 1, 16 + bob], fill=CORAL)
        d.ellipse([cx + 1, 14 + bob, cx + 3, 16 + bob], fill=CORAL)
        d.line([(cx + 5, 26 + bob), (cx + 13, 24 + bob)], fill=SKIN, width=3)
        d.ellipse([cx + 5, 8 + bob, cx + 22, 25 + bob], fill=LILAC, outline=INK)  # bola BESAR
        d.ellipse([cx + 8, 11 + bob, cx + 19, 22 + bob], fill=_blend(LILAC, CREAM, 0.35))
        d.arc([cx + 3, 6 + bob, cx + 24, 27 + bob], start=200, end=340, fill=GOLD, width=2)
        star4(d, cx + 13, 16 + bob, 5, CREAM)
    elif kind == "spitter":         # katak kantong racun
        d.ellipse([cx - 14, 16 + bob + sq, cx + 14, base], fill=(48, 78, 52, 255), outline=INK)
        d.ellipse([cx - 10, 8 + bob, cx + 10, 24 + bob], fill=(64, 102, 66, 255), outline=INK)
        d.ellipse([cx - 9, 5 + bob, cx - 3, 11 + bob], fill=_blend(CREAM, INK, 0.35), outline=INK)
        d.ellipse([cx + 3, 5 + bob, cx + 9, 11 + bob], fill=_blend(CREAM, INK, 0.35), outline=INK)
        d.ellipse([cx - 7, 7 + bob, cx - 5, 9 + bob], fill=CORAL)
        d.ellipse([cx + 5, 7 + bob, cx + 7, 9 + bob], fill=CORAL)
        sac = 7 + (2 if ph == 2 else 0)
        d.ellipse([cx - sac, 22 + bob, cx + sac, 22 + sac * 2 + bob],
                  fill=(52, 150, 112, 255), outline=INK)  # kantong racun redup berdenyut
        d.ellipse([cx - 3, 26 + bob, cx + 1, 30 + bob], fill=_blend(MINT, INK, 0.4))
    elif kind == "brute":           # golem gerhana (58x50)
        d.polygon([(cx - 16, 16 + bob), (cx + 16, 16 + bob), (cx + 13, base), (cx - 13, base)],
                  fill=(84, 70, 110, 255), outline=INK)
        # bahu batu asimetris: kiri raksasa bergerigi, kanan kecil
        d.polygon([(cx - 22, 22 + bob), (cx - 20, 10 + bob), (cx - 13, 5 + bob),
                   (cx - 7, 11 + bob), (cx - 8, 24 + bob)], fill=(104, 88, 136, 255), outline=INK)
        d.polygon([(cx + 8, 16 + bob), (cx + 15, 12 + bob), (cx + 19, 18 + bob),
                   (cx + 16, 25 + bob), (cx + 9, 24 + bob)], fill=(88, 74, 118, 255), outline=INK)
        for pts in [[(cx - 18, 12), (cx - 14, 17), (cx - 16, 22)],
                    [(cx - 4, 20), (cx - 1, 26), (cx - 4, 33)],
                    [(cx + 7, 30), (cx + 4, 36), (cx + 7, 42)]]:  # retak lava
            d.line([(x, y + bob) for x, y in pts], fill=EMBER, width=2)
            d.line([(x, y + bob) for x, y in pts], fill=GOLD, width=1)
        d.rectangle([cx - 7, 5 + bob, cx + 7, 17 + bob], fill=(96, 80, 128, 255), outline=INK)
        d.rectangle([cx - 5, 10 + bob, cx - 2, 12 + bob], fill=AMBER)
        d.rectangle([cx + 2, 10 + bob, cx + 5, 12 + bob], fill=AMBER)
        crescent(d, cx, 27 + bob, 7, GOLD, bg=(84, 70, 110, 255))  # inti gerhana dada
        d.line([(cx - 18, 24 + bob), (cx - 21, 40 + bob)], fill=(84, 70, 110, 255), width=7)
        d.line([(cx + 18, 24 + bob), (cx + 21, 38 - bob)], fill=(84, 70, 110, 255), width=7)
        for dx, dy in [(-10, 20), (9, 34), (-6, 38)]:
            star4(d, cx + dx, dy + bob, 2, LILAC)
    return im

ENEMY_RIM = (232, 226, 255, 255)
for kind in ["shade", "husk", "sprinter", "charger", "splitter", "cultist",
             "leech", "warden", "summoner", "spitter"]:
    sheet = Image.new("RGBA", (52 * 4, 44), (0, 0, 0, 0))
    for f in range(4):
        sheet.alpha_composite(rim_light(draw_enemy(kind, f), ENEMY_RIM), (f * 52, 0))
    save(up(sheet, 4), f"enemy-{kind}.webp")
sheet = Image.new("RGBA", (58 * 4, 50), (0, 0, 0, 0))
for f in range(4):
    sheet.alpha_composite(rim_light(draw_enemy("brute", f, 58, 50), ENEMY_RIM), (f * 58, 0))
save(up(sheet, 4), "enemy-brute.webp")  # 232x200 per frame

# ---------------------------------------------------------------- boss
BOSS = {"padang": (AMBER, INDIGO), "rawa": (AURORA, (14, 66, 62, 255)),
        "reruntuhan": (CORAL, (80, 34, 62, 255)),
        "puncak": (GOLD, (26, 20, 52, 255))}  # v26 Penjaga Puncak obsidian
def draw_boss(mapid, frame):
    """68x60. v23 siluet beda per map:
    padang = cakram gerhana besar + tanduk amber melengkung;
    rawa = tanduk ranting bercabang + tetes aurora + lumut, tanpa cakram;
    reruntuhan = halo patah melayang + bahu batu kotak, tanpa cakram;
    puncak (v26) = SAYAP CAKRAM gerhana bertumpuk + mahkota sabit emas.
    Sayap segmentasi 3 bulu, cakar menyatu dengan lengan (satu poligon).
    Konten digeser turun: tidak clip tepi atas."""
    core, cloak = BOSS[mapid]
    im = Image.new("RGBA", (68, 60), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    bob = [1, 0, 1, 0][frame % 4]
    cx, base = 34, 58
    flap = [0, 2, 0, -1][frame % 4]
    wing = _blend(cloak, INK, 0.15)
    wing2 = _blend(cloak, CREAM, 0.14)
    if mapid == "puncak":
        # v26 sayap cakram: 3 cakram gerhana bertumpuk per sisi (bukan bulu)
        for sgn in (-1, 1):
            for i, (dx, dy, rr) in enumerate([(24, 14, 11), (28, 24, 9), (25, 34, 7)]):
                ccx, ccy = cx + sgn * dx, dy + bob - flap
                d.ellipse([ccx - rr, ccy - rr, ccx + rr, ccy + rr],
                          fill=INK, outline=AMBER if i == 0 else _blend(AMBER, INK, 0.35), width=2)
                d.ellipse([ccx - rr + 3, ccy - rr + 3, ccx + rr - 3, ccy + rr - 3],
                          outline=_blend(GOLD, CREAM, 0.35), width=1)
    # sayap segmentasi: 3 bulu tumpang tindih per sisi
    for sgn in (-1, 1) if mapid != "puncak" else ():
        for i in range(3):
            y0 = 16 + i * 7 + bob - flap
            tipx = cx + sgn * (31 - i * 3)
            d.polygon([(cx + sgn * 7, y0), (tipx, y0 - 9 + i * 3),
                       (cx + sgn * (26 - i * 3), y0 + 6), (cx + sgn * 9, y0 + 9)],
                      fill=wing if i % 2 == 0 else wing2, outline=INK)
    if mapid == "padang":
        # cakram gerhana besar di belakang kepala + korona amber
        d.ellipse([cx - 14, 3 + bob, cx + 14, 31 + bob], fill=INK, outline=AMBER, width=3)
        d.ellipse([cx - 10, 7 + bob, cx + 10, 27 + bob], outline=_blend(AMBER, CREAM, 0.4), width=1)
        for sgn in (-1, 1):  # tanduk amber melengkung keluar-atas
            d.polygon([(cx + sgn * 6, 12 + bob), (cx + sgn * 17, 2 + bob),
                       (cx + sgn * 18, 9 + bob), (cx + sgn * 9, 16 + bob)],
                      fill=AMBER, outline=INK)
    elif mapid == "rawa":
        # tanduk ranting bercabang (garis tebal cokelat + cabang kecil)
        for sgn in (-1, 1):
            d.line([(cx + sgn * 5, 14 + bob), (cx + sgn * 13, 4 + bob)],
                   fill=(92, 64, 40, 255), width=4)
            d.line([(cx + sgn * 10, 8 + bob), (cx + sgn * 17, 5 + bob)],
                   fill=(92, 64, 40, 255), width=3)
            d.line([(cx + sgn * 12, 6 + bob), (cx + sgn * 14, 1 + bob)],
                   fill=(92, 64, 40, 255), width=2)
            star4(d, cx + sgn * 17, 4 + bob, 3, AURORA)  # kunang di ujung ranting
    elif mapid == "puncak":
        # v26 mahkota sabit: sabit emas besar melengkung di atas kepala
        crescent(d, cx, 8 + bob, 10, GOLD, bg=INK)
        star4(d, cx, 3 + bob, 3, GOLD)
        for sgn in (-1, 1):  # tanduk obsidian pendek berujung amber
            d.polygon([(cx + sgn * 6, 14 + bob), (cx + sgn * 15, 8 + bob),
                       (cx + sgn * 14, 16 + bob), (cx + sgn * 8, 19 + bob)],
                      fill=(40, 34, 78, 255), outline=INK)
            d.polygon([(cx + sgn * 13, 9 + bob), (cx + sgn * 15, 8 + bob),
                       (cx + sgn * 14, 13 + bob)], fill=AMBER)
    else:
        # halo patah: busur coral dengan celah + serpihan melayang
        d.arc([cx - 13, 2 + bob, cx + 13, 22 + bob], start=200, end=520,
              fill=CORAL, width=4)
        d.arc([cx - 13, 2 + bob, cx + 13, 22 + bob], start=35, end=110,
              fill=_blend(CORAL, CREAM, 0.35), width=4)
        d.polygon([(cx + 15, 6 + bob), (cx + 19, 10 + bob), (cx + 14, 12 + bob)],
                  fill=CORAL, outline=INK)  # serpihan halo
    # jubah besar
    d.polygon([(cx - 9, 20 + bob), (cx + 9, 20 + bob), (cx + 17, base - 3),
               (cx + 9, base), (cx, base - 5), (cx - 9, base), (cx - 17, base - 3)],
              fill=cloak, outline=INK)
    d.polygon([(cx - 4, 24 + bob), (cx, 24 + bob), (cx, base - 8), (cx - 8, base - 5)],
              fill=_blend(cloak, CREAM, 0.16))   # panel 2-tone
    d.polygon([(cx, 24 + bob), (cx + 4, 24 + bob), (cx + 8, base - 5), (cx, base - 8)],
              fill=_blend(cloak, INK, 0.3))
    d.line([(cx - 15, base - 6), (cx, base - 3), (cx + 15, base - 6)], fill=core, width=2)
    if mapid == "reruntuhan":
        # bahu batu kotak + retak coral di jubah
        for sgn in (-1, 1):
            d.polygon([(cx + sgn * 8, 20 + bob), (cx + sgn * 19, 17 + bob),
                       (cx + sgn * 20, 28 + bob), (cx + sgn * 10, 30 + bob)],
                      fill=(96, 88, 128, 255), outline=INK)
            d.line([(cx + sgn * 12, 20 + bob), (cx + sgn * 15, 25 + bob)],
                   fill=CORAL, width=2)
        d.line([(cx - 6, 38 + bob), (cx - 2, 44 + bob), (cx - 6, 50 + bob)],
               fill=CORAL, width=2)
    if mapid == "puncak":
        # v26 retak amber bercabang di jubah obsidian + bahu cakram kecil
        d.line([(cx - 5, 30 + bob), (cx - 2, 38 + bob), (cx - 6, 46 + bob),
                (cx - 3, 53 + bob)], fill=AMBER, width=2)
        d.line([(cx + 6, 34 + bob), (cx + 3, 42 + bob), (cx + 7, 50 + bob)],
               fill=_blend(AMBER, EMBER, 0.4), width=2)
        d.line([(cx - 2, 38 + bob), (cx + 3, 42 + bob)], fill=GOLD, width=1)
        for sgn in (-1, 1):
            d.ellipse([cx + sgn * 13 - 5, 17 + bob, cx + sgn * 13 + 5, 27 + bob],
                      fill=INK, outline=AMBER, width=2)
    if mapid == "rawa":
        # lumut di bahu/hem + tetes aurora menggantung
        for mx, my, mr in [(-12, 24, 5), (11, 26, 4), (-8, 48, 4), (9, 50, 5)]:
            d.ellipse([cx + mx - mr, my + bob, cx + mx + mr, my + mr + bob],
                      fill=(46, 150, 96, 255))
        for dx in (-14, -5, 6, 14):
            ty = base - 12 - (abs(dx) % 5)
            d.polygon([(cx + dx, ty), (cx + dx + 3, ty + 6), (cx + dx, ty + 9),
                       (cx + dx - 3, ty + 6)], fill=AURORA, outline=INK)
    # kepala gelap + mata core menyala + taring
    d.ellipse([cx - 7, 11 + bob, cx + 7, 26 + bob], fill=(30, 24, 70, 255), outline=INK)
    d.ellipse([cx - 4, 17 + bob, cx - 1, 20 + bob], fill=core)
    d.ellipse([cx + 1, 17 + bob, cx + 4, 20 + bob], fill=core)
    d.polygon([(cx - 3, 23 + bob), (cx, 26 + bob), (cx + 3, 23 + bob)], fill=CREAM)
    # inti dada + lengan menyatu cakar (satu poligon bahu->cakar)
    hexlantern(d, cx, 36 + bob, 8, core=core)
    for sgn in (-1, 1):
        wy = 42 + bob + (2 if sgn > 0 and frame % 2 else 0)
        d.polygon([(cx + sgn * 8, 27 + bob), (cx + sgn * 17, 34 + bob),
                   (cx + sgn * 24, wy + 6), (cx + sgn * 19, wy + 4),
                   (cx + sgn * 22, wy + 10), (cx + sgn * 16, wy + 6),
                   (cx + sgn * 17, wy + 11), (cx + sgn * 12, wy + 4),
                   (cx + sgn * 9, 36 + bob)], fill=_blend(cloak, INK, 0.2), outline=INK)
        for i in range(3):  # ujung cakar krem di ujung poligon yang sama
            d.polygon([(cx + sgn * (19 - i * 3), wy + 4 + i * 2),
                       (cx + sgn * (24 - i * 2), wy + 6 + i * 3),
                       (cx + sgn * (16 - i * 2), wy + 7 + i * 2)], fill=CREAM)
    return im

for m in BOSS:
    sheet = Image.new("RGBA", (68 * 4, 60), (0, 0, 0, 0))
    rim = _blend(BOSS[m][0], CREAM, 0.5)
    for f in range(4):
        sheet.alpha_composite(rim_light(draw_boss(m, f), rim), (f * 68, 0))
    save(up(sheet, 4), f"boss-{m}.webp")  # 272x240 per frame

if SPRITES_ONLY:
    print("SELESAI (sprites saja) ->", OUT)
    sys.exit(0)

# ---------------------------------------------------------------- ikon
def draw_icon(sym, col):
    """32x32, glyph besar terbaca."""
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = 16
    if sym == "lantern": hexlantern(d, c, c, 13, core=col)
    elif sym == "nova":
        d.ellipse([4, 4, 28, 28], outline=col, width=3); star4(d, c, c, 9, col)
    elif sym == "bolt":
        d.polygon([(19, 2), (8, 18), (14, 18), (11, 30), (24, 13), (17, 13)], fill=col, outline=INK)
    elif sym == "frost":
        for i in range(6):
            a = i * math.pi / 3
            d.line([(c, c), (c + math.cos(a) * 13, c + math.sin(a) * 13)], fill=col, width=3)
            bx, by = c + math.cos(a) * 9, c + math.sin(a) * 9
            for s in (-0.7, 0.7):
                d.line([(bx, by), (bx + math.cos(a + s) * 5, by + math.sin(a + s) * 5)], fill=col, width=2)
    elif sym == "multi":
        # v23: kipas 3 baut tebal dari satu titik (bukan 3 bintang kecil)
        for ang in (-0.62, 0.0, 0.62):
            tx, ty = c + math.sin(ang) * 15, 26 - math.cos(ang) * 21
            d.line([(c, 27), (tx, ty)], fill=col, width=5)
            star4(d, tx, ty, 7, col)
        d.ellipse([c - 4, 23, c + 4, 31], fill=CREAM, outline=INK)
    elif sym == "pierce":
        # v23: panah tebal menembus cincin target
        d.ellipse([13, 3, 29, 19], outline=col, width=5)
        d.line([(3, 29), (25, 7)], fill=CREAM, width=6)
        d.line([(3, 29), (25, 7)], fill=col, width=3)
        d.polygon([(29, 2), (30, 11), (21, 10)], fill=CREAM, outline=INK)
        d.polygon([(3, 29), (3, 20), (10, 24)], fill=col, outline=INK)
        d.polygon([(3, 29), (12, 29), (8, 22)], fill=col, outline=INK)
    elif sym == "homing":
        # v23: bintang besar + jejak lengkung tebal bermata panah
        d.arc([1, 5, 25, 31], start=25, end=215, fill=col, width=5)
        d.polygon([(3, 24), (10, 29), (2, 31)], fill=col, outline=INK)
        star4(d, 21, 11, 11, col); star4(d, 21, 11, 5, CREAM)
    elif sym == "swamp":
        # v23: tetes racun besar di atas gelombang tebal
        d.polygon([(16, 1), (24, 13), (25, 19), (20, 24), (12, 24), (7, 19), (8, 13)],
                  fill=col, outline=INK)
        d.ellipse([11, 14, 15, 19], fill=CREAM)
        for y in (26, 30):
            d.line([(2, y), (9, y - 3), (16, y), (23, y - 3), (30, y)], fill=col, width=4)
    elif sym == "clone":
        # v23: dua siluet bertudung tumpang tindih (bayangan di belakang)
        for dx, dy, cc in [(7, -3, _blend(col, INK, 0.35)), (-5, 3, col)]:
            d.polygon([(c + dx, 4 + dy), (c + dx + 8, 14 + dy), (c + dx + 9, 28 + dy),
                       (c + dx - 9, 28 + dy), (c + dx - 8, 14 + dy)], fill=cc, outline=INK)
            d.ellipse([c + dx - 4, 9 + dy, c + dx + 4, 17 + dy], fill=INK)
            d.rectangle([c + dx - 3, 12 + dy, c + dx - 1, 14 + dy], fill=CREAM)
            d.rectangle([c + dx + 1, 12 + dy, c + dx + 3, 14 + dy], fill=CREAM)
    elif sym == "tower":
        d.polygon([(11, 29), (13, 13), (19, 13), (21, 29)], fill=col, outline=INK)
        hexlantern(d, c, 9, 7, core=GOLD)
        d.rectangle([8, 27, 24, 30], fill=col, outline=INK)
    elif sym == "echo":
        for r in (6, 10, 14):
            d.arc([c - r, c - r, c + r, c + r], start=110, end=250, fill=col, width=3)
        d.ellipse([20, 13, 26, 19], fill=col)
    elif sym == "twin":
        for dx in (-6, 6):
            d.line([(c + dx - 6, 26), (c + dx + 7, 6)], fill=CREAM, width=4)
            d.line([(c + dx - 9, 22), (c + dx - 3, 28)], fill=col, width=3)
    elif sym == "firechain":
        d.ellipse([4, 4, 18, 18], outline=col, width=4)
        d.ellipse([14, 14, 28, 28], outline=EMBER, width=4)
        star4(d, c, c, 5, GOLD)
    elif sym == "flame":
        d.polygon([(16, 2), (24, 14), (25, 22), (20, 29), (12, 29), (7, 22), (9, 13), (13, 17)],
                  fill=col, outline=INK)
        d.polygon([(16, 14), (20, 21), (18, 27), (13, 27), (11, 21)], fill=GOLD)
    elif sym == "rate":
        for dx in (-7, 2):
            d.polygon([(c + dx, 6), (c + dx + 9, 16), (c + dx, 26), (c + dx, 20),
                       (c + dx + 4, 16), (c + dx, 12)], fill=col, outline=INK)
    elif sym == "speed":
        d.polygon([(6, 10), (18, 10), (13, 5), (20, 5), (28, 16), (20, 27), (13, 27), (18, 22), (6, 22)],
                  fill=col, outline=INK)
    elif sym == "magnet":
        d.arc([6, 4, 26, 28], start=0, end=180, fill=col, width=7)
        d.rectangle([3, 3, 10, 16], fill=col, outline=INK)
        d.rectangle([22, 3, 29, 16], fill=col, outline=INK)
        d.rectangle([3, 3, 10, 8], fill=CREAM); d.rectangle([22, 3, 29, 8], fill=CREAM)
    elif sym == "heart":
        d.polygon([(16, 29), (5, 17), (5, 9), (10, 5), (16, 9), (22, 5), (27, 9), (27, 17)],
                  fill=col, outline=INK)
        d.ellipse([8, 8, 13, 13], fill=(255, 190, 200, 255))
    elif sym == "dash":
        for i, y in enumerate((9, 16, 23)):
            d.line([(4, y), (16 - i * 2, y)], fill=col, width=3)
        d.polygon([(16, 6), (29, 16), (16, 26), (19, 16)], fill=col, outline=INK)
    elif sym == "moon":
        d.ellipse([2, 3, 28, 29], fill=col)
        cut = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        ImageDraw.Draw(cut).ellipse([11, -2, 35, 22], fill=(0, 0, 0, 255))
        im.paste((0, 0, 0, 0), (0, 0), cut.split()[3]); d = ImageDraw.Draw(im)
        star4(d, 25, 7, 5, GOLD)
    elif sym == "leaf":
        d.polygon([(26, 4), (26, 18), (16, 27), (5, 27), (5, 16), (14, 6)], fill=col, outline=INK)
        d.line([(8, 25), (23, 8)], fill=INK, width=2)
    elif sym == "thorn":
        d.polygon([(8, 29), (13, 6), (17, 29)], fill=col, outline=INK)
        d.polygon([(16, 29), (22, 3), (26, 29)], fill=col, outline=INK)
    elif sym == "drop":
        d.polygon([(16, 3), (24, 16), (25, 22), (20, 28), (12, 28), (7, 22), (8, 16)], fill=col, outline=INK)
        d.ellipse([11, 17, 15, 22], fill=CREAM)
    elif sym == "exec":
        d.line([(9, 26), (23, 8)], fill=CREAM, width=5)
        d.polygon([(23, 3), (29, 9), (21, 12)], fill=col, outline=INK)
        d.line([(6, 22), (12, 28)], fill=col, width=4)
        d.ellipse([3, 3, 15, 15], fill=col)
        cut = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
        ImageDraw.Draw(cut).ellipse([8, 0, 19, 12], fill=(0, 0, 0, 255))
        im.paste((0, 0, 0, 0), (0, 0), cut.split()[3]); d = ImageDraw.Draw(im)
    elif sym == "storm":  # combine: petir+beku
        draw = draw_icon("bolt", AURORA); im.alpha_composite(draw, (0, 0)); d = ImageDraw.Draw(im)
        star4(d, 24, 24, 7, MINT)
    elif sym == "ring":
        d.ellipse([4, 4, 28, 28], outline=col, width=4)
        hexlantern(d, c, c, 8, core=col)
    elif sym == "crown":
        d.polygon([(5, 24), (7, 10), (13, 17), (16, 7), (20, 17), (25, 10), (27, 24)],
                  fill=col, outline=INK)
        d.rectangle([5, 24, 27, 28], fill=col, outline=INK)
        star4(d, c, 19, 5, INK)
    elif sym == "vortex":
        for r, a0 in ((13, 0), (9, 120), (5, 240)):
            d.arc([c - r, c - r, c + r, c + r], start=a0, end=a0 + 220, fill=col, width=4)
    elif sym == "sword":
        d.line([(8, 25), (22, 9)], fill=CREAM, width=5)
        d.polygon([(22, 4), (28, 10), (20, 13)], fill=col, outline=INK)
        d.line([(5, 21), (12, 28)], fill=GOLD, width=4)
    elif sym == "bow":
        d.arc([4, 2, 28, 30], start=290, end=70, fill=col, width=4)
        d.line([(21, 4), (21, 28)], fill=CREAM, width=2)
        d.line([(6, 16), (27, 16)], fill=CREAM, width=3)
        d.polygon([(27, 16), (21, 12), (21, 20)], fill=col)
    elif sym == "spear":
        d.line([(7, 28), (22, 10)], fill=(150, 100, 56, 255), width=4)
        d.polygon([(22, 3), (28, 10), (19, 13)], fill=CREAM, outline=INK)
        star4(d, 12, 20, 5, col)
    elif sym == "staff":
        d.line([(12, 29), (18, 12)], fill=(120, 80, 44, 255), width=4)
        hexlantern(d, 20, 9, 8, core=col)
    elif sym == "star":
        star4(d, c, c, 14, col); star4(d, c, c, 6, CREAM)
    elif sym == "rasi":  # v27 rasi bintang: titik terhubung + bintang besar
        pts = [(7, 24), (12, 13), (20, 17), (25, 7)]
        d.line(pts, fill=col, width=3)
        for x, y in pts:
            d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=CREAM, outline=INK)
        star4(d, 24, 24, 7, col); star4(d, 24, 24, 3, CREAM)
        crescent(d, 8, 8, 5, LILAC, bg=None)
    elif sym == "hero":
        pass  # diisi sprite hero di sheet senjata-ultimate
    else:
        star4(d, c, c, 13, col)
    return im

AKTIF = [("lantern", AMBER), ("nova", GOLD), ("bolt", AURORA), ("frost", MINT),
         ("multi", EMBER), ("pierce", LILAC), ("homing", GOLD), ("swamp", (46, 230, 168, 255)),
         ("clone", LILAC), ("tower", GOLD), ("echo", AURORA), ("twin", EMBER), ("firechain", EMBER),
         ("rasi", MINT)]  # v27
PASIF = [("flame", EMBER), ("rate", GOLD), ("speed", AURORA), ("magnet", AURORA),
         ("heart", CORAL), ("dash", LILAC), ("moon", GOLD), ("leaf", (46, 230, 168, 255)),
         ("thorn", EMBER), ("drop", CORAL), ("exec", LILAC)]
COMBINE = [("storm", AURORA), ("ring", GOLD), ("pierce", GOLD), ("crown", EMBER),
           ("vortex", MINT), ("nova", AURORA), ("homing", GOLD), ("swamp", MINT),
           ("clone", CORAL), ("tower", GOLD), ("echo", MINT), ("ring", EMBER), ("crown", CORAL),
           ("rasi", MINT)]  # v27 Peta Rasi
SLOT = [("flame", EMBER), ("frost", MINT), ("bolt", AURORA), ("drop", (46, 230, 168, 255)),
        ("lantern", AMBER), ("moon", LILAC), ("star", GOLD)]

def icon_sheet(items, cols, cell, name, scale):
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * cell, rows * cell), (0, 0, 0, 0))
    for i, (sym, col) in enumerate(items):
        ic = up(draw_icon(sym, col), scale)
        x = (i % cols) * cell + (cell - ic.width) // 2
        y = (i // cols) * cell + (cell - ic.height) // 2
        sheet.alpha_composite(ic, (x, y))
    save(sheet, name)

icon_sheet(AKTIF, 4, 128, "icons-aktif.webp", 4)      # 512x512
icon_sheet(PASIF, 4, 128, "icons-pasif.webp", 4)      # 512x384
icon_sheet(COMBINE, 4, 128, "icons-combine.webp", 4)  # 512x512
icon_sheet(SLOT, 4, 160, "icons-slot.webp", 5)        # 640x320

# senjata (6) + ultimate per hero (7 sejak v27, sprite hero besar)
sheet = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
for i, (sym, col) in enumerate([("lantern", AMBER), ("bow", AURORA), ("ring", LILAC),
                                ("spear", GOLD), ("staff", MINT), ("sword", EMBER)]):
    sheet.alpha_composite(up(draw_icon(sym, col), 4), ((i % 4) * 128, (i // 4) * 128))
for i, hero in enumerate(HEROES):
    spr = up(rim_light(draw_hero(hero, 8), _blend(HEROES[hero]["glow"], CREAM, 0.55)), 3)
    cell = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    cell.alpha_composite(spr, ((128 - spr.width) // 2, 128 - spr.height))
    idx = i + 6
    sheet.alpha_composite(cell, ((idx % 4) * 128, (idx // 4) * 128))
save(sheet, "icons-senjata-ultimate.webp")

# ---------------------------------------------------------------- props
def draw_prop(idx):
    im = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if idx <= 7:  # v23 ellipse kontak tanah (fake-iso, prop menapak)
        d.ellipse([8, 54, 56, 63], fill=(6, 5, 22, 150))
    stone, stone2 = (74, 68, 118, 255), (96, 88, 148, 255)
    if idx == 0:    # tiang lentera
        d.rectangle([29, 22, 35, 60], fill=(60, 48, 40, 255), outline=INK)
        d.rectangle([24, 58, 40, 62], fill=stone, outline=INK)
        hexlantern(d, 32, 14, 13)
        d.line([(32, 2), (32, 6)], fill=INK, width=3)
    elif idx == 1:  # lengkungan reruntuhan
        d.rectangle([8, 14, 18, 60], fill=stone, outline=INK)
        d.rectangle([46, 20, 56, 60], fill=stone, outline=INK)
        d.polygon([(6, 16), (32, 4), (58, 16), (58, 24), (32, 13), (6, 24)], fill=stone2, outline=INK)
        star4(d, 32, 12, 5, GOLD)
        for x, y in [(12, 30), (50, 38), (12, 46)]:
            d.line([(x, y), (x + 5, y + 6)], fill=INK, width=1)
    elif idx == 2:  # pilar
        d.rectangle([24, 10, 40, 56], fill=stone, outline=INK)
        d.rectangle([20, 6, 44, 12], fill=stone2, outline=INK)
        d.rectangle([20, 54, 44, 61], fill=stone2, outline=INK)
        for x in (28, 32, 36):
            d.line([(x, 14), (x, 52)], fill=(52, 46, 92, 255), width=2)
        crescent(d, 32, 30, 6, GOLD, bg=stone)
    elif idx == 3:  # pinus bintang
        d.rectangle([29, 46, 35, 61], fill=(80, 54, 36, 255), outline=INK)
        for i, (w, y) in enumerate([(26, 44), (20, 32), (13, 20)]):
            d.polygon([(32 - w, y), (32 + w, y), (32, y - 18)], fill=(26, 84, 84, 255), outline=INK)
        star4(d, 32, 6, 6, GOLD)
        for x, y in [(22, 36), (42, 30), (30, 24)]:
            star4(d, x, y, 3, MINT)
    elif idx == 4:  # shrine slot
        d.polygon([(14, 60), (20, 30), (44, 30), (50, 60)], fill=stone, outline=INK)
        d.polygon([(10, 32), (32, 14), (54, 32)], fill=stone2, outline=INK)
        hexlantern(d, 32, 42, 11)
        star4(d, 32, 16, 5, GOLD)
    elif idx == 5:  # peti / forge
        d.rectangle([10, 30, 54, 58], fill=(110, 72, 42, 255), outline=INK)
        d.polygon([(10, 32), (16, 20), (48, 20), (54, 32)], fill=(140, 92, 52, 255), outline=INK)
        d.rectangle([28, 20, 36, 58], fill=GOLD, outline=INK)
        hexlantern(d, 32, 40, 8)
    elif idx == 6:  # dinding patah
        d.polygon([(8, 60), (8, 26), (20, 18), (30, 30), (40, 20), (54, 30), (54, 60)],
                  fill=stone, outline=INK)
        for y in (36, 46, 54):
            d.line([(10, y), (52, y)], fill=(52, 46, 92, 255), width=2)
        for x in (20, 34, 46):
            d.line([(x, 30), (x, 58)], fill=(52, 46, 92, 255), width=2)
        d.polygon([(44, 60), (52, 48), (60, 60)], fill=stone2, outline=INK)
    elif idx == 7:  # batu rune
        d.polygon([(14, 60), (20, 34), (34, 24), (48, 36), (50, 60)], fill=stone, outline=INK)
        d.polygon([(20, 34), (34, 24), (40, 40), (26, 46)], fill=stone2)
        star4(d, 33, 42, 6, AURORA)
    elif idx == 8:  # permata XP
        d.polygon([(32, 10), (46, 28), (32, 56), (18, 28)], fill=AURORA, outline=INK)
        d.polygon([(32, 10), (40, 28), (32, 56), (24, 28)], fill=MINT)
        d.polygon([(18, 28), (46, 28), (32, 20)], fill=CREAM)
    elif idx == 9:  # kristal pelangi / magnet
        cols = [CORAL, EMBER, GOLD, (46, 230, 168, 255), AURORA, LILAC]
        for i, col in enumerate(cols):
            x = 16 + i * 6
            d.polygon([(x, 54), (x + 3, 16 + abs(i - 2.5) * 4), (x + 7, 54)], fill=col, outline=INK)
        star4(d, 32, 12, 7, CREAM)
    elif idx == 10:  # hati
        d.polygon([(32, 56), (12, 34), (12, 20), (21, 13), (32, 21), (43, 13), (52, 20), (52, 34)],
                  fill=CORAL, outline=INK)
        d.ellipse([18, 19, 27, 28], fill=(255, 190, 200, 255))
    else:            # 11 bintang (kill/skin)
        star4(d, 32, 32, 24, GOLD)
        star4(d, 32, 32, 11, CREAM)
    if idx in (1, 2, 4, 5, 6, 7):
        # v23 sisi gelap fake-iso: bidang kanan digelapkan hanya di atas
        # piksel prop yang sudah ada (mask dari alfa saat ini)
        shade = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
        sd = ImageDraw.Draw(shade)
        sd.polygon([(40, 4), (64, 18), (64, 64), (40, 64)], fill=(10, 8, 34, 110))
        mask = im.split()[3].point(lambda v: 255 if v > 40 else 0)
        im.paste(Image.alpha_composite(im, shade), (0, 0), mask)
    return im

sheet = Image.new("RGBA", (1024, 768), (0, 0, 0, 0))
for i in range(12):
    sheet.alpha_composite(up(draw_prop(i), 4), ((i % 4) * 256, (i // 4) * 256))
save(sheet, "props.webp")

# ---------------------------------------------------------------- proyektil/VFX
def draw_proj(idx):
    im = Image.new("RGBA", (48, 36), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cx, cy = 24, 18
    if idx == 0:    # bintang penjaga (hadap kanan + ekor)
        d.polygon([(4, cy), (20, cy - 4), (20, cy + 4)], fill=(255, 183, 3, 160))
        star4(d, 30, cy, 13, GOLD); star4(d, 30, cy, 6, CREAM)
    elif idx == 1:  # spora tabib
        d.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=(46, 230, 168, 255), outline=INK)
        d.ellipse([cx - 6, cy - 7, cx, cy - 1], fill=MINT)
        for dx, dy in [(-16, -6), (-18, 4), (-13, 9)]:
            d.ellipse([cx + dx - 3, cy + dy - 3, cx + dx + 3, cy + dy + 3], fill=AURORA)
    elif idx == 2:  # sabit pemburu
        crescent(d, cx, cy, 14, LILAC)
        cut = Image.new("RGBA", (48, 36), (0, 0, 0, 0))
        ImageDraw.Draw(cut).ellipse([cx - 4, cy - 17, cx + 22, cy + 6], fill=(0, 0, 0, 255))
        im.paste((0, 0, 0, 0), (0, 0), cut.split()[3])
    elif idx == 3:  # gear arsitek
        for i in range(8):
            a = i * math.pi / 4
            d.rectangle([cx + math.cos(a) * 12 - 3, cy + math.sin(a) * 12 - 3,
                         cx + math.cos(a) * 12 + 3, cy + math.sin(a) * 12 + 3], fill=GOLD, outline=INK)
        d.ellipse([cx - 11, cy - 11, cx + 11, cy + 11], fill=GOLD, outline=INK)
        d.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=INK)
        star4(d, cx, cy, 4, CREAM)
    elif idx == 4:  # gelombang penyanyi
        for r in (6, 11, 16):
            d.arc([cx - r, cy - r, cx + r, cy + r], start=300, end=60, fill=AURORA, width=4)
        d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=MINT)
    elif idx == 5:  # api ksatria / musuh
        d.polygon([(44, cy), (26, cy - 9), (14, cy - 13), (18, cy - 4), (6, cy),
                   (18, cy + 4), (14, cy + 13), (26, cy + 9)], fill=EMBER, outline=INK)
        d.polygon([(38, cy), (24, cy - 5), (16, cy), (24, cy + 5)], fill=GOLD)
    elif idx == 6:  # panah tembus
        d.line([(6, cy), (36, cy)], fill=CREAM, width=4)
        d.polygon([(36, cy - 7), (46, cy), (36, cy + 7)], fill=GOLD, outline=INK)
        d.polygon([(6, cy), (14, cy - 8), (16, cy)], fill=LILAC)
        d.polygon([(6, cy), (14, cy + 8), (16, cy)], fill=LILAC)
    elif idx == 7:  # petir
        d.polygon([(28, 1), (14, 20), (22, 20), (17, 35), (36, 14), (27, 14)], fill=AURORA, outline=INK)
        d.polygon([(27, 5), (19, 18), (24, 18), (21, 29), (32, 15), (26, 15)], fill=CREAM)
    elif idx == 8:  # nova cincin
        d.ellipse([cx - 16, cy - 13, cx + 16, cy + 13], outline=GOLD, width=5)
        star4(d, cx, cy, 10, GOLD)
    elif idx == 9:  # beku
        for i in range(6):
            a = i * math.pi / 3
            d.line([(cx, cy), (cx + math.cos(a) * 15, cy + math.sin(a) * 13)], fill=MINT, width=4)
        d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=CREAM)
    elif idx == 10:  # genangan racun
        d.ellipse([4, cy - 8, 44, cy + 12], fill=(46, 230, 168, 200), outline=INK)
        d.ellipse([12, cy - 4, 36, cy + 8], fill=(120, 255, 205, 220))
        for x, y, r in [(16, cy, 3), (28, cy + 3, 4), (34, cy - 2, 2)]:
            d.ellipse([x - r, y - r, x + r, y + r], fill=MINT)
    elif idx == 12:  # v27 bintang ramalan Peramal (mint-ungu, ekor lengkung)
        d.arc([2, 4, 34, 34], start=120, end=300, fill=LILAC, width=4)
        d.arc([6, 8, 32, 32], start=130, end=290, fill=MINT, width=3)
        star4(d, 32, cy, 13, MINT); star4(d, 32, cy, 7, LILAC); star4(d, 32, cy, 3, CREAM)
        star4(d, 12, 8, 4, MINT); star4(d, 8, 28, 3, LILAC)
    else:           # 11 busur tebasan
        d.pieslice([cx - 20, cy - 17, cx + 20, cy + 17], start=300, end=60, fill=(255, 243, 214, 235))
        cut = Image.new("RGBA", (48, 36), (0, 0, 0, 0))
        ImageDraw.Draw(cut).ellipse([cx - 13, cy - 11, cx + 13, cy + 11], fill=(0, 0, 0, 255))
        im.paste((0, 0, 0, 0), (0, 0), cut.split()[3])
    return im

sheet = Image.new("RGBA", (192 * 4, 144 * 4), (0, 0, 0, 0))  # v27 baris ke-4: bintang ramalan
for i in range(13):
    sheet.alpha_composite(up(draw_proj(i), 4), ((i % 4) * 192, (i // 4) * 144))
save(sheet, "proj-vfx.webp")

# ---------------------------------------------------------------- lantai
FLOORS = {
    # base, garis iso, noda, warna rumput per map (v23)
    "tekstur-padang-gerhana": ((27, 33, 74), (34, 42, 92), (24, 58, 78), (86, 110, 190)),
    "tekstur-rawa-kabut":     ((16, 52, 56), (20, 66, 66), (18, 44, 66), (52, 190, 150)),
    "tekstur-reruntuhan-lentera": ((42, 30, 66), (52, 38, 80), (58, 34, 62), (150, 110, 96)),
    # v26 Puncak Gerhana: obsidian gelap, aksen retak amber (grass=amber redup)
    "tekstur-puncak-gerhana": ((18, 16, 36), (30, 26, 58), (24, 20, 48), (255, 183, 3)),
}
for name, (base, lite, blob, grass) in FLOORS.items():
    S = 256
    im = Image.new("RGB", (S, S), base)
    d = ImageDraw.Draw(im, "RGBA")
    # petak iso samar (seamless: pola periodik 64)
    for y in range(-1, 5):
        for x in range(-1, 5):
            cx, cy = x * 64 + (32 if y % 2 else 0), y * 32
            d.polygon([(cx, cy - 16), (cx + 32, cy), (cx, cy + 16), (cx - 32, cy)],
                      outline=lite + (70,))
    # noda lembut ber-wrap agar tile menyatu
    for _ in range(26):
        x, y, r = random.uniform(0, S), random.uniform(0, S), random.uniform(18, 52)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                d.ellipse([x + ox - r, y + oy - r * 0.55, x + ox + r, y + oy + r * 0.55],
                          fill=blob + (36,))
    # bintik bintang + rumput pixel, wrap
    for _ in range(136):  # v23 bintik -60%
        x, y = random.randrange(S), random.randrange(S)
        col = random.choice([GOLD, MINT, CREAM, LILAC])
        a = random.choice([22, 38, 58])  # v23 alpha turun
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                d.rectangle([x + ox, y + oy, x + ox + 1, y + oy + 1], fill=col[:3] + (a,))
    if name == "tekstur-puncak-gerhana":
        # v26 retak amber bercabang, wrap 3x3 agar seamless; alpha sedang
        # agar lantai tetap tenang di bawah sprite/permata.
        for _ in range(9):
            x, y = random.uniform(0, S), random.uniform(0, S)
            pts = [(x, y)]
            ang = random.uniform(0, 6.283)
            for _seg in range(random.randint(3, 5)):
                ang += random.uniform(-0.9, 0.9)
                step = random.uniform(14, 30)
                pts.append((pts[-1][0] + step * math.cos(ang),
                            pts[-1][1] + step * math.sin(ang)))
            for ox in (-S, 0, S):
                for oy in (-S, 0, S):
                    d.line([(px + ox, py + oy) for px, py in pts],
                           fill=(255, 183, 3, 58), width=2)
                    d.line([(px + ox, py + oy) for px, py in pts],
                           fill=(255, 209, 102, 38), width=1)
    for _ in range(10 if name == "tekstur-puncak-gerhana" else 34):
        x, y = random.randrange(S), random.randrange(S)
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                d.line([(x + ox, y + oy), (x + ox - 2, y + oy - 5)], fill=grass + (84,), width=1)
                d.line([(x + ox, y + oy), (x + ox + 2, y + oy - 6)], fill=grass + (64,), width=1)
    save(up(im, 2), name + ".webp", q=82)  # 512x512

# ---------------------------------------------------------------- portrait + poster
def backdrop(w, h, top, bottom):
    im = Image.new("RGBA", (w, h), top + (255,))
    d = ImageDraw.Draw(im, "RGBA")
    for y in range(h):
        t = y / max(1, h - 1)
        d.line([(0, y), (w, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    for _ in range(w * h // 520):
        x, y = random.randrange(w), random.randrange(h)
        d.rectangle([x, y, x + 1, y + 1], fill=CREAM[:3] + (random.choice([90, 150, 220]),))
    return im

sheet = Image.new("RGBA", (1536, 864), (0, 0, 0, 255))
for i, hero in enumerate(list(HEROES)[:6]):  # v27 peramal portrait terpisah di bawah
    cell = backdrop(128, 108, (30, 24, 78), (14, 12, 40))
    d = ImageDraw.Draw(cell, "RGBA")
    # gerhana besar di belakang + cahaya lentera
    d.ellipse([34, 4, 94, 64], fill=GOLD[:3] + (255,))
    d.ellipse([48, -4, 104, 52], fill=(22, 18, 58, 255))
    d.ellipse([24, 66, 104, 104], fill=AMBER[:3] + (46,))
    star4(d, 64, 34, 10, HEROES[hero]["glow"])  # motif; sprite hero di-overlay game
    sheet.alpha_composite(up(cell.convert("RGBA"), 4), ((i % 3) * 512, (i // 3) * 432))
save(sheet, "portrait-6-hero.webp", q=84)
# v27 portrait Peramal Kabut (sel tunggal 512x432, backdrop kabut mint-ungu)
cell = backdrop(128, 108, (26, 34, 84), (12, 16, 44))
d = ImageDraw.Draw(cell, "RGBA")
d.ellipse([34, 4, 94, 64], fill=MINT[:3] + (255,))
d.ellipse([48, -4, 104, 52], fill=(20, 20, 56, 255))
d.ellipse([24, 66, 104, 104], fill=AURORA[:3] + (52,))
for x, y in [(22, 30), (38, 52), (64, 40), (92, 58), (104, 26)]:
    star4(d, x, y, 4, MINT)
d.line([(22, 30), (38, 52), (64, 40), (92, 58), (104, 26)], fill=LILAC, width=2)
star4(d, 64, 34, 10, MINT)
save(up(cell.convert("RGBA"), 4), "portrait-peramal.webp", q=84)

poster = backdrop(400, 225, (26, 20, 72), (12, 10, 36))
d = ImageDraw.Draw(poster, "RGBA")
d.ellipse([268, 18, 356, 106], fill=GOLD[:3] + (255,))          # gerhana
d.ellipse([292, 8, 372, 88], fill=(18, 14, 50, 255))
d.polygon([(0, 225), (0, 168), (110, 146), (240, 164), (400, 140), (400, 225)],
          fill=(20, 26, 62, 255))                                 # padang
d.polygon([(0, 225), (0, 192), (160, 176), (400, 186), (400, 225)], fill=(15, 18, 46, 255))
for x, s in [(36, 1), (330, 1), (372, 0)]:                         # tiang lentera
    prop = draw_prop(0).resize((34, 34), Image.NEAREST)
    poster.alpha_composite(prop, (x, 150))
hero = rim_light(draw_hero("penjaga", 8), _blend(AMBER, CREAM, 0.55)).resize((104, 88), Image.NEAREST)
d.ellipse([140, 184, 220, 208], fill=AMBER[:3] + (40,))          # cahaya tanah
poster.alpha_composite(hero, (128, 118))
for kind, x, y in [("shade", 52, 168), ("charger", 268, 172), ("sprinter", 312, 188)]:
    poster.alpha_composite(rim_light(draw_enemy(kind, 1), ENEMY_RIM).resize((52, 44), Image.NEAREST), (x, y))
for x, y in [(70, 40), (150, 26), (210, 58), (96, 84), (250, 110)]:
    star4(d, x, y, 5, GOLD)
save(up(poster.convert("RGBA"), 4), "title-poster.jpg")           # 1600x900
print("SELESAI ->", OUT)
