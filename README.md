# 🏮 Lentera Bintang

Arena roguelite browser: kamu penjaga lentera di padang bintang. Bayangan datang
berombak — senjatamu menembak sendiri, tugasmu cuma gerak, ambil permata,
naik level, dan bertahan 3 menit sampai Penjaga Gerhana muncul di menit 2:30.
Kalahkan dia untuk menang.

**Main:** https://gareui.github.io/lentera-bintang/

## Cara main (3 langkah)
1. **Gerak saja** — joystick sentuh / WASD / panah. Senjata auto-aim menembak sendiri.
2. **Ambil permata 💎** yang dijatuhkan musuh untuk mengisi bar XP.
3. **Naik level** — pilih 1 dari 3 kekuatan (tembakan ganda, lentera pengawal,
   ledakan cahaya, magnet, dll).

Dash: tombol 💨 / Spasi (kebal sesaat). Elite muncul di menit 1:00 dan 1:58
menjatuhkan hati ❤️. Boss di 2:30 — kalahkan untuk menang; nyawa habis = kalah.

## Teknologi
Phaser 4.3.0 (vendored di `vendor/`), sprite prosedural, suara sintesis
WebAudio, UI HTML satu gaya (panel/kartu/tombol seragam). Tanpa build step —
buka `index.html` lewat server statis apa pun.

## Tes
- `?test=1` — tes internal 11 skenario (gerak, auto-fire, permata, level-up,
  upgrade, boss menang/kalah, restart).
- `node test/playtest.mjs` — playtest Chromium headless dengan input asli
  (klik Mulai, WASD, dash, pilih upgrade, joystick sentuh mobile) + screenshot.
