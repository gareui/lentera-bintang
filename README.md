# 🏮 Lentera Bintang

Arena roguelite browser: kamu penjaga lentera di padang bintang. Bayangan datang
berombak — senjatamu menembak sendiri, tugasmu cuma gerak, ambil permata,
naik level, dan bertahan 3 menit sampai Penjaga Gerhana muncul di menit 2:30.
Kalahkan dia untuk menang.

**Main:** https://gareui.github.io/lentera-bintang/

## Cara main (3 langkah)
1. **Gerak saja** — joystick sentuh / WASD / panah. Senjata auto-aim menembak sendiri.
2. **Ambil permata 💎** yang dijatuhkan musuh untuk mengisi bar XP.
3. **Naik level** — pilih 1 dari 4 kekuatan (tembakan ganda, lentera pengawal,
   ledakan cahaya, magnet, dll).

Dash: tombol 💨 / Spasi (kebal sesaat). Elite muncul di menit 1:00 dan 1:58
menjatuhkan hati ❤️. Boss di 2:30 — kalahkan untuk menang; nyawa habis = kalah.

## Teknologi
Phaser 4.3.0 (vendored di `vendor/`), sprite prosedural, suara sintesis
WebAudio, UI HTML satu gaya (panel/kartu/tombol seragam). Tanpa build step —
buka `index.html` lewat server statis apa pun.

## Tes
- `?test=1` — tes internal 33 skenario (gerak, auto-fire, permata, level-up,
  upgrade, boss menang/kalah, restart).
- `node test/playtest.mjs` — playtest Chromium headless dengan input asli
  (klik Mulai, WASD, dash, pilih upgrade, joystick sentuh mobile) + screenshot.

## v2 — title screen, setting, inovasi
- Title screen dengan Berkah Permanen (meta unlock ⭐ tersimpan lokal), menu
  Pengaturan (volume musik/SFX, guncangan, kualitas partikel, mode &
  sensitivitas joystick), tombol layar penuh, dan pause (⏸️/Esc/P, F=fullscreen).
- Anti-repetitif: arena berubah 3 fase (Padang → Rawa Kabut → Gerhana),
  event acak (Hujan Permata / Angin Bintang / Kabut Tebal), Misi Bintang
  berganti, evolusi senjata dari kombinasi upgrade, musuh baru charger &
  splitter, dan Altar Kabut risiko-hadiah.

## v3 — identitas Gerhana Amber + perbaikan tombol
- Perbaikan bug: layar Pengaturan kini selalu di atas layar Jeda (sebelumnya
  tertutup sehingga tidak bisa diklik), plus tombol Pengaturan langsung di
  HUD yang terpisah dari Jeda/Layar Penuh dengan area sentuh ≥48px dan QC
  tumpang tindih di ukuran HP. Suara master pindah ke dalam Pengaturan.
- Identitas visual khas **Gerhana Amber**: palet Indigo Gerhana, Violet
  Nebula, Amber Lentera, Krem Bintang, Aurora Mint, Coral Gerhana; motif
  lentera heksagon, bulan sabit, dan bintang empat sudut di logo/maskot,
  key art title screen, UI, arena konstelasi, lingkaran gerhana pusat,
  tiang lentera, batu rune, dan pinus bintang.
- Siluet berbentuk jelas per peran: Penjaga berjubah indigo bersyal coral
  dengan tongkat lentera heksagon; shade imp bertanduk sabit; sprinter
  komet coral; brute golem gerhana; charger banteng kabut; splitter slime
  aurora dua inti; boss Penguasa Gerhana berkorona dan bermahkota sabit.


## v3.1 — modal tunggal + responsive HP
- Single-modal manager: membuka Pengaturan menyembunyikan Jeda/Menu/Shop
  sepenuhnya (backdrop nyaris opaque), menutupnya kembali hanya ke layar asal
  (Jeda tetap Jeda, HUD langsung lanjut main).
- Portrait HP: wrap memenuhi layar, title card muat/dapat digeser vertikal,
  semua tombol terjangkau, prompt “Putar HP ke landscape” + tombol Layar Penuh.
- Landscape pendek: card dibatasi tinggi layar dan dapat digeser.
- Chip versi **v3.1** di title/settings dan cache-busting
  `vendor/phaser.min.js?v=3.1`; URL uji: `?v=3.1`.
- QC: `node test/qc-v31.mjs` memeriksa 390×844, 360×800, 844×390,
  740×360, screenshot title/settings, single-modal, dan overflow horizontal.

## v4 — Peti Gerhana, character sheet, environment isometric 2.5D
- Mengalahkan Penjaga Gerhana membuka **Peti Gerhana**: pilih 1 dari 3 hadiah
  permanen (unlock karakter/senjata/skin, +12 bintang, atau Berkah Permanen
  gratis satu tingkat), di luar bintang kemenangan yang langsung masuk.
- Koleksi permanen 10 item: 3 karakter (Penjaga Lentera, Tabib Rawa,
  Pemburu Gerhana), 3 senjata awal (Lentera Bintang, Panah Konstelasi,
  Cincin Nebula), 4 skin jubah (Amber, Aurora, Coral, Nebula). Unlock
  langsung terpasang dan mengubah statistik/cahaya run berikutnya.
- **Character sheet** dark ornate dari tombol title “Karakter & Koleksi”
  atau layar akhir: portrait, statistik dasar + perlengkapan, build dan
  evolusi run terakhir, rekor, bintang/peti, dan grid koleksi untuk
  memasang item yang sudah terbuka.
- Environment pseudo-3D isometric: lantai diamond isometrik, jalan diagonal,
  reruntuhan gothic (lengkungan, pilar, dinding patah, puing), bayangan
  panjang, Y-sort kedalaman untuk dekorasi/karakter/musuh, dan cahaya
  lentera hangat mengikuti pemain.
- Chip versi **v4**, cache-busting `?v=4`; QC `node test/qc-v4.mjs`
  memeriksa tes internal 39 skenario, character sheet/reward/iso di
  390×844, 844×390, 1280×720, single-modal, dan overflow.

## v4.1 — lega di ponsel, suasana hidup, satu art direction
- Layar ponsel tidak lagi penuh: dekorasi dipangkas dari ±156 elemen menjadi
  maksimal 70 (10 landmark reruntuhan di tepi, 16 pohon, 12 puing/batu,
  8 tiang lentera, 16 bunga), tile isometrik diperbesar dan garisnya
  dilembutkan, lingkaran gerhana serta batas arena disederhanakan.
- HUD ringkas di mobile: XP label disembunyikan, panel nyawa/timer/objective/
  misi diperkecil, banner tidak memenuhi layar, tombol dash 72px, dan
  character sheet portrait memakai grid statistik/koleksi 3 kolom yang padat.
- Suasana hidup dalam bahasa Gerhana Amber yang sama: kunang-kunang bintang,
  kabut indigo bergerak, bayangan awan melintas, daun aurora/coral melayang,
  api tiang lentera berkedip, cahaya pemain berdenyut, ayun jubah dan goyang
  musuh halus. Kualitas partikel di Pengaturan ikut mengatur lapisan ambient.
- Referensi gothic hanya jadi referensi siluet/kedalaman; implementasinya
  disatukan ke identitas Gerhana Amber (indigo = ruang tenang, amber =
  cahaya/tujuan, aurora = hidup, coral = bahaya), bukan tempelan ramai.
- Chip versi **v4.1**, cache-busting `?v=4.1`; QC `node test/qc-v41.mjs`
  memeriksa tes internal, kepadatan dekorasi, ambient, tumpang tindih HUD,
  dan screenshot title/character/gameplay di 390×844, 844×390, 740×360,
  1280×720.

## v4.2 — penerapan reel “10 free repos” (padanan browser)
- Langkah reel (Pixelorama/Godot/Terrain3D/TRELLIS/OceanWaves/Material
  Maker/Jolt/LimboAI/ACE-Step) diterapkan sebagai padanan browser, bukan
  migrasi engine: tekstur batu/tanah prosedural di atas lantai iso
  (Material Maker), zona elevasi + plinth bertingkat reruntuhan
  (Terrain3D), gelombang aurora/kabut cahaya bergerak (OceanWaves),
  behavior state musuh approach/strafe/retreat/telegraph/charge/recover
  (LimboAI), separation antar-musuh berbobot massa + knockback impuls
  meluruh + anti-tembus pemain (Jolt), dan musik adaptif WebAudio
  Padang/Rawa Kabut/Gerhana/Boss (ACE-Step).
- Kepadatan ponsel dijaga: dekorasi tetap ≤70 elemen, aurora lebar dan
  transparan, tekstur sangat tipis.
- Chip versi **v4.2**, cache-busting `?v=4.2`; QC `node test/qc-v42.mjs`
  (50 tes internal + 4 ukuran layar, screenshot title/character/game).

## v4.3 — title/main menu profesional
- Main menu didesain ulang ala menu game indie (referensi Dragon Age
  Origins / The Last Faith / Absolum sebagai arah komposisi): logo besar
  LENTERA BINTANG dua baris dengan brandline Penjaga Gerhana Amber di kiri,
  key art maskot besar di kanan, latar arena hidup terlihat dengan vignette
  dan glow aurora, bukan lagi kartu krem di tengah.
- Menu teks satu kolom (Mulai Bertahan, Karakter & Koleksi, Berkah
  Permanen, Pengaturan, Layar Penuh) dengan penanda belah ketupat dan
  highlight gradien violet-amber saat hover/sentuh/fokus; panah atas/bawah
  keyboard memindah highlight.
- Statistik meta ringkas di kaki layar kiri, chip versi **v4.3** di kanan
  bawah, cache-busting `?v=4.3`. Portrait: logo atas, key art tengah,
  menu bawah, prompt putar HP tetap ada; landscape pendek tetap lega.
- QC `node test/qc-v43.mjs`: 51 tes internal + title/settings/gameplay,
  navigasi keyboard, dan screenshot di 390×844, 844×390, 740×360,
  1280×720, nol overflow/error.
- Catatan ditunda (belum dikerjakan): item/upgrade belum mengubah tampilan
  nyata pemain dan jumlah skill yang bisa didapat masih minim.

## v5 — ply2d, setup karakter, pilih map, landscape-only
- **ply2d v0.1.1 (MIT, Daniel White)** vendored di `vendor/ply2d/` untuk
  preview karakter sprite-stacking 2.5D berputar di setup; warna volume voxel
  mengikuti skin/skill terpilih. Musuh kecil tetap sprite Phaser agar ponsel ringan.
- Visual/UI rombak profesional: popup gelap transparan blur, sudut tegas,
  tipografi serif untuk judul, emoji dikurangi, semua popup punya tombol **×**
  di pojok kanan atas untuk kembali satu tahap tanpa scroll ke bawah.
- **Landscape-only**: portrait menampilkan gerbang "Putar perangkat".
  Sentuhan pertama mengaktifkan layar penuh + landscape (browser melarang
  fullscreen otomatis sebelum interaksi). Pengaturan punya pilihan
  "Layar Penuh + Landscape" dan "Keluar Layar Penuh, Tetap Landscape".
- Main menu bersih: hanya **Mulai** dan **Pengaturan** (+ statistik/versi).
  Alur: Main Menu → **Setup Karakter** (karakter, skill awal, 5 poin atribut
  Vitalitas/Kekuatan/Kelincaahan/Magnetisme, senjata, skin, character sheet,
  berkah) → **Pilih Map** → bertahan.
- Tiga dunia: Padang Gerhana 6:00, Rawa Kabut 7:00, Reruntuhan Lentera 8:00,
  masing-masing modifier, musuh khas, dan boss berbeda (Penjaga Gerhana;
  Ibu Rawa Kabut memanggil anak bayangan; Penguasa Korona berperisai +
  tembakan radial).
- Musuh baru: cultist penembak, leech penyerap permata, warden berarmor,
  summoner pemanggil, spitter zona bahaya. Elite berkala, fase mengikuti durasi.
- Skill bertambah jadi 16 upgrade + 3 skill awal + 2 evolusi baru
  (Mahkota Badai, Jantung Rawa). **Item/skill mengubah tampilan pemain**:
  mahkota sabit, kristal jantung, daun aurora, duri, permata darah, arc
  petir, kristal es, pedang bayangan, tombak, cincin magnet/nova, sepatu
  bercahaya, syal panjang, api lentera, jam pasir, lentera tambahan.
- QC: `node test/qc-v5.mjs` — tes internal, alur menu→setup→map→game,
  tombol X, pengaturan, gerbang portrait, screenshot 844×390/740×360/1280×720.


## v5.2 — aset tidak terpotong, accordion setup, siluet terbaca

- Perbaikan akar crop ply2d: render pada ukuran auto-fit (ruang aman penuh),
  trim ke bounding box alfa + padding, lalu muat utuh ke kotak target.
  Audit `window.__plyAudit`: 24 tekstur, nol terpotong tepi kanvas.
  Volume yang dulu melewati bounds (tanduk musuh, sabit boss/altar/gerbang,
  aksesoris penjaga) diperbesar wadahnya.
- Setup Karakter model accordion/folder: satu kategori terbuka, kepala folder
  menampilkan pilihan terpilih; preview karakter besar dan sticky (tetap
  terlihat saat scroll), character sheet portrait juga sticky.
- Art direction belajar HoloCure (aset orisinal): siluet musuh berbeda jauh
  per peran (hantu satu mata, pelari bersyal, brute kotak, banteng bertanduk,
  slime dua lobus, kultis bertongkat, lintah pengisap, ksatria berperisai,
  pemanggil melayang, katak peludah), warna terang kontras arena gelap,
  mata besar, outline gelap tegas, sprite gameplay diperbesar.
- Permata XP berbentuk berlian klasik berfaset dengan kilau; Altar Kabut
  berbentuk gerbang batu dengan lentera gantung amber, tungku coral
  (kutukan) dan aurora (tenang), panji, dan sabit di puncak.
- QC `node test/qc-v52.mjs`: internal 69/69, accordion+sticky, audit crop
  nol clipped, screenshot menu/setup/sheet/varian/map/gameplay kerumunan
  semua tipe musuh+permata+shrine/boss/settings di 844x390, 740x360,
  1280x720, gerbang portrait.

## v5.1 — equipment awal, ply2d keseluruhan, arena luas, VFX, poster
- Aksesoris hanya dari equipment sebelum bermain (karakter, skill awal,
  atribut, senjata, jubah) dan tercermin di character sheet + tampilan awal.
  Upgrade power saat run tidak ditempel ke karakter; tampil kecil rapi sebagai
  ikon **UPGRADE RUN** di pojok kiri bawah HUD.
- ply2d sprite-stacking 2.5D diterapkan ke keseluruhan game: player, semua
  musuh, boss, landmark reruntuhan, altar, pohon, batu, tiang lentera,
  orbiter, permata, dan hati. Sprite kecil massal memakai hasil render ply2d
  yang di-cache sebagai tekstur Phaser (24 tekstur, render awal ±0,3 detik di
  QC headless), bukan render per frame.
- Arena diperluas 2400×1500 → 3600×2250 (2,25× luas), kamera mengikuti,
  spawn dari luar layar, dekorasi/objek tersebar, cap kerumunan 64 musuh.
- VFX profesional berjenjang: hit/crit slash, dash trail ghost, level up,
  nova, telegraph lane charger/boss, kematian musuh, gem/heart pickup,
  altar/event, boss spawn, atmosfer ember; jumlah partikel menghormati
  setting Kualitas VFX.
- Character sheet varian: 6 karakter, 6 senjata, 7 jubah, galeri varian
  ply2d, pose Berdiri/Berputar/Siaga/Kemenangan. Equipment dipilih satu kali
  di Setup; sheet untuk pratinjau/statistik/build.
- Menu tanpa fungsi dobel: satu jalur kembali lewat tombol ×, fullscreen
  hanya di HUD/pengaturan mode layar, pengaturan dari menu utama/pause.
- Poster key art orisinal terpisah `assets/title-poster.jpg` (bukan gambar
  in-game) sebagai latar title screen; kartu map memakai crop poster yang
  diwarnai per dunia. Satu art direction Gerhana Amber dewasa.
- Label UI menjelaskan fungsi dan akibat pilihan tanpa teks berlebihan.
- QC: `node test/qc-v51.mjs` (tes internal 67 PASS, landscape 844×390 /
  740×360 / 1280×720, sheet varian, kerumunan 50 musuh, build tray, poster,
  portrait gate, nol error).

## v5.3 — petunjuk shrine, kristal pelangi, VFX elemental, kit karakter

- **Petunjuk Altar Kabut:** saat shrine muncul, panah emas di tepi layar
  mengarah ke lokasinya lengkap dengan ikon dan jarak (meter); berkas cahaya
  vertikal + cincin target berdenyut menandai titik shrine dari jauh. Saat
  shrine masuk layar penanda berubah jadi target di atasnya, dan hilang
  setelah shrine digunakan. Objective mengarahkan pemain mengikuti panah.
- **Kristal pelangi:** drop langka dari elite (±32%), misi selesai (±16%),
  event Hujan Permata (±30%), dan menolak Altar Kabut dengan tenang (±35%).
  Saat diambil, semua kristal XP di map tersedot ke pemain lewat jalur
  melengkung dengan trail pelangi; maksimal 90 kristal dianimasikan, sisanya
  digabung visual agar performa kerumunan aman — total XP tetap utuh dan
  level-up ditunda sampai vacuum selesai agar tidak membeku di tengah.
- **VFX elemental custom:** beku (kristal es + cincin cyan), listrik (petir
  berantai bercabang antar target), api (bara + cincin coral + bakar), racun
  (gelembung hijau + DoT menumpuk), bayangan (sabit violet + tanda damage),
  cahaya (cincin emas + sinar), magnet (cincin menyusut ke pusat), nova
  (gelombang cahaya). Status racun/api/beku/tanda benar-benar berjalan.
- **Kit karakter berbeda nyata (6):** Penjaga penembak bintang seimbang
  (volley ke-6 kipas 3 baut, dash cincin cahaya); Tabib peracun rawa
  (spora DoT menumpuk, dash kabut obat menyembuhkan); Pemburu sabit
  bayangan (cepat, menembus, kritikal, dash menebas jalur); Arsitek lentera
  orbit (baut berat, orbit besar/kuat, dash denyut magnet); Penyanyi
  gelombang aurora (tiga arah beku mendorong, refrain berkala, dash
  gelombang suara); Ksatria tebasan api jarak dekat (busur melee membakar,
  zirah+duri, dash perisai api). Cara serang, skill khas, pasif, dash,
  kelebihan, dan kelemahan dijelaskan di Setup Karakter (kartu + preview
  sticky) dan character sheet.
- Chip versi **v5.3**, cache-busting `?v=5.3`; QC `node test/qc-v53.mjs`
  (internal 82 PASS termasuk vacuum 300 kristal XP utuh, screenshot
  setup/sheet/shrine-pointer/vacuum/VFX di 844x390, 740x360, 1280x720,
  gerbang portrait, audit crop nol clipped, nol error).

## v6 — hub mobile, gacha, koleksi, 5+5, Forge, Slot Gerhana, special tiga fase

- Title hub lengkap: **Main · Karakter · Toko · Koleksi · Pengaturan**.
- Toko: **gacha karakter** memakai Bintang Gerhana (1× 10, 10× 90), peluang
  LEGENDARIS 6% / EPIC 24% / LANGKA 70%, pity EPIC+ dalam 10 tarikan,
  duplikat menjadi rank (+3% damage, +8 nyawa per rank). Berkah Permanen
  tetap ada sebagai belanja pasti.
- **Buku Koleksi**: tab Skill Aktif, Pasif, Combine, Karakter; yang belum
  ditemukan tampil sebagai siluet "???".
- Setup ringkas: karakter compact selalu terlihat, penjelasan tepat 3 baris
  (Serangan / Special / Dash), kolom pilihan scroll sendiri.
- Karakter pixel compact bercerita (ply2d): siluet padat, kepala besar,
  senjata/profesi langsung terbaca — tongkat lentera raksasa, ransel botol
  racun + topi daun, sabit bulan, cincin gir + orb, harpa aurora,
  perisai + pedang + mahkota.
- **Special tiga fase** per karakter dengan meter adrenalin (kill/elite/
  kena hit), tombol SPECIAL + label fase + telegraph lingkaran/garis:
  Salvo Lentera (BIDIK→SALVO→RANTAI), Wabah Rawa (TABUR→MELEDAK→MENULAR),
  Sabit Bulan (BIDIK→TEBAS→BAYANGAN), Orbit Korona (KUNCI→ORBIT→NOVA),
  Refrain Aurora (NADA I→II→III), Hantaman Korona (BIDIK→HANTAM→RANTAI).
  Inspirasi mekanik dari referensi Klein; nama dan aset orisinal.
- Ksatria benar-benar melee: tebasan bergantian kiri-kanan, tebasan ke-3
  gelombang api, guard dari mengenai musuh, dash garis api, Arena Korona.
- Build dibatasi **5 skill aktif + 5 pasif** dua baris di HUD (serangan khas
  = 1 slot aktif). Logo skill orisinal SVG heksagon, bukan emoji.
- **Combine Forge**: dua skill aktif level maks ditempa jadi skill baru
  (6 resep), membebaskan satu slot, VFX custom per combine. Forge jatuh
  dari elite/jackpot slot.
- Shrine menjadi **Slot Gerhana 3×3**: 8 garis menang, bintang wild,
  spin pertama gratis lalu 1 bintang run, mode Tenang/Pertaruhkan ×2,
  nudge satu reel, jackpot memberi Forge. Notifikasi/panah shrine hanya
  muncul saat shrine benar-benar ada.
- Misi Bintang permanen dihapus; **Tantangan Senja** senyap, hanya toast
  saat selesai.
- Border tegas 2px, compact khusus ponsel landscape.
- Tes internal **95/95**, QC `node test/qc-v6.mjs` (844×390, 740×360,
  1280×720, portrait gate, screenshot hub/toko/koleksi/setup enam karakter/
  gameplay/forge/slot/special enam karakter) di `test/qc-v6-shots/`.
- Chip versi **v6**, cache-busting `?v=6`.

## v6.1 — perbaikan tombol lanjut Pilih Map

- Bug v6: kartu map terlalu tinggi sehingga tombol mulai terdorong keluar
  layar ponsel landscape dan terpotong.
- Footer Pilih Map kini terkunci selalu terlihat: label map terpilih +
  tombol **MULAI BERTAHAN — [NAMA MAP]**. Klik kartu hanya memilih map;
  tombol footer memulai run.
- Kartu map compact landscape ponsel (grid flex, isi kartu scroll sendiri
  bila perlu, footer tidak pernah terdorong).
- Tes internal **96/96**, QC klik nyata `node test/qc-v61.mjs`
  (setup → Pilih Map → ganti map → tombol mulai → gameplay) di 844×390,
  740×360, 1280×720; screenshot di `test/qc-v61-shots/`, nol error.
- Chip versi **v6.1**, cache-busting `?v=6.1`.

## v6.2 — pemangkasan teks semua layar

- Teks penjelas dihapus dari title hub, setup, Pilih Map, toko/gacha,
  koleksi, character sheet, pengaturan, HUD, banner, toast, level-up,
  Forge, dan Slot Gerhana. Yang tersisa hanya nama, angka penting, ikon,
  dan tombol aksi.
- Detail kit karakter dan efek/resep koleksi hanya muncul saat diketuk.
- Objective tutorial permanen dihilangkan; petunjuk shrine dan boss tetap
  muncul saat relevan. Banner tanpa subjudul, toast nama + angka hadiah.
- Tes internal **97/97**, QC `node test/qc-v62.mjs` memeriksa overflow dan
  klik nyata Main → setup → Pilih Map → ganti map → gameplay, plus
  screenshot semua layar di 844×390 dan 740×360; nol error.
- Chip versi **v6.2**, cache-busting `?v=6.2`.

## v7 — animasi serangan, ultimate, UI, dan Forge lebih sering

- Gameplay loop tidak berubah; fokus art direction dan animasi.
- Proyektil khas per karakter: Penjaga bintang (keenam bintang besar),
  Tabib spora melengkung berdenyut + kolam racun, Pemburu sabit bulan
  berputar + jejak bayangan, Arsitek roda gigi berat + cincin hentak,
  Penyanyi gelombang aurora membesar, Ksatria slash melee dua lapis
  bergantian arah + gelombang api pada serangan ketiga. Pose serangan
  karakter, muzzle FX per karakter, trail proyektil per jenis.
- VFX elemen berbentuk khas (serpih es, gelombang api, spora, sabit,
  roda gigi, bintang), combine dengan burst bentuk + slash, orbiter
  berputar dengan jejak cahaya, aura beku menumbuhkan kristal es.
- Ultimate enam karakter berbeda visual: flash nama + slow-motion,
  telegraph khas, lalu fase serangan khas (lentera jatuh + rantai cahaya,
  spora mekar kelopak + penularan, tebasan layar + bayangan kembali,
  roda gigi mengorbit + nova gigi, gelombang nada + pilar aurora,
  lompat-hantam retakan tanah + rantai gelombang api).
- Animasi UI: popup/menu masuk, kartu level-up/Forge/reward dibagikan
  bergantian, akordeon/detail membuka, pilihan terpilih memantul, tombol
  menyusut saat ditekan, gacha flip dengan glow rarity, slot berputar
  per kolom + menang berdenyut, banner pop, toast meluncur, ikon build
  HUD pop saat berubah, tombol Special siap berdenyut cincin, peti
  reward memantul, key art title melayang. `prefers-reduced-motion`
  dihormati.
- Forge lebih sering tetapi tetap berharga: drop elite 55% (pasti bila
  combine siap), pity combine maksimal 45 detik, tempa terjadwal sekitar
  menit 2 dan 4:30 bila lama tanpa Forge dan build sudah terbentuk,
  maksimal satu Forge belum dibuka, jeda minimal 45 detik, Enchant
  menurun +12% → +8% → +5%.
- Tes internal **105/105**. QC `node test/qc-v7.mjs`: overflow bersih,
  klik nyata Main → setup → Pilih Map → ganti map → gameplay di 844×390
  dan 740×360, strip frame serangan + ultimate enam karakter, screenshot
  UI di `test/qc-v7-shots/`, nol error. Simulasi cadence
  `node test/forge-sim.mjs` 20 run: rata-rata 4,4 Forge/run, tunggu
  combine siap → Forge rata-rata 23,4 detik, terlama sekitar 45 detik.
- Chip versi **v7**, cache-busting `?v=7`.

## v8 — skill per hero + analog kanan twin-stick
- Pool naik level disaring matriks hero: skill proyektil terlarang untuk
  Ksatria Korona, 7 skill eksklusif berlabel KHAS berikon khas hero,
  modifier serangan dasar di-reskin nama+ikon per hero, senjata awal yang
  tidak cocok terkunci, 7 combine eksklusif baru.
- Analog kanan ala HoloCure mengarahkan serangan dasar + modifiernya
  selama ditekan; dilepas kembali auto-aim. Skill otomatis lain tidak
  ikut diarahkan. PC: tahan klik kiri / panah keyboard membidik.
- Tes internal **118/118**, QC `node test/qc-v8.mjs`.

## v8.1 — Analog Serangan ON/OFF
- Pengaturan baru **Analog Serangan ON/OFF** (default ON, tersimpan).
  OFF: analog kanan hilang, serangan dasar auto-aim penuh, bidik mouse
  dan panah keyboard mati, Dash/Special kembali besar di kanan bawah
  dengan bar adrenalin di atasnya. ON: twin-stick v8 seperti semula.
  Mengganti ke OFF di tengah run langsung memutus bidikan aktif.
- Tes internal **120/120**, QC `node test/qc-v81.mjs`: klik nyata
  Pengaturan di 844×390 dan 740×360, OFF bertahan setelah reload,
  sentuh kanan tidak membidik saat OFF dan auto-aim tetap bekerja,
  twin-stick dua analog saat ON, bidik mouse PC kedua mode, performa
  skenario ramai 55 musuh (71 alokasi image, 262 tween), nol error.
- Chip versi **v8.1**, cache-busting `?v=8.1`.

## v9 — integrasi art mini pixel + portrait painterly
- Art baru (ChatGPT/Gemini, diarahkan Arrodes, digenerate Klein) menggantikan
  sprite voxel ply2d: 6 hero mini pixel animasi idle/jalan/serang (flip kiri),
  10 tipe musuh + varian husk animasi 4 frame, 3 boss per map (Eclipse
  Colossus, Swamp Mother, Lantern Tyrant), portrait painterly grim 6 hero di
  setup/character sheet/gacha/koleksi, key art style-lock jadi poster title.
- Tekstur lantai 3 map (tiling, digelapkan agar musuh terbaca), props arena
  (tiang lentera, gerbang, pilar, pohon mati, shrine Slot Gerhana, peti
  Forge, batu bintang, tulang, kristal XP/pelangi, hati, koin bintang),
  49 ikon asli (13 aktif, 11 pasif, 13 combine, 6 senjata, 6 ultimate) di
  HUD tray, kartu level-up, Forge, koleksi, toko, dan setup.
- Aset di `assets/*.webp` total ±2,3 MB; sheet sumber dipotong/dirapikan
  baseline-nya oleh `test/make-assets.py`. Gameplay v8.1 utuh (analog
  ON/OFF, pool skill per hero, Forge, Slot Gerhana).
- Tes internal **121/121** (termasuk aset termuat, animasi, 49 ikon
  terpetakan), QC `node test/qc-v9.mjs`: klik nyata Main → setup → map →
  gameplay + level-up di 844×390 dan 740×360, screenshot di
  `test/qc-v9-shots/`, performa ramai 55 musuh (71 alokasi image, 265
  tween), nol console error.
- Chip versi **v9**, cache-busting `?v=9`.

## v10 — visualisasi lanjutan (lantai menyatu, jubah nyata, UI satu bahasa)
- Feedback Klein atas v9: lantai terang tidak menyatu dengan karakter,
  kustomisasi warna tidak berguna, banyak gambar/UI belum ilustrasi.
- Lantai 3 map di-grade ulang ke palet charcoal-indigo karakter (Padang
  paling kuat digelapkan + desaturasi + tint indigo di `test/make-assets.py`),
  bayangan kontak di kaki hero/musuh/boss/props, cahaya lentera hero
  mewarnai lantai sekitar, vignette + kabut indigo menyatukan adegan.
- Jubah nyata: sprite hero varian per jubah (hue-shift aksen jenuh, kulit
  dan outline dipertahankan, di-cache), aura/cincin/cahaya lantai/jejak
  dash/proyektil dasar mengikuti warna jubah, bingkai portrait + preview
  setup berubah seketika, swatch jubah berwarna di setup/koleksi.
- Ilustrasi sisa dari aset yang ada: proyektil per hero + gelombang api
  Ksatria + orbiter + peluru musuh memakai ikon art, simbol Slot Gerhana
  memakai ikon ilustrasi, ikon menu/HUD (hati, koin, nova), key art poster
  asli menggantikan maskot SVG title, emoji banner diganti motif bintang.
  Sisa yang butuh gambar baru (UI kit bingkai, proyektil/VFX khusus, ikon
  slot khusus) disiapkan sebagai paket prompt Gemini 3 gambar.
- UI satu bahasa lentera-bulan-bintang: panel/kartu/tombol sudut terpancung
  heksagon, kulit tekstur reruntuhan gelap, garis emas-coral, bar
  bersegmen berbingkai, analog bercakram ikon ilustrasi. Teks tetap ringkas.
- Tes internal **125/125**, QC `node test/qc-v10.mjs` PASS (klik nyata
  844×390 + 740×360, slot, jubah nebula, performa ramai 55 musuh 74 alokasi
  image / 273 tween, nol console error), chip **v10**.

## v10.1 — UI kit, proyektil/VFX, ikon slot khusus (art Gemini Klein)
- Tiga sheet baru dari Klein dipotong di `test/make-assets.py` (UI kit
  diekstrak per komponen terhubung karena grid tidak rata; fringe magenta
  dibersihkan): panel, kartu portrait berlentera, tombol batu, tombol emas
  berlentera, frame bar HP/XP, cakram + kenop analog, banner pita
  berlentera, 12 sprite proyektil/VFX, 7 ikon Slot Gerhana.
- UI kit menggantikan bingkai CSS: panel popup + kartu (border-image
  nine-slice), tombol utama emas + tombol biasa batu, bar
  HP/XP/adrenalin/boss berframe art dengan isi bersegmen dinamis, analog
  cakram batu + kenop lentera heksagon (kanan di-hue-rotate pembeda),
  banner event/ultimate pita indigo berlentera, toast/objective tombol batu.
- Proyektil asli per hero (bintang/spora/sabit/gear/gelombang/tebasan api),
  panah bintang untuk build pierce (sabit Pemburu tetap identitasnya),
  petir/cincin korona/mahkota es/ledakan rawa/api untuk skill, combine,
  special, ultimate, orbiter, homing, dan peluru musuh; rotasi mengikuti
  arah, tint jubah tetap bekerja, semua lewat pool VFX lama.
- Ikon Slot Gerhana khusus: Api, Beku, Petir, Racun, Lentera, Mata Bulan,
  Bintang (wild).
- Total aset ±2,6 MB WebP. Tes internal **125/125**, QC
  `node test/qc-v101.mjs` PASS (klik nyata 844×390 + 740×360, slot,
  banner, performa ramai 55 musuh 71 alokasi image / ±265 tween, nol
  console error), chip **v10.1**, cache-busting `?v=10.1`.

## v11 — UI seamless, aset sendiri, kendali RNG, timeline terbaca
- **UI seamless**: border-image UI kit v10.1 dilepas total (blok CSS-nya
  dihapus). Panel/kartu/tombol/bar/analog/banner menyatu gradasi indigo;
  status dari glow, skala, dan terang; border hanya untuk fokus keyboard
  dan elemen terpilih. Ikon level-up diperbesar, teks tetap ringkas.
  Konsisten di title/setup/map/shop/koleksi/HUD/level-up/slot/results.
- **Aset sendiri prosedural**: `test/make-own-assets.py` menggambar semua
  visual utama dari primitif pixel-art orisinal Gerhana Amber ke
  `assets-own/` (±432 KB): 6 hero 4×3 (idle/walk/attack, senjata khas),
  11 musuh + 3 boss, ikon aktif/pasif/combine/senjata-ultimate/slot,
  props, proyektil/VFX 12 frame, 3 lantai seamless, latar portrait,
  poster title. Aset Gemini di `assets/` tidak dihapus, hanya tidak lagi
  jadi ketergantungan visual utama. Regenerasi: `python3 test/make-own-assets.py`.
- **Level-up kendali RNG**: Reroll 2×/run, Eliminate 2×/run (1 per layar,
  permanen run, kartu pengganti langsung muncul), Hold 1 kartu (kembali
  di level berikutnya bertanda ⚓ HOLD). Tiga kartu beda kategori sebisa
  mungkin (aktif/pasif); pool habis → fallback heal/stat/koin, tidak
  pernah kosong. Tombol ikon + sisa pemakaian di bawah kartu.
- **Timeline terbaca**: elite terjadwal di 18/38/68/85% durasi map,
  mini-boss di tengah run (drop magnet + heal + ★3), magnet terjadwal
  25 dtk setelah mini-boss muncul bila belum diambil, heal terjamin
  45 dtk sebelum boss final. Penanda arah tepi layar + jarak untuk
  elite/mini-boss/boss/forge/shrine, hanya saat targetnya ada.
- **Results kaya**: waktu, kill, level, bintang didapat, ikon build akhir
  + levelnya, lencana REKOR BARU untuk rekor waktu/kill, tombol
  Main Lagi/Menu/Karakter.
- Floor v10.1 dijaga: loop, analog serangan ON/OFF, pool skill per hero,
  Forge, Slot, jubah, lantai menyatu, save lama aman (tidak ada skema baru).
- Tes internal **129/129**, QC `node test/qc-v11.mjs` PASS (klik nyata
  844×390 + 740×360 title/shop/koleksi/setup/map/gameplay/level-up
  reroll-eliminate-hold/mini-boss/results/slot, analog OFF/ON, performa
  ramai 55 musuh 61 alokasi image / ±227 tween, nol console error),
  screenshot `test/qc-v11-shots/`, chip **v11**, cache-busting `?v=11`.
  Batas jujur: sprite prosedural lebih sederhana dari sheet Gemini
  (siluet terbaca, detail wajah/mini-pixel lebih kasar); frame time
  headless SwiftShader bukan patokan HP asli.

## v12 — build depth: Segel, Terbangun, Bentuk Gerhana, Bengkel
- **Segel Lentera** (8 segel orisinal, ikon SVG heksagon prosedural sendiri):
  drop **terjamin dari elite + mini-boss**, maks **3 terpasang** di serangan
  dasar. Efek beda nyata: Bara +18% damage, Cakrawala +25% area, Mata
  Gerhana +10% kritikal, Tempo 15% lebih cepat, Embun Darah lifesteal
  0,3/kena, Hentak knockback +140%, Kembar +1 proyektil/tebasan cermin,
  Ledak splash 35%. Pickup membuka UI **pasang/ganti slot/jual ★+2/
  tinggalkan** (ditinggal tetap di tanah, panah penanda SEGEL). Tampil di
  baris ketiga tray HUD, pause, dan results.
- **Terbangun**: serangan dasar naik tingkat saat **Lv7 + skill khas hero
  maks**; progres selalu terbaca di chip HUD ("Terbangun Lv x/7 · skill
  y/3") dan pause. Banner + suara + ring saat tercapai, pola berubah nyata
  per hero: Penjaga volley ke-3 homing + keenam kipas 5, Tabib spora pecah
  kolam racun menular, Pemburu sabit berbalik (boomerang), Arsitek baut
  meledak area, Penyanyi gelombang 5 arah dorongan kuat, Ksatria tebasan
  lebih lebar + gelombang api ke-3 lima arah. +10% damage dasar.
- **Bentuk Gerhana** (super combine orisinal, **1×/run**): tiap combine +
  pasif terkait maks (13 bentuk, mis. Cincin Gerhana + Jantung Bintang maks
  → Cincin Matahari Padam) ditempa di Forge; pasif terpakai (efeknya
  dilepas, slot bebas), aura berkala 4 detik melukai sekitar + bonus khas
  bentuk. Syarat + progres terbaca di kartu Forge, kartu level-up pasif
  (tag ☾), dan koleksi resep.
- **Bengkel Bintang terjadwal 2×/run** (30% & 62% durasi, panah penanda
  BENGKEL + berkas cahaya): **upgrade terarah gratis** (pilih skill mana
  naik level), **enchant acak terlabel ★2** (Damage/Area/Haste/Kritikal/
  Magnet/Nyawa, hasil terlabel di toast + pause), **enhance +8%** berbayar
  bintang run (★3, naik +2/rank). Satu aksi per kunjungan; boleh
  ditinggalkan dan kembali. **Enchant terbawa saat Forge** combine
  (kedua bahan ber-enchant → hasil mewarisi dua-duanya, ditandai di kartu
  Forge + toast).
- **Forge terbaca**: kartu level-up aktif menandai bahan resep (tag rantai
  ⛓ pasangan + levelnya → nama combine, "SIAP FORGE" menyala, +N resep
  lain); kartu pasif menandai jalur Bentuk Gerhana. Koleksi tab Combine
  selalu menampilkan resep + progres bahan run terakhir/saat ini + syarat
  Bentuk Gerhana. Koleksi karakter menampilkan syarat + pola Terbangun.
- Floor v11 dijaga: UI seamless, aset sendiri, reroll/eliminate/hold,
  timeline elite/mini-boss/magnet/heal, results, analog ON/OFF, pool hero,
  Forge, Slot, jubah, save lama aman (skema hanya bertambah:
  `seenEclipse`, `lastRunLevels`).
- Tes internal **136/136**, QC `node test/qc-v12.mjs` PASS (klik nyata
  844×390 + 740×360 title/koleksi-resep/setup/map/gameplay/level-up
  rantai-forge/segel pasang/bengkel enchant+upgrade/forge bentuk
  gerhana/terbangun/pause/results, analog OFF/ON, performa ramai 55 musuh
  + segel ledak + aura gerhana 88 alokasi image / ±220 tween, nol console
  error), screenshot `test/qc-v12-shots/`, chip **v12**, cache-busting
  `?v=12`. Batas jujur: frame time headless SwiftShader bukan patokan HP
  asli; keseimbangan segel/terbangun/gerhana perlu playtest Klein di HP.

## v13 — meta & mode: Pencapaian, Ikatan Hero, 3 mode, Toko Peningkatan
- **Pencapaian** (20, orisinal): progres nyata dari Meta (kill, menang,
  elite, forge, segel, bengkel, permata, koleksi, mode) terbaca di tab
  **Koleksi › Pencapaian** dan **Toko › Pencapaian** dengan bar progres.
  Reward bintang langsung + toast saat tercapai; beberapa membuka item
  (500 kill → Tombak Gerhana, menang pertama → Jubah Perak Bulan, 8 menang
  → Pedang Bintang, Gerhana Pekat → Jubah Api Senja). Progres save lama
  dihargai retroaktif saat pertama membuka v13. Target terberat 1.500 kill /
  8 menang — bukan grind ratusan jam.
- **Ikatan Hero**: XP per hero dari lama run + kill + clear (+40 menang),
  Lv1–10. Tiap tingkat +1,5% damage, +4 nyawa, +0,4% gerak; Lv3 +1 Reroll,
  Lv6 +1 Eliminate, Lv8 +1 Hold. Tampil di setup (chip stat final), sheet
  (bar + bonus sekarang→berikutnya), pause, dan results (+XP, naik tingkat).
- **Mode** di Pilih Map (pilihan terakhir diingat): **Normal** seperti v12;
  **Gerhana Pekat** (hard — musuh khas sejak awal dan lebih rapat, elite
  6× terjadwal, mini-boss & boss berpendamping elite, musuh +15% HP/+8%
  cepat, hadiah bintang ×1,5 dan XP +15%); **Tanpa Akhir** (boss final
  tumbang = menang tercatat, lalu bertahan tanpa henti: HP musuh naik
  kuadratik lunak tiap menit, elite 50 dtk, heal 100 dtk, bengkel 150 dtk,
  skor = detik + kill×10, tanpa peti tetapi bintang pengganti +8 dan
  +2/30 detik).
- **Toko › Peningkatan** diperdalam: 10 peningkatan permanen — stat
  (nyawa/damage/magnet/gerak/kritikal/regen) + sistem (Reroll, Eliminate,
  slot Segel ke-4, kunjungan Bengkel ke-3/4). Harga awal murah (★2–3)
  supaya run pertama terasa, tiap kartu menampilkan angka sebelum→sesudah,
  dan **Reset Peningkatan** mengembalikan semua bintang (dua ketuk konfirmasi).
- **Character select seamless**: grid hero besar, terkunci tampil siluet +
  syarat ("Gacha ★10 / Peti Gerhana"), panel preview menampilkan stat final
  jujur (nyawa/damage/gerak/kritikal/magnet termasuk rank, ikatan,
  equipment) dan kit ringkas saat diketuk.
- Floor v12 dijaga: segel/terbangun/bentuk gerhana/bengkel, UI seamless,
  aset sendiri, reroll/eliminate/hold, timeline, results, analog ON/OFF;
  save lama aman (skema hanya bertambah: `achievements`, `bond`,
  `counters`, `setup.mode`, perk baru).
- Tes internal **143/143**, QC `node test/qc-v13.mjs` PASS (migrasi save
  v12 + retroaktif, klik nyata 844×390 + 740×360 title/koleksi-pencapaian/
  toko-peningkatan beli/toko-pencapaian/setup siluet/map mode pekat/
  gameplay/toast pencapaian/tanpa akhir/results/sheet ikatan, analog
  OFF/ON, performa ramai 55 musuh mode pekat 84 alokasi image / ±210
  tween, nol console error), screenshot `test/qc-v13-shots/`, chip **v13**,
  cache-busting `?v=13`. Batas jujur: frame time headless SwiftShader bukan
  patokan HP asli; keseimbangan Pekat/Tanpa Akhir dan laju Ikatan perlu
  playtest Klein di HP.

## v14 — cocokkan ulang, polish readability, balance pacing
- **Playtest simulasi core loop** (fresh save + save lama v13, 844×390 &
  740×360): title → setup → map → gameplay → level-up → segel → bengkel →
  forge → slot → boss → peti → results → Main Lagi, klik nyata tiap modal,
  nol overflow/error. Bug ditemukan & diperbaiki akarnya: tutorial tidak
  tampil di awal run (mode belum `playing` saat reset), cooldown ultimate
  bocor antar-run, tint elite/telegraph hilang setelah hit-flash, tombol
  pause terdorong di bawah lipatan (build kini scroll sendiri, tombol tetap
  terlihat), komentar di tengah ekspresi memakan skala HP elite/mode.
- **Balance** (`node test/balance-sim.mjs`, 6 hero × 3 map × Normal/Pekat,
  model detik-per-detik dari konstanta nyata): sebelum tuning boss TTK
  Penyanyi 20–39 dtk vs Ksatria 1–7 dtk, elite akhir 19–40 dtk untuk hero
  tengah, skala HP absolut menghukum map 8 menit. Sesudah: level saat boss
  17–38, boss TTK 1,1–19,7 dtk, elite akhir 2,1–27,4 dtk, ultimate 12–42×/run,
  level pertama 2–5 dtk. Angka diubah: Penyanyi mul 0,62→0,78 + refrain
  0,7→0,9; Ksatria mul 1,55→1,35; elite HP ×7→×6; boss 3400→3100, perisai
  Reruntuhan 0,65→0,75; skala HP musuh 1+t/55→1+t/68; batch spawn /55→/70;
  jadwal Forge ikut durasi map (33%/68%); ultimate cooldown — adrenalin
  mengisi 55% lebih lambat selama 14 dtk setelah ultimate. Kurva XP,
  timing elite/segel/bengkel/slot dipertahankan (sudah pas di sim).
- **Readability/feedback**: angka damage bisa dimatikan di Pengaturan
  (heal tetap tampil), kritikal membesar emas "123!" satu angka (bukan dua
  teks), DoT kecil tidak spam, teks damage di-pool; hit-flash putih pulih
  ke tint elite/telegraph/racun yang benar; telegraph charger/boss di atas
  efek (depth 58, garis emas + sumbu merah); cincin tanah emas elite /
  merah boss; HP <35% vignette merah, <25% berdenyut + detak jantung;
  cue audio unik ultimate-ready / forge / boss-warning / HP kritis; musik
  intensitas naik (tempo + harmoni) saat swarm ramai/boss; shake hemat
  (jeda 190 ms, cap amplitudo).
- **Pause = build view lengkap** seamless: Aktif/Pasif/Segel/Enchant dengan
  ikon+nama+level, stat (nyawa/damage/gerak/kritikal/magnet/rate/dash/★),
  Terbangun/Bentuk Gerhana/enhance/mode/ikatan/reroll/eliminate/hold.
- **Tutorial run pertama** 4 langkah ikon (gerak → kristal → pilih kartu →
  dash, titik progres, tombol ✕ lewati); save lama (run >1) tidak diganggu.
  Pengaturan: Angka Damage NYALA/MATI + label Efek (VFX).
- Floor v13 dijaga (pencapaian/ikatan/mode/toko/segel/terbangun/bengkel/
  analog ON-OFF; save hanya bertambah `tutorialDone` + setting
  `dmgNumbers`). Tes internal **150/150**, QC `node test/qc-v14.mjs` PASS
  (fresh+save lama, tutorial 4 langkah, pause/settings/segel/bengkel/forge/
  slot/boss/results klik nyata 844×390 + 740×360, analog OFF/ON, performa
  ramai 55 musuh 84 alokasi image / 426 tween, nol console error),
  screenshot `test/qc-v14-shots/`, chip **v14**, cache-busting `?v=14`.
  Batas jujur: sim balance analitik dengan asumsi pemain rata-rata baik —
  bukan pengganti playtest HP Klein; frame time headless SwiftShader bukan
  patokan HP asli; Ksatria di Rawa Pekat masih snowball terkuat di sim.

## v15 — fragmen, modifier risiko, pendamping lentera
- **Fragmen Lentera** (koleksi endgame ringan, 12 fragmen = 4 per map):
  fragmen pertama tiap map **terjamin** dari mini-boss (pickup di tanah)
  atau boss final (langsung terkumpul); berikutnya peluang 45% dari
  mini-boss/boss dan 15% dari elite. Duplikat setelah set lengkap menjadi
  ★+2. Tab **Koleksi › Fragmen** menampilkan siluet "???", sumber, progres
  per map, dan bonus set. Bonus permanen sangat kecil per set lengkap:
  Padang +2% damage, Rawa +10 magnet, Reruntuhan +6 nyawa maks.
- **Modifier risiko sukarela** di Pilih Map (3 toggle, bisa dikombinasi,
  pilihan tersimpan): **Ombak Rapat** spawn lebih rapat, bintang akhir
  +25%; **Langkah Bayangan** musuh +12% cepat, XP +20%; **Saku Sempit**
  slot pasif −1 (tray/pause/pool level-up ikut cap 4), ★+4 akhir run.
  Risiko aktif terbaca di footer map, pause, dan results.
- **Pendamping Lentera**: pilih 1 dari 3 di Setup › Pendamping (atau
  Tanpa) — **Kunang Penyembuh** +6 nyawa/14 dtk (menang 1× atau ★12),
  **Cincin Magnet** denyut magnet/16 dtk (300 permata total atau ★18),
  **Penembak Bintang** baut bintang lambat/2,6 dtk (500 kill total atau
  ★25). Sprite prosedural sendiri mengikuti hero dengan bob + glow;
  tampil di setup, pause, dan results.
- **Polish seamless** dari screenshot v14: ikon menu sejajar, stat preview
  setup rapi dan tidak terpotong di 740×360, tray build tanpa blok gelap
  berat, toast tidak menabrak banner, footer Pilih Map tidak terdorong
  label risiko, results muat di layar pendek, accordion terbuka scroll ke
  tampilan, fokus keyboard terlihat. Tanpa border berat baru.
- Floor v14 dijaga; save lama aman (skema hanya bertambah: `fragments`,
  `companions`, `setup.risks`, `setup.companion`). Tes internal
  **156/156**, QC `node test/qc-v15.mjs` PASS (migrasi save v14, klik
  nyata 844×390 + 740×360 title/koleksi-fragmen/setup-pendamping/map
  3 risiko/gameplay mini-boss→fragmen/pause/results, performa kerumunan
  55 musuh + pendamping 69–95 alokasi image / ±390–425 tween, nol console
  error), screenshot `test/qc-v15-shots/`, chip **v15**, cache-busting
  `?v=15`. Batas jujur: frame time headless SwiftShader (rata-rata
  ±43–48 ms di skenario ekstrem) bukan patokan HP asli; laju fragmen
  peluang dan keseimbangan modifier/pendamping perlu playtest Klein.

## v16 — save aman, UI terbaca, audio cue, results rinci, Super Pasif
- **sanitizeMeta()**: semua angka save divalidasi + di-clamp (string angka
  sah dipertahankan), attrs total maks 5 & non-negatif, equipped harus
  per-kind + dimiliki (senjata terlarang hero diganti), setup map/skill/
  mode/companion whitelist, `lastBuild` dijaga `Array.isArray`, perk
  di-clamp ke cap toko, id koleksi/fragmen/pencapaian/ikatan di-whitelist,
  `saveVersion: 16`. Save korup (JSON rusak / nilai invalid) di-backup ke
  `lentera-bintang-meta-backup` (settings: `-settings-backup`) sebelum
  ditimpa; toast bila `setItem` gagal (maks 1×/30 dtk); settings
  divalidasi dan **muted tersimpan**. Save lama sehat tidak kehilangan
  progres (field hilang = default, bukan korup; pencapaian lama tetap
  dihargai bintang saat load seperti v13).
- **UI fix**: chip boss kartu map tidak terpotong di 740×360 (modifier
  dipendekkan, judul map 1 baris), preview stats setup tanpa ellipsis
  (chip senjata/jubah redundan dibuang), banner menampilkan sub dan
  tidak menabrak toast, pause ada tombol **▶ Lanjut** primer, label X
  level-up `× Lewati · ♥+15` & reward `× Lewati · ★+6`, lantai font teks
  informasi 11.5px di layar kecil, safe-area HUD/tray/tombol, fade
  petunjuk scroll accordion setup (hilang saat di dasar).
- **Audio**: bunyi pilih kartu level-up (beda bila melengkapi pasangan
  combine), klik/back UI hub, pencapaian, cue ultimate sendiri (bukan
  boss), elite mati & kritikal beda pitch, bunyi ditolak untuk terkunci/
  ultimate belum siap, kompresor/limiter sederhana, ducking musik saat
  pause, `visibilitychange` suspend/resume.
- **Results/meta**: breakdown bintang (run + menang/bertahan + pekat +
  risiko = total persis), tombol **▶ Ulang Setup Sama** 1 ketuk + tombol
  Toko (kembali ke results), near-miss rekor waktu/kill, bar ikatan,
  stat permata/elite/forge/segel run ini, pencapaian belum selesai &
  terdekat di atas, tujuan berikutnya (🎯) di title, baris bonus
  fragmen di preview stats. Tombol results sticky terlihat di layar
  pendek; rincian panjang scroll di belakangnya.
- **Mekanik riset baru** (orisinal Gerhana Amber): kritikal di atas 100%
  berlebih jadi +damage (0,5% per 1% kelebihan; crit 120% = selalu
  kritikal +10% damage, terbaca di pause), tombol **🎲 Hero Acak** di
  setup (dari hero terbuka), Peti Boss peluang 18% meng-upgrade pasif
  maks yang dimiliki jadi **♛ Super** (+50% efek = setengah level pasif
  lagi, mahkota di kartu/tray/pause/results) bila ada kandidat.
- Floor v15 dijaga; save aditif; aset Gemini tidak dihapus. Tes internal
  **163/163**, QC `node test/qc-v16.mjs` PASS (save korup 2 varian +
  save sehat, klik nyata 844×390 + 740×360 title/setup hero-acak/map
  chip-boss/gameplay/banner/level-up skip/pause Lanjut/peti Super/
  results breakdown/toko/ulang/pencapaian, performa kerumunan 55 musuh
  + pendamping 15–16 alokasi image / ±236–256 tween, nol console
  error), screenshot `test/qc-v16-shots/`, chip **v16**, cache-busting
  `?v=16`. Batas jujur: frame time headless SwiftShader skenario ekstrem
  (±101 ms rata-rata di mesin QC ini) bukan patokan HP asli — alokasi
  image/tween tetap jauh di bawah ambang; peluang Super 18%, crit
  overflow, dan bunyi cue baru perlu playtest Klein di HP.

## v17 — balance terukur, customize pool, feel mobile, rim-light
- **Balance (sim `node test/balance-sim.mjs`, sebelum → sesudah)** —
  bossTTK semua hero/map/mode **1,1–19,7 dtk → 4,5–12,5 dtk** (target
  4–14 tercapai di semua 36 kombinasi). Per hero: Ksatria 1,1–6,3 →
  **4,5–8,8**; Pemburu 2,1–7,7 → **5,9–9,1**; Penyanyi 7,0–19,7 →
  **8,0–12,5**; Tabib 5,9–16,5 → **7,7–10,9**; Penjaga 4,7–14,2 →
  **7,9–12,0**; Arsitek 4,3–13,1 → **7,7–12,1**. Reruntuhan tetap paling
  keras (normal 8,8–12,5). Level@boss 17–38 → 17–39, ult/run 12–42 →
  12–43, eliteTTK akhir 2,1–27,4 → 4,2–18,9.
- **Mekanik balance**: Penyanyi **Resonansi** — refrain (×2,4 ke
  elite/boss) & echo (×1,6) menumpuk stack +6% damage/lapis (maks 5,
  luruh 6 dtk); Tabib racun menumpuk **5 lapis + dps ×1,3** ke
  elite/boss (DoT menembus soft-cap); rem snowball — crit overflow
  **diminishing + cap +30%** (150%=+15%, 200%=+22,5%), tebasan melee
  Ksatria ke elite/boss ×0,88 (kerumunan tetap penuh), **Perisai
  Gerhana soft-cap DPS boss** (cap=maxHp/9 per dtk, kelebihan ×0,15;
  elite cap=max(650,maxHp/5)) agar build snowball tidak menumbangkan
  boss 1–2 dtk; perisai boss Reruntuhan 0,75 → **0,85**. Sim diperbarui
  jujur mengikuti konstanta ini (bossMul per hero, soft-cap, shield,
  magnet).
- **Customize pool orisinal**: di **Koleksi** (tab Aktif/Pasif, tombol di
  kartu + penghitung 0/4) dan **Setup › Pool Level-Up** (chip semua
  skill) pemain menonaktifkan **maks 4** skill aktif/pasif dari pool
  level-up, tersimpan (`Meta.poolBan`, sanitize whitelist+cap).
  Skill khas hero yang sedang dipakai tidak bisa dinonaktifkan (satu-
  satunya jalur Terbangun); ganti hero otomatis mengaktifkannya lagi.
  Skill nonaktif tampil redup berlabel NONAKTIF; pool level-up &
  Bengkel menyaringnya; pause menampilkan daftar nonaktif.
- **Feel mobile**: kartu level-up **input delay 250ms** setelah tampil
  (anti salah sentuh, kartu redup saat arming; reroll/eliminate/hold/
  skip ikut), magnet dasar **185 → 213 (+15%)**, angka damage
  **ditumpuk per musuh** (hit beruntun 0,35 dtk menjumlah ke satu angka
  membesar), **haptic ringan** `navigator.vibrate` pada hit besar/
  ultimate/level-up/kena hit besar dengan setting **Getar (Haptic)**
  on/off (throttle 90ms, diam sebelum tap pertama), target sentuh
  tombol kecil **minimal 44px** (tab, pose, reroll, mode, risiko,
  toggle, atribut ±, tutup tutorial, kepala accordion).
- **Aset prosedural ditingkatkan** (`test/make-own-assets.py --sprites`,
  regenerasi 20 sheet hero/musuh/boss): **rim-light** tepi atas/kiri
  (warna glow hero / lilac musuh / inti boss) + **outline kontras**
  gelap tepi bawah/kanan agar siluet mini-pixel terbaca di lantai
  gelap. Animasi **squash-stretch jalan** pemain & musuh per tipe
  (sprinter lentur, charger memanjang saat menerjang, boss berat) +
  **bayangan dinamis** melebar/memudar mengikuti squash. **Telegraph
  bentuk per tipe**: charger = garis jalur + chevron arah, spitter =
  lingkaran + silang menyusut 0,55 dtk sebelum zona aktif, boss =
  cincin ganda + takik radial + segitiga arah — terbaca tanpa warna
  saja. Aset Gemini di `assets/` tidak dihapus.
- Floor v16 dijaga; save aditif (`poolBan`, `settings.haptic`,
  `saveVersion: 17`; save v16 sehat termigrasi tanpa kehilangan
  progres). Tes internal **167/167**, QC `node test/qc-v17.mjs` PASS
  (klik nyata 844×390 + 740×360 migrasi save/koleksi pool ban 4 +
  tolak ke-5/setup pool unban/atribut 44px/haptic toggle/gameplay
  pool saring/delay kartu/ telegraph/soft-cap/pause, performa
  kerumunan 55 musuh + pendamping 18 alokasi image / ±796 tween, nol
  console error, nol overflow), screenshot `test/qc-v17-shots/`, chip
  **v17**, cache-busting `?v=17`. Batas jujur: angka sim analitik
  (asumsi +9% DPS/level, bossMul turunan mekanik) bukan pengganti
  playtest HP Klein — rasa soft-cap boss, kekuatan Resonansi/racun,
  dan haptic perlu verdict-nya; frame time headless SwiftShader
  (±100 ms skenario ekstrem) bukan patokan HP asli, alokasi
  image/tween jauh di bawah ambang.

## v18 — Lomba Fajar, Nyawa Satu, dinding Tanpa Akhir, pool pencapaian
- **Lomba Fajar** (mode waktu orisinal, terbuka setelah menang 1×; save lama
  yang sudah menang langsung terbuka): kalahkan **1.000 musuh secepat
  mungkin**, hasil = waktu (persepuluh detik) + **rekor per map**. Spawn
  rapat **terstandardisasi** — jadwal, batch, komposisi, dan skala HP sama
  di semua map; tanpa boss/mini-boss/shrine/event acak/misi, elite tiap
  75 dtk dan Bengkel 90/210 dtk tetap terjadwal, **Forge boleh**. Meta stat
  dinetralkan sebagian: **rank, ikatan, perk** (plus bonus fragmen dan
  modifier map) tidak berlaku; **equipment** (hero/senjata/jubah/skill
  awal/atribut) **+ pendamping berlaku**. Risiko pengubah spawn/slot
  nonaktif di mode ini; Nyawa Satu tetap bisa digabung. Bintang tetap
  didapat seperti run biasa (tanpa peti boss).
- **Nyawa Satu** (modifier risiko ke-4, bisa digabung): **HP dikunci 1**
  (maks pun 1, upgrade nyawa jadi ★+2), **bintang akhir ×1,5** dan skor
  Tanpa Akhir ×1,5, **semua heal berubah jadi bintang kecil** — tiap 15
  poin heal = ★+1 run (hati, regen, lifesteal, pendamping Kunang, skip
  level-up, slot, bengkel, forge). Jelas di **footer Pilih Map** (nama
  disebut, bukan cuma hitungan), banner mulai, **pause**, dan **results**
  (breakdown bintang tetap jumlahnya persis).
- **Tanpa Akhir diperdalam**: dinding lunak **Penjaga Gerhana** — setelah
  **+3 menit**, gerombolan elite violet (2→6 ekor, HP ×1,3, lebih cepat)
  datang dengan jeda menyusut 60→35 dtk. **Skor breakdown** di results:
  waktu + kill×10 + Penjaga Gerhana×50 (×1,5 bila Nyawa Satu). **Rekor per
  map+mode** (Normal/Pekat ◷+✦, Tanpa Akhir ∞+skor, Lomba Fajar ◷)
  ditampilkan di kartu Pilih Map, modeDesc, footer, dan results; rekor
  lama global (`bestTime`/`bestKills`/`endlessBest`) tidak dihapus dan
  ditampilkan sebagai "rekor lama" selama rekor per-map belum ada.
- **6 pencapaian baru** (total 26): Fajar Terkejar (menang Lomba Fajar),
  Penjaga Gerhana (Tanpa Akhir +3 mnt), Gerhana Kilat (boss <10 dtk),
  Dua Tempaan (2 Forge 1 run), Bintang Puncak (Level 30), Satu Nyawa
  (menang Nyawa Satu). Dua membuka **skill pool orisinal** berikon SVG
  prosedural sendiri: aktif **Sabit Fajar** (tebasan sabit cahaya berkala
  sekeliling, maks 3) dari Penjaga Gerhana dan pasif **Langkah Fajar**
  (+5% kritikal, dash 10% lebih sering, maks 4; ikut Super Pasif) dari
  Bintang Puncak. Keduanya masuk Koleksi (terkunci tampil syaratnya) dan
  customize pool; pemain lama yang sudah memenuhi syarat (endlessBest /
  bestLevel tercatat sejak v13) **retroaktif** langsung terbuka + bintang
  pencapaian saat pertama membuka v18.
- Floor v17 dijaga; save aditif + sanitize (`records`, counter baru,
  `setup.risks.nyawa`, mode `fajar` terkunci di sanitize bila belum
  menang, `saveVersion: 18`; save v17 sehat termigrasi tanpa kehilangan
  progres). Tes internal **172/172**, QC `node test/qc-v18.mjs` PASS
  (klik nyata 844×390 + 740×360 migrasi save/pool retroaktif/koleksi
  skill baru/pencapaian 26/map fajar+nyawa/gameplay HP1/hati jadi
  bintang/pause/results rekor/endless dinding/results skor/fajar
  terkunci, performa kerumunan 55 musuh + pendamping 17 alokasi image / 782 tween, nol console error,
  nol overflow), screenshot `test/qc-v18-shots/`, chip **v18**,
  cache-busting `?v=18`. Batas jujur: laju spawn Lomba Fajar (target
  1.000 kill), kerasnya Nyawa Satu, dan tebal dinding Penjaga Gerhana
  perlu playtest Klein di HP; frame time headless SwiftShader bukan
  patokan HP asli.

## v19 — persiapan bekal/alat bantu, upgrade pendamping, Kebun Lentera, sink perk
- **Persiapan ringkas di Pilih Map** (panel kecil di atas footer, bukan modal
  bertumpuk): pilih **1 Bekal** buff 1 run — **Sup Bintang** XP +15%,
  **Roti Fajar** nyawa maks +20 (Nyawa Satu: jadi ★+2), **Teh Kabut** gerak
  +8%. Stok tampil di chip (maks simpan **3/jenis**), terkonsumsi 1 saat run
  dimulai (bukan saat membuka menu/quit), didapat dari **menang (terjamin,
  termasuk boss Tanpa Akhir & Lomba Fajar)**, **elite 35%**, **mini-boss
  60%**, dan panen kebun; stok penuh semua → ★+2 run. Pilihan tersimpan,
  terbaca di footer map, banner mulai, pause, dan results (termasuk bekal
  yang didapat run itu).
- **Alat Bantu aktif** (1 terpasang, tombol kecil hijau di HUD di atas Dash,
  keyboard **Q** — E tetap Special; cooldown terbaca detik di tombol):
  **Perisai Proyektil** kebal 3 dtk, cooldown 25 dtk (terbuka menang 1×);
  **Lompat Bayangan** dash + i-frame ekstra 0,75 dtk, cooldown 12 dtk
  (500 kill total); **Jaring Permata** magnet semua permata, cooldown 40 dtk
  (1.000 permata total). Terbuka bertahap dari pencapaian/menang (save lama
  yang sudah memenuhi langsung terbuka), pilihan tersimpan, yang terkunci
  menampilkan syaratnya di chip persiapan.
- **Upgrade Pendamping Lv1–3** dibeli bintang di Setup › Pendamping
  (Lv2 ★15, Lv3 ★30): Kunang heal 6/9/12 per 14/12/10 dtk; Cincin Magnet
  radius 560/680/800 per 16/14/12 dtk; Penembak Bintang damage
  55/80/110% per 2,6/2,3/2,0 dtk. Sprite membesar dan glow menguat per
  level; level tampil di setup (ringkasan + kartu), pause, dan results.
- **Kebun Lentera** di title hub (menu utama): panel santai **4 petak**,
  tanam benih **★2**, tumbuh **real-time 10 menit** (offline tetap tumbuh,
  cap saat matang — tidak busuk/overgrow), panen = **Bekal acak (70%) atau
  bintang (30%, ★3–5)**; stok bekal penuh → ★+4. Satu layar, animasi
  kunang-kunang CSS, chip "🌿 Kebun siap panen" di title saat ada yang
  matang. Sink + ritme santai, bukan game kedua/minigame.
- **Meta sink akhir**: perk **Jantung Abadi / Api Warisan / Tarikan Bintang**
  diperpanjang sampai **Lv8** — Lv4–8 efek setengah (nyawa +6, damage +5%,
  magnet +22 per tingkat; total Lv8: +66 nyawa / +55% damage / +245 magnet)
  dengan harga naik tajam (sampai ★105/★120) agar bintang tidak mati setelah
  semua terbeli. **Refund tetap penuh** (semua tingkat kembali). Perk tetap
  netral di Lomba Fajar seperti v18.
- Floor v18 dijaga; save aditif + sanitize (`bekal` stok maks 3, `compLv`
  1–3, `garden` 4 petak timestamp di-clamp, `setup.bekal/support` whitelist
  + alat terkunci dilepas, perk di-clamp ke cap Lv8, `saveVersion: 19`;
  save v18 sehat termigrasi tanpa kehilangan progres). Layar Pilih Map
  740×360 dirapatkan (modeDesc 1 baris, desc risiko/persiapan ringkas,
  rekor tetap di chip kartu + modeDesc) agar panel persiapan muat tanpa
  memotong kartu; HP 740×360 tidak penuh, tombol alat bantu tidak menabrak
  Dash/Special/adrenalin (diaudit QC). Tes internal **177/177**, QC
  `node test/qc-v19.mjs` PASS (migrasi save v18, klik nyata 844×390 +
  740×360 kebun tanam→waktu dimajukan→panen, upgrade pendamping,
  persiapan bekal+alat, perisai via tombol HUD + keyboard Q, pause/results,
  perk Lv4 + refund penuh, performa kerumunan 55 musuh + pendamping Lv3
  17 alokasi image / 668 tween, nol console error, nol overflow),
  screenshot `test/qc-v19-shots/`, chip **v19**, cache-busting `?v=19`.
  Batas jujur: laju drop bekal elite, harga upgrade pendamping/kebun, dan
  mahalnya perk Lv6–8 perlu playtest Klein di HP; frame time headless
  SwiftShader bukan patokan HP asli.

## v20 — rencana Forge, bengkel timing, kartu build, tantangan preset
- **Rencana Forge**: Koleksi › Combine kini daftar resep berikon
  (pasangan bahan → hasil) dengan progres Lv bahan; pemain bisa **Pin
  1 resep target** (tersimpan `Meta.forgePin`, ketuk lagi = lepas).
  Pause menampilkan progres resep terpin (Lv kedua bahan, SIAP FORGE)
  + daftar resep ringkas yang bisa di-pin dari pause. Kartu level-up
  yang merupakan bahan resep terpin, atau yang pasangan bahannya sudah
  dimiliki, diberi penanda kecil **Forge + ikon hasil** (📌 untuk
  terpin) di atas tag rantai yang sudah ada. Forge modal tetap pilihan
  manual (kartu terpin berlabel 📌 Rencana Forge) — tidak auto-gabung.
- **Bengkel timing**: saat Bengkel Bintang dibuka ada pilihan
  **⚓ Simpan** — Bengkel ditunda jadi **token kecil di HUD** (maks 1,
  tombol ⚒ Bengkel di kiri), bisa dibuka kapan saja dari tap HUD atau
  tombol **⚒ Bengkel Tersimpan** di pause, dan **tidak hilang saat
  level-up**. Tinggalkan/X dari token tidak menghanguskan token;
  token terpakai hanya saat upgrade/enchant/enhance diambil. Token
  penuh → Simpan nonaktif berlabel jelas.
- **Kartu Build hasil run**: results menampilkan ikon build lengkap
  ringkas 1–2 baris (hero + aktif + pasif + Forge/Bentuk Gerhana +
  segel + chip pendamping/bekal/alat) dengan tombol **⧉ Salin Build**
  (teks ringkas ke clipboard; bila clipboard ditolak, teks tampil
  untuk disalin manual). Build Terakhir tersimpan lengkap
  (`Meta.lastBuild` diperluas: hero/map/mode/tantangan/bintang/aktif/
  pasif/forge/segel/pendamping/bekal/alat) dan tampil di
  **Koleksi › Build** dengan tombol salin yang sama.
- **Tantangan preset sukarela** di Pilih Map (chip, maks 1 aktif,
  ketuk lagi = lepas, tersimpan): **⚔ Senjata Utama Saja** — pool
  aktif selain skill khas hero mati (serangan khas + jalur Terbangun
  tetap hidup; Bengkel tidak menyelundupkan aktif non-khas), serangan
  utama +20% damage (penyesuaian sim, lihat bawah), bintang +30%;
  **○ Tanpa Bekal** — bekal tidak terkonsumsi/berlaku (chip bekal
  redup), bintang +15%; **≋ Gerombolan Fajar** — spawn +35% (cap
  kerumunan 64 tetap), XP +20%, bintang +25%. Tercatat di footer map,
  banner mulai, pause, results (breakdown bintang tetap jumlahnya
  persis) dan rekor per map+mode (ikon tantangan di chip rekor).
  Kombinasi dengan Nyawa Satu/risiko lain tetap jalan. Di **Lomba
  Fajar** bonus bintang tantangan mati dan efek spawn/XP Gerombolan
  mati agar standar lomba tetap adil (Utama/Tanpa Bekal = handicap
  diri, tetap berlaku). **3 pencapaian tantangan** baru (total 29):
  Satu Senjata Satu Lentera, Tanpa Bekal Tetap Menyala, Fajar
  Berdesakan — menang dengan masing-masing tantangan.
- **Simulasi run penuh diperluas** (`node test/balance-sim.mjs`):
  tantangan + Lomba Fajar + estimasi bintang/run secara analitik.
  Normal semua hero/map — tanpa tantangan (bekal Sup) bossTTK
  5,6–11,5 dtk, level@boss 18–36, bintang/run ~19–22; **Utama Saja**
  8,8–20,5 dtk (Padang/Rawa 8,8–13,5; Reruntuhan 13,2–20,5 — memang
  keras), level 14–21, bintang ~24–26; **Tanpa Bekal** 6,9–12,5 dtk,
  bintang ~22–25; **Gerombolan** 4,5–10,5 dtk, level 19–41, kill
  369–1.299, bintang ~24–29, peakAlive tetap ≤63 (cap 64). Tanpa
  kompensasi +20%, Utama Saja bossTTK maks ~26 dtk (jebol) — itu
  alasan penyesuaiannya; bonus bintang tetap sesuai preset. Pekat +
  Gerombolan (dua opt-in bertumpuk) bossTTK 2,9–9,0 dtk dan bintang
  ~41–48 — snowball Ksatria Rawa, dicatat apa adanya. Lomba Fajar
  analitik ke 1.000 kill: 382–703 dtk tanpa tantangan; Utama Saja di
  Lomba sangat berat (hanya Pemburu/Ksatria selesai <900 dtk di
  model) — pencapaian tantangan realistis dikejar di mode normal.
- Floor v19 dijaga; save aditif + sanitize (`forgePin` whitelist
  combine, `setup.challenge` whitelist, counter tantangan,
  `lastBuild` lengkap di-whitelist/clamp, rekor `challenge`,
  `saveVersion: 20`; save v19 sehat termigrasi tanpa kehilangan
  progres). Tes internal **182/182**, QC `node test/qc-v20.mjs` PASS
  (migrasi save v19, klik nyata 844×390 + 740×360 pin resep di
  Koleksi, chip tantangan + footer, penanda Forge kartu level-up,
  Simpan Bengkel → token HUD → level-up → buka token → pakai, pause
  progres pin + pin dari pause, results kartu build + Salin Build
  clipboard/fallback, Koleksi Build Terakhir + salin, Utama Saja pool
  mati, Tanpa Bekal stok utuh, performa kerumunan 55 musuh +
  pendamping Lv3 + token 18 alokasi image / 727 tween, nol console error), screenshot `test/qc-v20-shots/`,
  chip **v20**, cache-busting `?v=20`. Batas jujur: model tantangan
  analitik (AoE Utama ×0,72, growth +7,5%) bukan pengganti playtest
  HP Klein — rasa Utama Saja di Reruntuhan, kepadatan Gerombolan,
  dan posisi token HUD perlu verdict-nya; frame time headless
  SwiftShader bukan patokan HP asli.

## v21 — arena hidup, elite ber-afiks, boss intro/fase 2, kurangi efek
- **Elite ber-afiks** (orisinal Gerhana Amber, **maks 2 bersamaan**,
  Lomba Fajar tetap standar tanpa afiks, mini-boss tanpa afiks): 1 afiks
  acak terbaca dari **aura berwarna + ikon kecil di atas kepala + cincin
  tanah sewarna + mini-banner nama** dan penanda arah berlabel afiks.
  **✸ Berduri** membalas sebagian damage sebagai duri proyektil yang bisa
  dihindari; **» Cepat** gerak +45% + jejak cahaya; **◎ Pemanggil**
  memanggil 2 bayangan berkala; **⬢ Perisai** menyerap damage dengan
  perisai cahaya 35% HP maks (aura memudar mengikuti sisa perisai,
  pecah = bunyi + banner kecil); **✹ Ledak** meledak 0,9 dtk setelah
  mati dengan telegraph lingkaran menyusut (melukai pemain + musuh).
  Reward lebih: XP ×1,8, ★+1 ekstra, permata besar, peluang bekal
  35% → 50%. Pause menampilkan daftar afiks, results menghitung elite
  afiks yang tumbang.
- **Event arena per map tiap ±90 dtk** (telegraph 2,2 dtk, banner
  1 baris, cue audio beda per map, tidak di Lomba Fajar, ditunda saat
  boss final hidup): Padang **☄ Hujan Meteor** 12 dtk — lingkaran
  telegraph menyusut lalu meteor jatuh melukai **dua pihak**; Rawa
  **☾ Kabut Tebal** 16 dtk — musuh melambat (boss lebih ringan),
  kabut layar menebal, **XP +30%**; Reruntuhan **♨ Runtuhan Lentera**
  14 dtk — 3 zona api telegraph melukai dua pihak + **Peti Runtuhan**
  (★+3, ♥+25, peluang bekal; tidak ikut magnet). Event disebut di
  deskripsi kartu map, pause, dan results.
- **Boss intro + fase 2**: boss final muncul dengan **intro 2 dtk nama
  besar + zoom kamera halus** (boss mendekat perlahan, belum menyerang),
  **ketuk di mana saja untuk lewati**. Di **50% HP** masuk **fase 2**:
  banner, aura berubah warna per map, cincin tanah violet, bar boss
  berlabel FASE 2 + gradasi baru, gerak/charge lebih cepat, pola
  tambahan per map (Padang semburan radial 12, Rawa zona api berkala +
  panggilan lebih sering/banyak + tembakan radial lebih rapat di
  Reruntuhan, meteor ganda berkala).
- **Animasi prosedural**: walk **bob + tilt** mengikuti langkah dan arah
  gerak (pemain + musuh), **attack lunge** saat kontak/tembak/panggil/
  ludah/charge, **hit flash + hit squash + knockback** visual,
  **death dissolve per tipe** (sprinter memanjang, brute/warden berat,
  shade/summoner naik, spitter/leech gelembung, boss membesar perlahan)
  dan **bayangan dinamis** mengikuti squash/bob. Semua efek baru lewat
  **pool partikel/VFX yang ada** — tanpa alokasi image per efek setelah
  pemanasan.
- **Ambience map ringan + Kurangi Efek**: objek ambience yang sama
  diwarnai per map tanpa alokasi baru (Padang kunang emas, Rawa kabut
  mint pekat, Reruntuhan bara coral + lentera lebih hangat). Pengaturan
  baru **Kurangi Efek** (tersimpan, untuk HP lemah): partikel dipangkas
  (skala ≤0,3, budget VFX 38), kunang ≤4, daun/aurora mati, kabut 1
  lapis, bayangan awan 2, dissolve musuh biasa dilewati, jejak Cepat
  mati, guncangan dan zoom intro boss dikurangi/dimatikan.
- Floor v20 dijaga; save aditif + sanitize (counter `affixKills`,
  `arenaEvents`, `bossPhase2`; `settings.reduceFx` boolean ketat;
  `saveVersion: 21`; save v20 sehat termigrasi tanpa kehilangan
  progres). Tes internal **188/188**, QC `node test/qc-v21.mjs` PASS
  (migrasi save v20, klik nyata 844×390 + 740×360 Kurangi Efek
  nyala→reload persisten→mati, elite afiks cap 2, event meteor/kabut/
  runtuhan telegraph→aktif, pause arena, boss intro ketuk-skip, boss
  fase 2, performa kerumunan 55 musuh + 2 elite afiks + meteor aktif +
  pendamping Lv3 **14 alokasi image / 780 tween**, nol console error,
  nol overflow), screenshot `test/qc-v21-shots/`, chip **v21**,
  cache-busting `?v=21`. Batas jujur: kerasnya afiks Ledak/Berduri,
  frekuensi event 90 dtk, dan rasa fase 2 boss perlu playtest Klein di
  HP; frame time headless SwiftShader bukan patokan HP asli.

## v22 — sapu bersih audit v15 + audio berlapis
Audit ulang temuan v15 di kode v21 (diperiksa dulu, bukan diasumsikan):
**semuanya ternyata masih hidup** kecuali sebagian audio — volume
musik/SFX terpisah + tersimpan, sting menang/kalah beda, dan lapisan
intensitas dasar sudah ada sejak v14/v16. Yang diperbaiki v22:
- **Duri (thorns)** dulu memukul tiap frame (~60×/dtk, bergantung
  frame-rate) → cooldown **0,5 dtk per musuh**.
- **Dash Ksatria crash** variabel `d` tak terdefinisi → `dir`; jejak api
  dash sekarang benar-benar muncul.
- **XP ceil berlapis** per permata (permata 1 XP di Pekat jadi 2 XP,
  +100% bukan +15%; Rawa/Pekat/Sup/cepat/Gerombolan/kabut menumpuk
  ceil) → pengali **digabung sekali**, hasil **fraksional terakumulasi**
  di bar XP. Konsekuensi jujur: level-up sedikit lebih lambat di mode
  berpengali dibanding v21 (itu memang inflasi bug-nya).
- **Combine** bahan bisa diambil ulang sampai maks lagi di samping
  Combine-nya (dobel) → bahan **keluar dari pool run itu** (level-up +
  Bengkel), kartu hold bahan ikut dilepas.
- **Bentuk Gerhana jebakan DPS**: pasif maks dicabut (pasif damage maks
  ×4,48 kembali cuma ×1,37) → pasif **menyatu permanen** (efek tetap,
  slot bebas untuk pasif lain, pasif menyatu keluar pool agar tidak
  dobel) + bonus bentuk di atasnya = selalu untung kecil.
- **Depth VFX/telegraph** dulu absolut 33–62 sedangkan sprite y-sort
  (y+18/20, arena 2.250 tinggi) → semua VFX/telegraph/angka damage di
  **belakang sprite** di selatan arena. Sekarang relatif y: slash/
  muzzle/shard/petir y+90-an, telegraph y+88, angka y+120, **ring tanah
  y+6 di bawah sprite**, proyektil y+70.
- **NEAREST filter** sheet mini-pixel (hero/musuh/boss/ikon/props/
  proyektil; lantai + glow tetap LINEAR) + `image-rendering:pixelated`
  ikon DOM. **WebP lossless** dari generator prosedural
  (`test/make-own-assets.py`): warna datar mini-pixel justru lebih
  kecil lossless — `assets-own/` **460K → 196K**, artefak lossy hilang
  (hero 24 warna bersih vs 23 ribu warna artefak). Poster JPG asli
  dipertahankan.
- **Balance terukur** (`node test/balance-sim.mjs` diperbarui ke
  konstanta v22): elite ×6 → **×4,5 + cap 55% HP boss**, mini-boss cap
  **80% HP boss** (dulu elite warden akhir ~13rb HP vs boss 4,8rb),
  **Pekat menguatkan boss** (HP +15%, damage 26→29; dulu tidak sama
  sekali), **add saat boss** hanya tetesan 1 ekor/7 dtk cap 10 musuh
  **tanpa XP** (dulu batch penuh = farm), **ultimate lebih jarang**
  (kill +1,6 dibatasi ember 2,2/dtk, elite +18, ember waktu +0,55/dtk,
  cooldown 20 dtk isi ×0,35). Sim 36 kombinasi: bossTTK **4,0–12,5
  dtk** (target 4–14), elite akhir TTK **2,0–6,5 dtk** (selalu di bawah
  boss), ult/run 6–9 (**tiap ~47–64 dtk**; ujung 64 = hero lambat
  Reruntuhan, hitungan integer sim), level@boss 17–43.
- **Audio**: intensitas musik sekarang **crossfade halus** ke target
  (tenang → ramai → boss; lapisan harmoni/oktaf/bass saw memudar
  masuk-keluar, bukan melompat mengikuti jumlah musuh), sting menang
  (fanfare + akor akhir) vs kalah (turun minor + nada rendah panjang)
  makin beda, **cue peti boss + gacha per rarity** (LANGKA 2 nada,
  EPIC 4 nada naik, LEGENDARIS fanfare + kilau; gacha/peti mengikuti
  rarity terbaik hasil). Volume musik/SFX terpisah dipastikan berfungsi
  + tersimpan (klik nyata QC).
- Floor v21 dijaga; save aditif (`saveVersion: 22`, tanpa field baru —
  save v21 sehat termigrasi tanpa kehilangan progres). Tes internal
  **194/194** (6 blok v22 membuktikan tiap perbaikan), QC
  `node test/qc-v22.mjs` PASS (migrasi save v21, klik nyata 844×390 +
  740×360 volume terpisah persisten/dash Ksatria/depth selatan/XP
  fraksional/combine-eclipse/boss Pekat/add tanpa XP/cue rarity,
  performa kerumunan 55 musuh + 2 elite afiks + pendamping Lv3
  **15 alokasi image / 687 tween**, nol console error, nol overflow),
  screenshot `test/qc-v22-shots/`, chip **v22**, cache-busting `?v=22`.
  Batas jujur: rasa ult tiap ~1 menit, XP fraksional yang terasa lebih
  pelan di Pekat, dan tajamnya NEAREST perlu playtest Klein di HP;
  frame time headless SwiftShader bukan patokan HP asli.

## v23 — identitas visual: hero, boss per map, musuh, ikon, lantai, frame attack
Rilis **visual saja** — tidak ada perubahan gameplay, balance, atau sistem.
Semua aset digambar ulang prosedural dari generator sendiri
(`test/make-own-assets.py`, WebP lossless mini-pixel + poster JPG) agar
tiap peran terbaca dari siluet dan warna, bukan cuma dari nama:
- **Identitas hero**: panel jubah warna khas per hero (dulu panel indigo
  nyaris sama semua) — Penjaga violet, Tabib hijau-teal, Pemburu ungu,
  Arsitek amber-cokelat, Penyanyi biru, Ksatria merah — dengan panel
  2-tone (kiri terang, kanan gelap), trim rim-light di tepi panel,
  emblem bintang dada + mata glow sewarna hero, dan wajah dalam
  bayangan tudung (grim dewasa, tidak imut). Portrait 6 hero + poster
  title ikut digenerasi ulang dengan identitas yang sama.
- **Boss beda siluet per map** (dulu satu bentuk cakram diganti warna):
  Padang = cakram gerhana besar + korona dan tanduk amber melengkung;
  Rawa = tanduk ranting bercabang + lumut + tetes aurora, tanpa cakram;
  Reruntuhan = halo patah melayang + serpihan + bahu batu kotak berretak
  coral, tanpa cakram. Sayap segmentasi 3 bulu tumpang tindih, panel
  jubah 2-tone, dan lengan menyatu jadi cakar (satu poligon bahu→cakar
  berujung krem).
- **Musuh yang mirip dibedakan**: Warden kini ramping-tinggi bertombak
  tegak + perisai kecil (vs Brute lebar bahu batu asimetris berretak
  lava), Cultist topeng bintang besar, Summoner bola pemanggil besar
  berbingkai emas, Splitter/Spitter diredupkan agar tidak bersaing
  dengan hero, dan **semua mata musuh coral/amber** sebagai bahasa
  bahaya yang konsisten. Sprite digeser turun (anti-clip tepi atas
  frame) untuk hero/musuh/boss.
- **Ikon terbaca di ukuran kecil**: clone/pierce/swamp/homing/multi
  digambar ulang stroke tebal (kipas baut, panah menembus cincin,
  tetes racun di atas gelombang, bintang berjejak, dua siluet
  bertudung); ikon SVG Sabit Fajar + Langkah Fajar ditebalkan
  (stroke 5). Sheet ikon aktif/combine/senjata-ultimate digenerasi
  ulang.
- **Lantai lebih tenang**: bintik tekstur −60% dan alpha diturunkan,
  warna rumput per map, supaya sprite dan permata yang menonjol, bukan
  lantainya. Props dapat sisi gelap fake-iso + ellipse kontak tanah
  agar menapak, bukan melayang.
- **Frame attack sungguhan**: 4 frame attack hero kini
  windup (senjata ditarik, badan mundur) → strike (senjata jauh ke
  depan/atas, badan condong, kilau besar) → follow-through → recover,
  dimainkan **sekali putar** (dulu repeat membeku) dan **restart dari
  windup tiap tembakan**, dengan `timeScale` disinkronkan ke durasi
  pose (4 frame @20fps = 0,20 dtk dasar). Walk: kaki/boots warna trim
  terlihat bergantian di bawah hem yang terangkat.
- Floor v22 dijaga; save aditif (`saveVersion: 23`, tanpa field baru —
  save v22 sehat termigrasi tanpa kehilangan progres). Tes internal
  **196/196** (2 blok v23: attack windup-strike-recover sekali putar
  sinkron pose + identitas aset hero/boss/musuh/ikon fajar), QC
  `node test/qc-v23.mjs` PASS (migrasi save v22, klik nyata
  844×390 + 740×360 title→setup→map→gameplay, kerumunan semua tipe
  musuh + boss Padang, boss Rawa/Reruntuhan tampil, attack sinkron,
  performa kerumunan 55 musuh + 2 elite afiks + pendamping Lv3
  **36 alokasi image / 1.108 tween**, nol console error, nol
  overflow), screenshot `test/qc-v23-shots/`, chip **v23**,
  cache-busting `?v=23`. Batas jujur: ini tetap mini-pixel prosedural,
  bukan painterly; keterbacaan identitas di kerumunan padat dan rasa
  frame attack 4-frame perlu playtest Klein di HP, dan frame time
  headless SwiftShader bukan patokan HP asli.

## v24 — misi harian, onboarding, profil, ekspor/impor save
- **Misi Harian**: 3 misi deterministik per tanggal lokal (seed dari
  tanggal — hari yang sama = misi yang sama di perangkat mana pun),
  dipilih dari 6 tipe: kill 150/250/350, Level 12/16/20 dalam 1 run,
  elite/mini-boss 2/3/4, Forge 1/2×, menang di map tertentu, selesaikan
  run dengan hero tertentu. Progres **lintas run** (kill di-batch tiap
  25 + sisa di akhir run agar tidak save tiap kill), reward ★6–20 atau
  bekal (bekal penuh → ★+8) langsung masuk + **toast** saat selesai.
  **Reset tengah malam lokal** (cek saat UI/run + interval 30 dtk bila
  app tetap terbuka). Tampil ringkas sebagai **chip ☀ Misi x/3 di
  title** (ketuk → panel) dan panel di atas **Koleksi › Pencapaian**
  dengan bar progres per misi.
- **Onboarding run pertama** (petunjuk 4 langkah v14 diperkuat): gerak
  → ambil permata → pilih kartu → **dash/ultimate**, muncul sekali,
  tombol ✕ skip, pill tidak lagi menghalangi joystick (hanya tombol
  skip yang bisa diketuk), ultimate menyelesaikan langkah akhir.
  **Pemain lama tidak diganggu**: sudah pernah menang atau run >3 =
  petunjuk mati otomatis. Pengaturan **Petunjuk Awal** untuk
  menampilkan lagi di run berikutnya.
- **Profil & Statistik** di **Koleksi › Profil**: total run, menang
  (+%), kill, waktu main, hero favorit, map favorit, Forge, Peti
  Gerhana, elite tumbang, level terbaik, pencapaian, total Misi
  Harian selesai — dari counter yang ada + counter aditif baru
  `heroRuns`/`mapRuns`/`dailyDone` (hero favorit save lama jatuh ke
  Ikatan tertinggi sampai ada data run baru).
- **Ekspor/Impor Save** di Pengaturan: kode teks `LB24.…` (base64url
  JSON meta+settings + checksum, tanpa data sensitif) untuk pindah
  HP/browser. Ekspor langsung menyalin (fallback salin manual dari
  kotak). Impor via tempel kode + **konfirmasi 2 ketuk**, sanitize
  penuh, **save lama di-backup** (`-backup`) sebelum ditimpa, kode
  rusak/checksum salah **ditolak tanpa mengubah apa pun**.
- **Simulasi run penuh akhir** (`node test/balance-sim.mjs`, semua
  hero/map/mode/tantangan): Normal+Pekat 36 kombinasi bossTTK
  **4,0–12,5 dtk** (target 4–14), level@boss 17–43, bintang/run
  ~19–23 Normal (~32–36 Pekat Reruntuhan); tantangan Normal — Tanpa
  Bekal 6,3–12,5 dtk ★~22–25, Gerombolan 2,9–9,7 dtk ★~24–31,
  Utama Saja 8,8–20,5 dtk ★~25–26 (Reruntuhan memang keras, sudah
  dicatat sejak v20); Lomba Fajar 382–703 dtk ke 1.000 kill. Tidak ada
  yang jebol di luar target yang sudah diterima → **tidak ada
  penyesuaian balance** di v24 (reward Misi Harian ★/bekal harian di
  luar sim, maks ~★40/hari bila ketiganya bintang).
- Floor v23 dijaga; save aditif + sanitize (`daily` tanggal/progres/
  done whitelist, tanggal basi = reset normal; counter profil
  whitelist hero/map; `saveVersion: 24`; save v23 sehat termigrasi
  tanpa kehilangan progres). Tes internal **201/201**, QC
  `node test/qc-v24.mjs` PASS (migrasi save v23, klik nyata
  844×390 + 740×360 chip misi → panel 3 kartu, misi selesai
  toast+chip, reset tanggal dimajukan, tab Profil, ekspor kode →
  impor konfirmasi+backup → kode rusak ditolak, setting petunjuk,
  onboarding muncul→skip tersimpan, pemain lama bebas petunjuk,
  performa kerumunan 55 musuh + 2 elite afiks + pendamping Lv3
  **±30 alokasi image / ±1.000 tween**, nol console error, nol
  overflow), screenshot `test/qc-v24-shots/`, chip **v24**,
  cache-busting `?v=24`. Batas jujur: target misi (kill 350/Level 20)
  dan rasa onboarding perlu playtest Klein di HP; kode save panjang
  (±3.000 karakter) memang untuk disalin, bukan diketik; frame time
  headless SwiftShader bukan patokan HP asli.

## v25 — pengerasan akhir: PWA, aksesibilitas, walkthrough, pool performa
- **PWA bisa dipasang + offline**: `manifest.webmanifest` (nama
  Lentera Bintang, `display: fullscreen`, `orientation: landscape`,
  tema/background indigo `#17143a`, `start_url`/`scope` relatif `.`
  agar benar di subpath GitHub Pages), ikon prosedural orisinal
  192/512 dari maskot lentera heksagon (`test/make-pwa-icons.py`,
  motif di zona aman maskable, opaque penuh), meta `theme-color` +
  `mobile-web-app-capable` + apple-mobile-web-app, dan service worker
  `sw.js` cache berversi `lentera-bintang-v25`: **index network-first**
  (versi baru tidak terkunci cache lama; offline jatuh ke salinan
  terakhir), **aset sendiri cache-first** (`assets-own/`, `icons/`,
  `vendor/`, manifest — 38 URL precache termasuk poster + semua sheet),
  cache lama dibuang saat activate. Registrasi relatif `sw.js`,
  gagal daftar (file://) tidak mengganggu game.
- **Aksesibilitas** di Pengaturan (tersimpan + sanitize, ikut ekspor/
  impor save): **Ukuran Teks** Normal/Besar (teks UI +15% per elemen
  kunci; di layar pendek Pilih Map dipadatkan agar kartu map tetap
  terbaca, bukan terjepit), **Kontras Tinggi** (latar lebih pekat,
  teks/border lebih terang, fokus keyboard jelas), **Kurangi
  Guncangan** (shake mati total, terpisah dari Kurangi Efek dan dari
  toggle Guncangan lama). Ketiganya terbaca di 740×360 tanpa overflow
  (title/settings/setup/map) dan persisten setelah reload.
- **Walkthrough inti penuh** (klik nyata 844×390 + 740×360, save
  segar): title → setup → pilih map → gameplay → level-up (klik
  kartu) → pause → pengaturan → lanjut → boss mati → Peti Gerhana →
  results → toko → main lagi; plus **migrasi save lama v15 + v20**
  (progres/hero utuh, default aksesibilitas aman, bisa langsung main).
  Nol overflow, nol console error, screenshot kunci di
  `test/qc-v25-shots/`.
- **Performa**: audit alokasi per frame — salinan `[...enemies]` per
  proyektil/skill/frame dan `Set` baru per tembakan diganti **pool**
  (snapshot musuh bertingkat untuk iterasi bersarang, hitSet
  proyektil, hitList/seen melee Ksatria); semantik snapshot lama
  dipertahankan (spawn di tengah iterasi tidak ikut). Sisa `Set`
  hanya per level-up/slot/sync tray (bukan per frame). **Prune
  tekstur prosedural legacy mati** (38 tekstur: ground/stoneTex/
  player/musuh/boss/shrine/gem/heart/bullet/proj-legacy/slashArc/
  vfxPetal/orbiter/props prosedural/cultist–spitter/vfxSlash/
  ebullet + `att_crit` + metode ply2d mati) — semua peran itu kini
  sprite `assets-own`; aset Gemini di `assets/` tidak disentuh.
  Prune ±20 KB, index menyusut bersih ±9 KB setelah tambahan v25.
- **Perbaikan kecil dari walkthrough**: kode save ekspor kini
  `LB25.` dan impor tetap menerima kode `LB24.`; assert versi tes
  internal lama (chip/saveVersion v24) diperbarui ke v25.
- Floor v24 dijaga; save aditif + sanitize (`textSize` whitelist,
  `highContrast`/`reduceShake` boolean ketat; `saveVersion: 25`;
  save v15/v20/v24 sehat termigrasi tanpa kehilangan progres).
  Tes internal **204/204**, QC `node test/qc-v25.mjs` PASS (manifest/
  ikon/SW scope subpath + precache 38 + **offline reload** dari cache,
  walkthrough + aksesibilitas + migrasi di atas, performa kerumunan
  55 musuh + 2 elite afiks + pendamping Lv3 **13 alokasi image / 409 tween, frame rata-rata 16,7 ms headless**, nol console
  error, nol overflow), screenshot `test/qc-v25-shots/`, chip **v25**,
  cache-busting `?v=25`. Batas jujur: prompt pasang PWA dan rasa
  offline di HP asli (terutama iOS Safari) perlu playtest Klein;
  frame time headless SwiftShader bukan patokan HP asli.

## v26 — Puncak Gerhana, Kartu Kisah Hero, pencapaian puncak
- **Map ke-4 Puncak Gerhana** (9 menit, **terbuka setelah menang
  Reruntuhan Lentera**; kartu terkunci 🔒 + toast, pilihan terkunci di
  save/impor jatuh aman ke Padang): lantai prosedural khas **obsidian
  berretak amber** seamless (`tekstur-puncak-gerhana`, generator yang
  sama), modifier damage pemain +20% / musuh +35% HP / spawn ×1,28,
  **komposisi campuran lebih awal** (warden/pemanggil/peludah/penyerap
  sejak ~30–50 dtk) dan **elite lebih awal + lebih banyak** (6 elite
  mulai 10% durasi; Pekat mulai 8%). Reward lebih: **★+4 menang**
  (breakdown results terpisah), 4 fragmen baru (total 16; set Puncak
  = **+4% kritikal permanen**), rekor per map+mode, dan ikut **Lomba
  Fajar / Tanpa Akhir / Gerhana Pekat / tantangan preset** seperti map
  lain. Misi Harian menang-map hanya memilih map yang sudah terbuka.
- **Event Gerhana Total** (tiap ±90 dtk, telegraph 2,2 dtk, aktif
  14 dtk, tidak di Lomba Fajar): layar **gelap sesaat**, **damage
  +25% dua pihak** (pemain dan musuh), **permata/XP +30%** + hujan
  10 permata melingkar saat mulai, cue audio turun-gelap khas.
  Disebut di kartu map, pause, dan results seperti event lain.
- **Boss baru Penjaga Puncak**: siluet prosedural beda — **sayap
  cakram gerhana bertumpuk + mahkota sabit emas**, jubah obsidian
  berretak amber (`boss-puncak`). Pola gabungan: tembakan radial
  10 (fase 2: 14) + memanggil bayangan 3 (fase 2: 4); **fase 2** di
  50% HP: cincin cakram 16 arah + aura amber. Lebih cepat/keras dari
  boss lain (HP ×1,85, damage 28/31 Pekat).
- **Kartu Kisah Hero**: tiap hero **3 baris kisah orisinal** + peran +
  kekuatan, tampil di **Karakter** (ketuk nama) dan **Koleksi ›
  Karakter** (ketuk kartu) — detail saat tap sesuai aturan teks.
  Terbuka bertahap ikut **Ikatan Lv1/3/5**; yang belum terbuka hanya
  menunjukkan syaratnya, tanpa spoiler.
- **2 pencapaian baru** (total **31**): **Puncak Gerhana** (menang di
  Puncak, ★40, **retroaktif** dari catatan menang map) dan **Gerhana
  di Atas Gerhana** (menang Puncak mode Gerhana Pekat, ★60).
- **Balance-sim map baru** (`node test/balance-sim.mjs`): Puncak
  Normal bossTTK **7,8–10,6 dtk** (target 6–14), level@boss 19–28,
  bintang/run ~26–28; Pekat 7,6–11,7 dtk, bintang ~38–42. Catatan
  jujur: sim tidak memasukkan modifier damage map (+20% Puncak, sama
  seperti +15% Reruntuhan sejak dulu), jadi TTK nyata sedikit lebih
  cepat dari angka sim.
- Floor v25 dijaga; save aditif + sanitize (map whitelist termasuk
  puncak + guard terkunci, counter `puncakWins`/`puncakPekatWins`,
  fragmen puncak whitelist, `saveVersion: 26`, kode save `LB26.`
  dan impor tetap menerima `LB25.`/`LB24.`; save v25 sehat termigrasi
  tanpa kehilangan progres). PWA cache naik `lentera-bintang-v26`,
  precache **40 URL** (termasuk boss + lantai puncak). Tes internal
  **207/207**, QC `node test/qc-v26.mjs` PASS (klik nyata 844×390 +
  740×360: 4 kartu map muat + footer terlihat, terkunci ditolak →
  terbuka setelah menang Reruntuhan → gameplay 9 menit → event
  Gerhana Total gelap → boss intro/fase 2 → results ★+4 +
  pencapaian, menang Pekat pencapaian kedua, kisah hero Karakter +
  Koleksi + terkunci Lv3/Lv5, migrasi save v25, SW precache 40,
  performa kerumunan Puncak 55 musuh campuran + Gerhana Total aktif
  + pendamping Lv3 **±50 alokasi image / ±400 tween**, nol console
  error, nol overflow), screenshot `test/qc-v26-shots/`, chip **v26**,
  cache-busting `?v=26`. Batas jujur: kerasnya Puncak 9 menit +
  Gerhana Total dua pihak dan rasa boss baru perlu playtest Klein di
  HP; frame time headless SwiftShader bukan patokan HP asli.

## v27 — Peramal Kabut, hero ke-7
- **Hero ke-7 Peramal Kabut** (EPIC, orisinal Gerhana Amber mint-ungu):
  panel jubah mint 2-tone + trim lilac + mata glow mint + bola ramalan,
  sprite/portrait/ikon prosedural sendiri (`hero-peramal.webp`,
  `portrait-peramal.webp`, ikon Rasi di sheet aktif/combine, ultimate di
  sheet senjata-ultimate 4 baris, proyektil bintang ramalan frame baru).
  Statistik +8% damage, gerak +4%, magnet +40.
- **Serangan dasar bintang ramalan**: berangkat melengkung (offset
  bergantian) lalu **homing ringan** membelok ke musuh terdekat
  (turn 1,6 rad/dtk, damage ×0,92 — andal tapi tidak sekeras Penjaga).
- **Skill khas Rasi Penjaga** (eksklusif, maks 3): bintang orbit
  berlawanan arah lentera pengawal yang **menembak bintang ramalan
  homing berkala** (cap proyektil hidup 90 demi kerumunan).
  **Terbangun Rasi Terbuka** (Lv7 + Rasi maks): homing lebih tajam
  (2,6 rad/dtk), bintang pecah area kecil, +1 bintang Rasi.
  Combine baru **Peta Rasi** (Rasi + Lentera Pengawal) + Bentuk
  Gerhana **Peta Takdir Terbuka**. Pool cocok hero proyektil
  (tanpa melee-only), modifier di-reskin nama Rasi, signature
  terkunci di customize pool (jalur Terbangun aman).
- **Ultimate Peta Takdir** tiga fase TANDAI → LEDAKAN → TAKDIR:
  menandai **semua musuh di layar** (cap 40 terdekat demi pool;
  tanda = bintang + cincin tanpa objek teks, garis rasi penghubung),
  lalu **ledakan berurutan** mengikuti tanda (damage per target
  mengecil saat layar penuh), ditutup gelombang kedua + slow kabut.
- **Dash Kabut**: i-frame 0,45 dtk + kabut memperlambat musuh
  sekitar 2,2 dtk. **Kisah Hero** 3 baris ikut Ikatan Lv1/3/5 di
  Karakter + Koleksi seperti hero lain. Misi Harian hero hanya
  memilih hero yang sudah terbuka.
- **Gacha**: Peramal EPIC masuk pool; total rarity tetap
  LEGENDARIS 6% / EPIC 24% (8+8+8) / LANGKA 70%, pity EPIC+
  dalam 10 tetap. Duplikat = rank, Ikatan, Peti Gerhana ikut
  jalur hero biasa.
- **Save lama aman**: hero baru terkunci default, equipped lama
  utuh, sanitize whitelist hero (collection/ranks/bond/heroRuns/
  equipped belum dimiliki jatuh aman), `saveVersion: 27`, kode
  save `LB27.` dan impor tetap menerima `LB26.`/`LB25.`/`LB24.`.
  PWA cache naik `lentera-bintang-v27`, precache **42 URL**
  (termasuk sprite + portrait Peramal). Setup layar pendek:
  grid karakter 4 kolom agar 7 hero muat 2 baris + scroll jelas.
- **Balance-sim** (`node test/balance-sim.mjs`): Peramal bossTTK
  Normal 8,6–12,0 dtk di semua map; semua hero/map/mode
  **4,0–12,5 dtk** (target 4–14), level@boss 17–43.
- Tes internal **210/210**, QC `node test/qc-v27.mjs` PASS
  (klik nyata 844×390 + 740×360: setup 7 hero terkunci + scroll
  ke kartu Peramal, gacha dapat Peramal EPIC, equip + portrait,
  gameplay Rasi orbit + homing, dash kabut slow 10 musuh,
  ultimate tandai 10 musuh layar → ledakan berurutan, kisah di
  Karakter + Koleksi, migrasi save v26, SW precache 42,
  performa kerumunan Puncak 55 musuh + Rasi 3 + tanda ultimate
  + pendamping Lv3 **±38 alokasi image / ±45 tween**, nol console
  error, nol overflow), screenshot `test/qc-v27-shots/`, chip
  **v27**, cache-busting `?v=27`. Batas jujur: rasa homing ringan,
  kepadatan tanda Peta Takdir di kerumunan penuh, dan frame time
  headless SwiftShader (CPU bersama) bukan patokan HP asli —
  perlu playtest Klein di HP.

## v28 — perbaikan playtest HP Klein (20 Des pagi)
- **Jackpot Slot Gerhana terbaca**: hasil spin tidak lagi langsung
  diterapkan diam-diam. Garis menang tersorot, hadiah tertulis
  ikon+angka (termasuk jackpot ★+2 + Forge fisik), tombol besar
  **KLAIM HADIAH** harus ditekan; spin/keluar terkunci sampai klaim.
- **Banner tidak menutupi layar**: banner nama map/event lebih kecil
  di bagian atas (23%), hilang 1,5 dtk; objective hilang sendiri
  3 dtk (dulu "Boss datang" menetap selamanya).
- **Ultimate responsif**: tombol bereaksi di `pointerdown` (bukan
  lepas klik), input buffering 0,9 dtk untuk tap sebelum penuh,
  fase bidik 0,75→0,45 dtk, label "SIAP! KETUK" saat penuh.
- **Basic attack tidak menembus musuh**: tabrakan proyektil sekarang
  sapu segmen-vs-lingkaran badan musuh. Dulu titik akhir vs lingkaran
  di kaki sprite (origin .5,.9) — proyektil terlihat lewat badan
  tanpa damage dan bisa tunneling 32px/frame.
- **Forge/Shrine/Bengkel = stasiun fisik**: besar, berlabel nama,
  berkas cahaya + cincin, spawn ±350px dari pemain, pengumuman
  10 dtk sebelum jadwal, penanda arah+jarak hanya saat ada.
  Forge tidak lagi kena magnet (dulu tersedot ke pemain = popup
  tiba-tiba); jalan mendekat untuk interaksi.
- **Kebun Lentera dihapus** total (menu, layar, fungsi). Save lama:
  petak tertanam dikembalikan ★2/petak, field dibuang, save aman.
- **Loadout satu alur** (prinsip persiapan HoloCure, orisinal):
  Karakter → Senjata Utama → Skill Awal → Pendamping → Pool
  Level-Up → Bekal & Alat → Modifier & Tantangan → Atribut →
  Jubah, ringkasan loadout + stat final jujur di panel preview.
  Pilih Map tinggal mode + map. Kode save `LB28.`, impor tetap
  menerima `LB27.`/`LB26.`/`LB25.`/`LB24.`.
- Tes internal **216/216**, QC `node test/qc-v28.mjs` PASS
  (klik nyata 844×390 + 740×360: loadout, map, banner hilang,
  stasiun fisik, jackpot klaim terlihat di layar, ultimate 1 tap,
  kerumunan 55 musuh, nol console error/overflow), screenshot
  `test/qc-v28-shots/`, chip **v28**, `?v=28`. Batas jujur: rasa
  HP asli tetap verdict Klein.

## v29 — diet teks UI (feedback: "banyak sekali tulisan, pusing")
- **Permukaan = ikon + nama pendek + angka keputusan** (biaya, Lv,
  perubahan angka, hadiah, resep). Deskripsi lengkap pindah ke
  **panel detail tap ⓘ** di pojok kartu (hero/senjata/skill/
  pendamping/atribut/bekal/alat/map/mode/modifier/tantangan/perk/
  pencapaian/misi/profil/kartu level-up/Forge/Bengkel/peti/segel/
  koleksi/build/rincian run) — mengetuk ⓘ tidak memilih kartu.
- Kata terlihat per layar @844×390 sebelum→sesudah: title 18→17,
  loadout 54→28, map 69→48, HUD 28→19, level-up 75→~50, slot
  jackpot 71→~41 (hadiah ikon+angka, mis. 🔥 +12%; JACKPOT ★+2 ⚒;
  tombol KLAIM HADIAH tetap besar), toko 22→22 (pane perk/
  pencapaian tanpa deskripsi permukaan), koleksi 37→10.
- Loadout ringkasan deretan ikon, stat angka saja, hero terkunci
  `???` + ★10; banner/objective/toast/tutorial kata kunci pendek;
  label stasiun ⚒ FORGE / ⚒ BENGKEL / ◆ SLOT; results rincian di
  ⓘ Rincian; pause ringkas ikon+angka.
- Save tidak berubah (`SAVE_VERSION` tetap 28, kode `LB28.` tetap
  bisa diimpor/diekspor); chip **v29**, `?v=29`, cache SW v29.
- Tes internal **220/220**, QC `node test/qc-v29.mjs` PASS (klik
  nyata 844×390 + 740×360: title/loadout/map/gameplay/level-up/
  slot jackpot klaim/toko/koleksi, hitung kata terlihat, tap-detail
  tidak memilih, nol overflow/console error, kerumunan 55 musuh),
  screenshot `test/qc-v29-shots/`. Batas jujur: cukup ringkas atau
  belum tetap verdict mata Klein di HP.

## v30 — tweak referensi: item/drop/mekanik + penempatan UI
- **Level-up 4 pilihan** campuran aktif/pasif/stat; reroll/eliminate/
  hold tetap, eliminate hanya level-up (bukan peti); kartu yang
  melengkapi resep Forge **menyala** + ikon hasil + ⚒SIAP.
- **Peran skill** ◉ Dekat / ➤ Jauh / ✦ Menyebar: ikon kecil di kartu
  level-up, tray HUD, dan pause.
- **Gem merge cap 220**: permata XP aktif di atas cap digabung yang
  terjauh dulu jadi tier warna/ukuran/angka (≥8 berlabel nilai);
  total XP tidak hilang. **Magnet pity**: jaminan kristal pelangi
  terjadwal ≤ menit 4 + elite setelah 3:30 bila belum drop;
  **food pity** hati dari musuh biasa saat HP <35%.
- **Peti elite/mini-boss** fisik baru + peti boss/arena: isi condong
  upgrade dimiliki (bobot 3×), rangkap 2 upgrade 14%, Super pasif
  pity 12% +8% per peti tanpa Super (cap 60%); semua maks =
  koin+heal, tidak pernah kosong.
- **Segel lebur** 🔥 ★+3 dari menu segel (jual juga) — segel keluar
  dari pool run itu; pips ⬢⬡ n/cap jelas. Forge/Bengkel stasiun
  fisik bisa **ditinggalkan** (Forge muncul lagi di dekat pemain);
  peringatan jadwal 10 dtk termasuk magnet/heal; panah arah warna
  beda per stasiun/drop (Forge amber, Bengkel mint, Slot violet,
  Segel coral, Peti gold, Magnet merah, Heal peach).
- **Penempatan HUD**: XP penuh atas + Lv kiri atas, HP di bawahnya,
  tray aktif/pasif/segel kiri bawah HP (bukan bawah layar), timer
  tengah atas, ★koin/kill kanan atas, special/dash kanan bawah
  besar. Map 4 kartu sebaris, level-up 4 kartu sejajar, pause build
  kiri + stat kanan, loadout hero besar kiri + grid kanan, results
  ikon angka. Identitas Gerhana Amber orisinal — referensi hanya
  mekanik/penempatan, tanpa aset/nama/teks salinan.
- Save format tetap v28 (save lama aman); chip **v30**, `?v=30`,
  cache SW v30.
- Tes internal **225/225**, QC `node test/qc-v30.mjs` PASS (klik
  nyata 844×390 + 740×360: title/loadout/map/HUD placement/
  level-up 4/pause/segel lebur/slot/peti boss/results, kerumunan
  55+ musuh + gem cap, save lama, nol overflow/console error),
  screenshot `test/qc-v30-shots/`. Batas jujur: balance-sim analitik
  belum memodelkan 4 kartu + peti elite (pemain sedikit lebih kuat);
  rasa di HP asli tetap verdict Klein.

## v31 — siklus kedua: hub rapi + Growth/penalti/revive/Kunang Emas
- **Title hub**: nav satu baris bawah ikon+1 kata (Karakter/Toko/
  **Main tengah menonjol**/Koleksi/Pengaturan), koin ★ kanan atas,
  versi kanan bawah, seamless tanpa border. Keyboard ←/→ ikut.
- **Karakter**: grid hero kiri (siluet terkunci), hero terpilih besar
  kanan + 4 angka kunci (♥/⚔/➤/☾) + ikon senjata & ultimate.
  Stage/map tetap 4 kartu sebaris.
- **Toko 3 tab ikon**: ✦ Nyalakan (gacha + pity bar 10 bintang),
  ⬆ Perkuat (entri ikon+pip ●○+harga, detail tap ⓘ), ⚙ Atur
  (modifier run + refund penuh). Pencapaian pindah ke Koleksi.
- **Koleksi**: grid ikon + progres n/total kanan atas per tab,
  siluet hitam terkunci; Pencapaian baris ikon+progres+hadiah ★.
- **Settings** toggle ikon+1 kata, akses dari pause tetap;
  **pause** ikon ▶ Lanjut / tab ▦ Build / ⬢ Segel / ⚒ Resep /
  ⚙ Pengaturan / ⎋ Keluar.
- **Ikatan Tumbuh** (Growth orisinal): senjata dasar + ultimate
  +1% per level run, terbaca di pause. **Pasif berpenalti**:
  Bara Padam (+18% damage, cahaya −14%), Langkah Rapuh (serangan
  +12% cepat, nyawa maks −12), Saku Emas (★ elite/mini-boss +50%,
  musuh +7% cepat); **Penangkal Gerhana** meniadakan penalti,
  bonus tetap. **Lentera Abadi**: revive 1×, nyawa 50% + ledakan
  non-boss (tidak di Nyawa Satu). **Kunang Emas**: target bonus
  langka non-hostile kabur ~20 dtk; tertangkap = ★ koin + Forge.
  Stat-up filler level-up tetap ada.
- **Balance** (sim diperbarui: Growth, boss 3250, skala HP /64):
  bossTTK normal maks 12,2 dtk (target 4–14), kerumunan jenuh cap
  64; boss HP 3100→3250 + skala musuh 68→64 mengimbangi
  Growth/revive/bonus tanpa nerf fun.
- Save format tetap v28 (save lama aman); chip **v31**, `?v=31`,
  cache SW v31.
- Tes internal **233/233**, QC `node test/qc-v31.mjs` PASS (klik
  nyata 844×390 + 740×360: title/karakter/toko 3 tab/koleksi/
  settings/pause/gameplay/results, performa kerumunan, save aman,
  nol overflow/page error), screenshot `test/qc-v31-shots/`.
  Batas jujur: rasa nav bawah + Kunang Emas di HP asli verdict Klein.

## v32 — audit drop/item + balance + visual layar utama
- **Riset ulang HoloCure (referensi mekanik saja, orisinal Gerhana
  Amber)**: drop langka berpanah warna, peti boss condong upgrade
  dimiliki, food 20% maks HP, magnet sangat langka (di run pendek
  terjadwal/pity), anvil = upgrade terarah, segel drop langka.
- **Drop elite rapi**: segel + peti tetap terjamin; hati hanya bila
  HP <70% (selain itu ★+1), pelangi pity ≥3:30 atau 12% (dari 32%),
  Forge bila resep siap atau 35% (dari 55%) — tidak lagi menumpuk
  semua sekaligus. **Food 20% maks HP** (min 24), heal peti ikut
  skala. **Segel langka** dari musuh biasa ~1/700, maks 1/run,
  slot belum penuh (bukan Lomba Fajar).
- **Balance** (sim 7 hero × 4 map × Normal/Pekat + tantangan;
  sim kini memodelkan modifier damage map Reruntuhan ×1,15 /
  Puncak ×1,20): Ksatria melee 1,35→1,22 (outlier Lv47@boss,
  bossTTK 2,9 dtk), Utama Saja +20%→+35%. Hasil: bossTTK
  4,6–9,7 dtk, elite akhir 2,5–5,4 dtk, ult tiap 46–64 dtk,
  Utama maks 14,5 dtk, bintang/run Normal ~19–30.
- **Visual 844×390 + 740×360**: tab Koleksi 8 sebaris muat (tidak
  wrap/terpotong), banner turun ke 29% (tidak tabrak timer),
  Karakter layar pendek: portrait kecil + 4 angka kunci terlihat,
  ⓘ Jeda tidak tabrak ×, chip tujuan title ikon+angka saja.
- Save format tetap v28; chip **v32**, `?v=32`, cache SW v32.
- Tes internal **236/236**, QC `node test/qc-v32.mjs` PASS (klik
  nyata 844×390 + 740×360, performa kerumunan, save LB28 aman,
  nol overflow/page error), screenshot `test/qc-v32-shots/`.
  Batas jujur: sim analitik + headless bukan HP asli Klein.

## v33 — placement/mechanic: level-up, results, settings, ring, timeline
- **Level-up ala referensi (orisinal)**: panel hero+stat kiri (portrait,
  nama, LEVEL, ♥/⚔/➤/☾), 4 kartu kanan sejajar muat 844×390 +
  740×360; layar sempit (<700px) panel hero disembunyikan, kartu utuh.
- **Results**: skor besar tengah (★+N / skor ∞ / kill Fajar), ikon
  ◷WAKTU ✦KILL ⬆LEVEL ★KOIN+BONUS, breakdown chip bonus, tray build,
  aksi Ulang Setup Sama / Main Lagi·Ganti Hero / Toko / Karakter / Hub.
- **Settings terbaca**: label utuh (Angka Damage, Efek Partikel,
  Guncangan Layar, Kurangi Guncangan, Analog Kanan (Bidik), dst) +
  toggle baru **Mini HP Musuh** (bar HP mini di atas musuh terluka/
  elite, satu Graphics, default NYALA, tersimpan di settings lama).
- **Special ring charging** mengelilingi tombol ultimate (conic
  --charge, penuh = emas), **buff ikon+detik di atas joystick**
  (Angin/Perisai/Kabut/Terbangkit/Gerhana, maks 4 chip).
- **Spawn timeline terbaca**: chip bawah tengah "◷ Menit N ·
  komposisi · ♛ Elite/Mini-Boss/Boss mm:ss" mengikuti jendela spawn
  nyata per map/fase/mode; elite terjadwal tetap, **boss pointer
  selalu** tampil (di/luar layar) dan tidak lagi menutup pointer elite.
- Save format tetap v28; chip **v33**, cache SW v33.
- Tes internal **238/238**, QC `node test/qc-v33.mjs` PASS (klik nyata
  844×390 + 740×360 semua layar utama + level-up, performa kerumunan,
  save LB28 aman, nol overflow/page error), screenshot
  `test/qc-v33-shots/`. Batas jujur: headless bukan HP asli Klein.

## v34 — rombakan visual "Senja Lentera"
- Satu bahasa visual: malam indigo, permukaan seamless tanpa border berat,
  amber hanya aksi utama/terpilih, mint XP, coral bahaya; panel/kartu/tombol/
  tab/chip satu sistem di semua layar. Deskripsi tetap di panel detail tap.
- Gameplay: teks kecil di tepi (banner pill 14px di atas, hilang 1,1 dtk;
  objective/toast/spawn/awaken/buff ikon+angka), tengah layar bersih.
- Hero skala 0,70→0,88 (isi sprite ±58→72px tinggi di 844×390), musuh
  ×1,12→×1,02, stasiun/pohon/tiang dikecilkan, glow dikecilkan, cincin kaki
  dikuatkan; mini-HP/damage/ikon afiks berlabuh di atas kepala sprite;
  label stasiun depth y-relatif; ambience di bawah sprite; lantai tanpa
  tint, alpha 0,88, tile 0,75.
- Tes internal 239/239, QC klik nyata test/qc-v34.mjs 844×390+740×360.
