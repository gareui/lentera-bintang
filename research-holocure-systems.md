# Riset HoloCure — Sistem & Meta untuk Lentera Bintang

Tanggal riset: 20 Desember 2026 (WIB)
Fokus: struktur menu/title, character select & unlock/gacha, stage select & mode, shop permanent upgrades, achievements, housing/fishing/minigames, results screen, meta progression & mata uang, pacing unlock jangka panjang.

> Batasan: ini referensi **mekanik/sistem saja**. Jangan salin aset, nama, teks, karakter, musik, ikon, atau identitas visual HoloCure/Hololive ke Lentera Bintang. Semua rekomendasi di akhir ditulis sebagai adaptasi orisinal.

## Ringkasan eksekutif

HoloCure adalah fan game gratis (tanpa monetisasi / tanpa uang asli untuk gacha) bergenre survivors-like: run Stage Mode ~20 menit sampai boss final, Endless untuk skor/farming, dan Time Mode untuk speed-clear. Di luar run, loop meta-nya sangat berlapis tetapi memakai satu mata uang utama yang mudah dipahami:

1. Main run → dapat HoloCoin + skor + achievement.
2. HoloCoin dibelanjakan ke tiga hal besar: **Character Gacha** (karakter/outfit baru + duplikat jadi stat), **Buy Upgrades** (permanent upgrades untuk semua karakter, bisa refund penuh), dan **Holo House** (furniture, farming/fishing/cooking/management/casino yang balik memberi buff/coin).
3. Achievement bukan sekadar badge: banyak yang **membuka weapon/item baru** ke pool level-up, sisanya memberi HoloCoin.
4. Per karakter ada dua jalur jangka panjang: **G. Rank** dari duplikat gacha dan **Fandom** (Newcomer → Fan → Oshi → Gachikoi) dari clear stage + duplikat, yang memberi stat awal + skill karakter yang sudah ter-upgrade sejak awal run.
5. Versi 0.7 menambah lapisan endgame koleksi: **Fan Letters** (drop langka permanen), Support Items/Prism, stage baru, dan area Holo House baru (casino, forge, tower).

Kekuatan sistemnya bukan satu fitur, melainkan **tidak ada run yang sia-sia**: kalah pun coin tetap dibawa pulang; duplikat tetap berguna; achievement, armory, fandom, housing, dan leaderboard semuanya memberi alasan berbeda untuk run berikutnya. Kelemahannya untuk mobile: run 20–30+ menit, menu sangat dalam, banyak mata uang sekunder, dan grind endgame (Gachikoi semua karakter, furniture jutaan coin, Fan Letters) berskala ratusan jam — harus dipadatkan drastis untuk arena 6–8 menit.

Catatan versi: halaman resmi itch menyebut 47 karakter yang dibuka lewat gacha mata uang in-game saja, dan menegaskan belum ada rencana versi mobile (15 Nov 2024). Wiki achievement mencatat 201 achievement. Beberapa halaman Fandom lama masih menggambarkan konten 0.6 (mis. daftar stage belum memuat Stage 5 / Stage 4 Hard yang muncul di daftar achievement wiki.gg), jadi angka di bawah diberi label versi bila sumbernya menyebut versi.

---

## 1. Struktur menu / title

### Title → Main Menu

- Main menu digambarkan wiki sebagai navigation bar di atas **diorama semua talent yang sudah terimplementasi/ter-unlock**, dengan latar panggung virtual, spotlight warna-warni bergerak, logo di tengah-atas, nomor versi di kanan-atas, dan hint kontrol di kanan-bawah. Diorama hanya menampilkan karakter yang sudah di-unlock — jadi menu utama sendiri berfungsi sebagai etalase progres koleksi.
- Tombol navigasi (wiki.gg, 7 tombol yang terdaftar): **Leaderboard, Achievements, Shop, Play, Holo House, Settings, Quit**. Play berada di tengah sebagai aksi utama. Panduan Survivors-likes (data 2023) juga mencatat **Credits** sebagai entri menu; kemungkinan posisi/keberadaannya berubah antar versi — yang konsisten: Play di pusat, Shop/Achievements/Leaderboard/Holo House sebagai pilar meta, Settings/Quit di pinggir.
- Holo House sebelum terbuka tampil sebagai **"????"** di bawah tombol Play (lihat §6) — menu menggoda konten terkunci tanpa menjelaskan, dan unlock-nya adalah clear Stage 1 pertama.

### Pohon menu (gabungan wiki + panduan)

```text
Main Menu
├─ Play
│  ├─ Character Select
│  │  └─ Outfit Select (bila outfit alternatif terbuka)
│  ├─ Mode Select (Stage / Endless / Time)
│  └─ Stage Select (+ pilih Food buff dari Holo House; 0.7: Support Item)
├─ Holo House
│  └─ Character Select → masuk map housing/minigame
├─ Shop
│  ├─ Character Gacha
│  │  ├─ Banner Selection (roll 1–10)
│  │  └─ Tears Menu (tukar pity: karakter/outfit langsung)
│  ├─ Buy Upgrades (Enhancements / Stat Upgrades / Others)
│  └─ Armory (koleksi weapon/item/collab/super collab)
├─ Achievements
│  ├─ General Achievements
│  ├─ Character Specific Achievements
│  ├─ Fandoms (meta per karakter; terkunci sampai upgrade Fandom dibeli)
│  └─ Fan Letters (0.7; koleksi permanen)
├─ Leaderboard (online, opt-in submit skor)
├─ Settings
├─ Credits
└─ Quit
```

Pelajaran struktur: hanya **satu layar hub**, semua sistem meta maksimal 2 klik dari hub, dan Play tidak pernah terkubur. Kedalaman ada di dalam Shop/Achievements, bukan di jalur menuju run berikutnya.

### Settings (relevan untuk mobile)

Panduan mencatat opsi display/sound/gameplay yang kaya untuk genre ini: resolusi/fullscreen, attack opacity, damage numbers, visual effects, screen shake, HUD portrait/HP bar/angka HP, mini HP di atas pemain, hide HP if full, show skill radius, show stamps, volume musik, dan keybind/controller. Artinya keterbacaan saat layar penuh efek dianggap fitur, bukan afterthought.

---

## 2. Character select & unlock / gacha

### Roster & isi satu karakter

- Total **47 karakter** (0.7). Pemain mulai dengan **5 karakter dasar** (grup EN Myth); sisanya dibuka lewat gacha. Tiap karakter punya: main weapon unik, **Special Attack**, dan **3 passive skill unik**, plus base stat berbeda (HP, ATK, SPD, CRT; Haste dan Pick Up Range sama untuk semua di awal). Jadi unlock karakter = unlock playstyle, bukan skin stat.
- Character Select menampilkan stat dasar, main weapon, skill, dan (dari sistem lain) G. Rank, badge Fandom (silver/gold/platinum untuk Fan/Oshi/Gachikoi menurut diskusi Steam), serta tanda centang hijau per stage yang sudah di-clear **dengan karakter itu** (per-character, Stage/Endless Mode). Layar ini sekaligus papan progres per karakter.
- Outfit alternatif dipilih setelah karakter; outfit juga didapat dari gacha/Tears dan menaikkan G. Rank saat didapat.

### Gacha: banner kecil, pity jelas, tanpa uang asli

- Diakses dari **Shop → Character Gacha**. Karakter dikelompokkan per banner grup/generasi (9 banner pada 0.6; bertambah seiring roster). Banner kecil (sekitar 3–5 karakter) membuat peluang karakter incaran jauh lebih masuk akal daripada gacha mobile umumnya.
- Harga: **1.000 HoloCoin per roll**, bisa roll 1–10 sekaligus. Mata uang hanya dari gameplay; game 100% gratis tanpa microtransaction — ini inti kenapa gacha-nya diterima pemain: reveal karakter terasa hasil main, bukan hasil bayar.
- **Duplikat tidak pernah sampah**, dua lapis:
  1. **G. Rank** naik: +1% HP, +1% ATK, +1% SPD per duplikat, efektif sampai +20% (G. Rank 21 = karakter + 20 duplikat). Beberapa panduan menulis cap berbeda; konsensus wiki/panduan besar: bonus stat berhenti di +20%.
  2. **Gambler's Tears**: tiap duplikat memberi 1 Tear **khusus banner itu** (tidak bisa dipakai di banner lain). **7 Tears = pilih langsung 1 karakter** dari banner tersebut; **15 Tears = outfit**. Ini pity deterministik: worst-case membuka karakter tertentu terikat dan terlihat.
- Urutan belanja yang disarankan panduan untuk pemula justru **bukan gacha dulu**: beli upgrade dasar (terutama Special Attack + sedikit HP/ATK) agar Stage 1 bisa di-clear, baru gacha. Ekonomi awal mengajarkan prioritas lewat harga.

### Implikasi desain

- Roster besar hanya bekerja karena tiap karakter benar-benar beda kit dan karena ada target per karakter (clear stage, Fandom, achievement karakter). Tanpa itu, 47 karakter akan jadi beban UI.
- Pity per banner mencegah frustrasi, tetapi fragmentasi Tears per banner juga memaksa komitmen ke satu banner — bagus untuk pacing, buruk bila banner terlalu banyak untuk roster kecil.

---

## 3. Stage select & mode

### Mode

| Mode | Aturan | Fungsi meta |
|---|---|---|
| **Stage Mode** | Gelombang musuh + boss; boss final muncul setelah **20 menit**; kalahkan untuk menang dan membuka stage berikutnya. Bonus coin saat clear (fungsi coin terkumpul + musuh dikalahkan + clear amount per stage). | Progres utama, unlock stage/Holo House, Fandom EXP, achievement boss. |
| **Endless Mode** | Gelombang terus datang, stat musuh scaling; run berakhir saat pemain kalah (sering 30–60+ menit untuk build kuat). Skor dihitung saat kalah. | Skor/leaderboard, farming coin jangka panjang (terutama dengan item penambah spawn/coin), Fandom EXP bila mencapai 30 menit. |
| **Time Mode** (0.5) | Kalahkan jumlah musuh tertentu (4.000 sejak 0.6) secepat mungkin; upgrade distandardisasi di awal; collab/super item tidak tersedia. Tersembunyi sampai Time Stage 1 terbuka (clear Stage 3). | Speedrun/skill test yang adil karena meta dimatikan sebagian. |
| **Hardcore** (modifier) | Toggle gratis di Shop → Upgrades → Others: HP pemain = 1, skor naik sesuai lama bertahan, coin tidak berubah. | Challenge + skor; mengubah nilai item (healing jadi tak berguna, buff berpenalti jadi gratis). |

### Stage & gating

- Stage dibuka berurutan dengan clear Stage Mode sebelumnya. Contoh rantai 0.6: Stage 1 (default, coin ×1.0) → Stage 2 (×1.2) → Stage 3 (×1.3) → Stage 4 (×1.4); Hard: Stage 1 Hard (×1.4, syarat clear Stage 2) → Stage 2 Hard (×1.6) → Stage 3 Hard (×1.8); 0.7 menambah Stage 5 normal + Stage 4 Hard (terlihat dari achievement boss-nya). Time Stage 1 syarat clear Stage 3.
- Tiap stage punya daftar musuh/boss khas, gimmick arena, dan **rekomendasi upgrade** yang ditampilkan di stage select (mis. ATK Up Lv2 + SPD Up Lv2 untuk Stage 2, naik per stage). Ini komunikasi kesulitan yang jujur: pemain tahu harus belanja apa sebelum mencoba, bukan menebak.
- Multiplier coin lebih tinggi di stage lebih sulit = insentif ekonomi untuk naik kelas, bukan sekadar gengsi.
- Centang clear per karakter (§2) mengubah stage select menjadi checklist koleksi: clear semua stage dengan semua karakter adalah target endgame tersendiri.
- Persiapan pra-run: Food dari Holo House dipilih di stage select (buff satu run); 0.7 menambah **Support Items** (utility pilihan, mis. heal atau jaring EXP; panduan menyebut Quick Dash i-frame sebagai yang terkuat) dan sistem Prism. Jadi ada satu keputusan loadout ringan sebelum run, bukan inventory management berat.

---

## 4. Shop: permanent upgrades

Shop punya tiga pintu: **Character Gacha**, **Buy Upgrades**, **Armory**. Buy Upgrades terbagi tiga tab:

### a) Enhancements — membuka sistem, bukan angka

Ini tab terpenting dan prioritas belanja pertama menurut panduan 0.6: **Special Attack, Stamps, Enchantments, Fandom** lebih dulu, baru sisanya.

- **Special Attack** (~500 coin): membuka tombol Special untuk semua karakter. Fitur inti sengaja dikunci di awal agar run pertama sederhana, lalu terbuka sangat cepat.
- **Stamps**: augment untuk main weapon (3 slot stamp dari drop musuh).
- **Enchantments**: augment weapon dalam run memakai coin yang terkumpul di run itu (lewat anvil/enhance; ada peluang gagal yang naik per level).
- **Fandom** (2.000 coin): membuka menu Fandoms di Achievements (§5).
- **Growth** (500 / 10.000 / 50.000): main weapon + Special naik damage per level-up dalam run.
- **Reroll / Eliminate** (maks. 10 charge): reroll pilihan level-up, atau buang satu opsi dari pool selama run. Ini upgrade *kontrol RNG*, sangat dihargai pemain survivors-like.
- 0.7: **Fan Letters** (50.000 coin) membuka drop koleksi permanen (§5); item shop baru lain menyertai update besar.

### b) Stat Upgrades — angka permanen untuk semua karakter

HP, ATK, SPD, CRIT, Pick Up Range, Haste, Regen, Defense, Special Cooldown Reduction, Skill Up (potensi skill karakter), EXP Gain, Food Drop, Coin Gain, Enhancement Success Rate. Harga level awal murah lalu melonjak tajam per level (contoh Enhancement Rate Up: 300/750/1.800/4.100/9.100). Total semua upgrade pada 0.5 disebut ~**1.250.675 coin** — angka endgame, bukan target minggu pertama.

### c) Others — modifier & self-nerf (sebagian besar gratis)

Marketing (spawn musuh +1 per level, berbayar 2.000–10.000/level: lebih sulit tapi lebih banyak EXP/coin), Weapon Limit, Item Limit, Collab Ban, Super Items Ban, G. Rank Off, Hardcore (1 HP), dan **Refund All**.

### Refund penuh = keputusan desain kunci

Semua upgrade shop bisa di-refund **100% tanpa biaya**, kapan pun, termasuk upgrade sistem (perlu untuk achievement tertentu, mis. clear tanpa skill/Fandom off). Konsekuensinya:

- Pemain berani bereksperimen dan memindahkan coin ke gacha/Holo House tanpa rasa rugi.
- Build meta bisa disesuaikan per tujuan run (farming vs clear vs achievement vs hardcore: refund HP/Defense/Regen yang tak berguna di 1 HP).
- Harga tinggi tidak terasa menghukum karena bukan keputusan permanen.

### Armory

Katalog koleksi weapon/item/collab/super collab yang pernah didapat (mis. 16/77 di awal pada 0.6), lengkap dengan deskripsi; ada tabel collab yang bisa dibuka. Armory mengubah "item yang belum pernah kulihat" menjadi target terlihat, dan achievement "Complete the Armory" menutup loop koleksi ini.

---

## 5. Achievements, Fandom, Fan Letters

### Achievements (201)

- Dua kategori: **General** (juga jadi Steam achievement) dan **Character Specific**. Reward: HoloCoin (umumnya 100–10.000) **atau unlock weapon/item baru** ke pool. Contoh pola: kalahkan boss stage → weapon baru; capai level 50 dalam satu run → item EXP; tidak kena damage 5 menit → item defense; clear dengan karakter X → 500 coin; Gachikoi karakter X → 3.000 coin.
- Jenis targetnya sangat beragam dan sengaja memaksa variasi main: clear tanpa bergerak, clear hanya main weapon, clear tanpa item, 100% crit, skor 1 juta, makan 50 hamburger, kalah oleh musuh tertentu, aktivitas Holo House (panen, masak, combo fishing 10/50, worker level maks, casino, tower), sampai menonton credits sampai habis.
- Notifikasi: popup kecil saat achievement terbuka di dalam run; unlock weapon/item diumumkan terkumpul **setelah run selesai**, tidak mengganggu combat.
- Achievement terakhir "Complete all achievements. Then go outside." merangkum filosofi grind-nya: 100% adalah proyek ratusan jam yang diakui game sendiri dengan humor.

### Fandom — level per karakter (butuh upgrade Fandom 2.000 coin)

Empat rank: **Newcomer (0 EXP) → Fan (33) → Oshi (66) → Gachikoi (100)**.

- EXP dari: clear stage Normal 7 (first clear 14), Hard 10 (first clear 20), mencapai 30 menit Endless, dan G. Rank up 2 EXP (maks. 20× = 40 EXP). Jadi Gachikoi butuh kombinasi duplikat gacha + clear stage dengan karakter itu; jalur tercepat yang dibahas komunitas sekitar G. Rank 21 + first-clear tiga Hard stage.
- Bonus awal run: Fan = 1 skill acak + HP+5/ATK+5%/SPD+5%; Oshi = 3 skill acak + HP+10/ATK+10%/SPD+10%; Gachikoi = **semua skill maks sejak awal** + HP+20/ATK+25%/SPD+25%/CRIT+5%.
- Fandom bisa dimatikan dengan refund upgrade-nya tanpa kehilangan progres (untuk challenge/achievement).
- Ini sistem "main karakter favoritmu berulang kali" yang memberi imbalan mekanik nyata, bukan cuma kosmetik — dan alasan kuat untuk tidak hanya memakai satu karakter terkuat, karena tiap karakter punya tangga sendiri.

### Fan Letters (0.7) — koleksi permanen endgame

- Buka dengan upgrade shop **50.000 coin**. Setelah itu musuh punya peluang kecil menjatuhkan Fan Letter (ditandai segitiga pink, harus dipungut); letter terikat fandom musuh yang dikalahkan, jadi stage menentukan pool-nya; main sebagai karakter terkait menaikkan peluangnya.
- Ada **82 Fan Letter**, dilacak di menu Achievements; tiap letter memberi bonus permanen kecil (ATK/CRIT/HP/Pick Up/EXP/coin gain, dll.). Item casino mahal (1.000.000 UsaChips) menaikkan drop rate +20%.
- Fungsinya: memberi alasan farming stage lama dengan karakter tertentu di endgame, saat shop/gacha sudah habis. Ini lapisan "setelah semua selesai" — bukan untuk pemain baru.

---

## 6. Holo House: housing, fishing, farming, cooking, management, casino, tower

Holo House adalah mode kedua yang hampir jadi game sendiri (genre di Wikipedia bahkan mencantumkan farm life sim). Terbuka setelah **clear Stage 1**; sebelum itu tampil "????" di menu. Masuk lewat character select, lalu map desa kecil dengan siklus siang/malam dan cuaca (hujan/cerah; karakter yang berkeliaran memakai payung saat hujan). Karakter yang sudah di-unlock akan datang-pergi berkeliaran, bisa diajak interaksi (emote; terlalu sering = kesal + achievement), dan membantu: memancingkan ikan untuk dipungut, menyiram tanaman.

Aktivitas dan hubungan ekonominya:

| Aktivitas | Cara kerja | Output ke game utama |
|---|---|---|
| **Furniture / Build Mode** | Beli furniture sekali di toko konstruksi (coin), lalu bisa dipasang tak terbatas, diputar, ganti lantai/dinding; sebagian furniture langka dari fishing. Total katalog per kategori ratusan ribu–jutaan coin (mis. Bedroom 934.000, Living Room 1.280.000, Decorations 2.422.001 pada daftar wiki). | Cosmetic sink coin endgame; ekspresi/pamer, tanpa power. |
| **Farming** | 8 plot kebun; beli tanah/benih dari vendor; panen saat berkilau. | Bahan cooking, makanan worker, atau dijual jadi coin. |
| **Fishing** | Minigame ritme: ikon arah/tombol meluncur, tekan tepat di lingkaran; gauge penuh = dapat ikan. Kesulitan dari warna tanda seru; combo beruntun menaikkan kecepatan + bonus ikan tiap 10 combo (kecepatan berhenti naik di 70). Ikan shiny langka; kadang dapat furniture. | Ikan untuk cooking/worker; dijual jadi **Sand**; Sand ditukar 1:1 ke HoloCoin atau beli rod lebih baik (ikan lebih langka/banyak). |
| **Cooking** | Masak di cauldron dari hasil farm + ikan; 0.7 food bisa disimpan/stockpile per jenis. | **Food buff satu run** dipilih di stage select (stat, extra life, dll.) + makanan worker. Ini jembatan housing → power. |
| **Management (workers)** | Rekrut fan sebagai worker di papan manajemen; mereka menghasilkan coin seiring waktu (idle), punya EXP/stamina, lelah harus diberi makan makanan kesukaannya untuk level up; Manager Level (maks. 4) membuka worker lebih baik; worker bisa di-retire, diikutkan race/fight di casino. | Pendapatan coin pasif/idle skala jam; achievement collect 100.000 coin sekali ambil. |
| **Usada Casino** (0.7) | Slots, blackjack, roulette, rock-paper-scissors, math challenge, worker race, worker fight; mata uang **UsaChips** dibeli dengan coin. | Hadiah eksklusif: pet (50.000 chips), item drop-rate Fan Letter (1.000.000 chips), achievement jackpot/kalah sampai 0. |
| **Tower of Suffering** (0.7) | Platformer presisi ala Jump King; koin di tower bisa jadi checkpoint berbayar. | Achievement + coin; challenge skill murni di luar genre utama. |
| **Forge / gathering** (0.7) | Area baru: mining/woodcutting, material, crafting/commission, tool upgrade. | Material → item/crafting; lapisan gather-craft ala life-sim. |
| **Pets** | Dibeli dengan chips; menemani di Holo House. | Kosmetik/koleksi + achievement. |

Pola pentingnya: housing bukan tempelan kosmetik. Ia (1) memberi **ritme santai** di antara run 20 menit yang intens, (2) menjadi **sumber coin alternatif** (fishing/management) bagi pemain yang bosan farming stage, (3) menghasilkan **buff pra-run** (food) sehingga waktu santai tetap terasa progres, dan (4) menjadi **sink coin raksasa** (furniture/casino) agar ekonomi tidak jenuh di endgame. Review menyebutnya "secondary game mode brimming with features" dan tetap gratis sepenuhnya.

Risiko untuk ditiru mentah: scope-nya setara game kedua. Untuk mobile arena kecil, ambil *fungsinya* (hub santai + buff + sink + koleksi), bukan jumlah minigamenya.

---

## 7. Results screen, skor, leaderboard

- Akhir run menampilkan layar **STAGE COMPLETE!** atau **GAME OVER** di atas battlefield: skor besar, **HoloCoins Gained: X + Y (WIN BONUS)**, penanda rekor pribadi ("New All-Time Best!"), dan tombol **Retry / Character Select / Main Menu** (plus **Submit Hiscore** + kolom nama untuk leaderboard).
- Aturan coin: **menang atau kalah, semua coin yang terkumpul tetap diberikan**; menang Stage Mode menambah win bonus; coin dari item penambah spawn/coin (Halu) dibayarkan penuh di akhir. Kekalahan tidak menghapus progres ekonomi — ini fondasi rasa "satu run lagi".
- Skor dihitung dari musuh/miniboss/boss dikalahkan, level akhir, dan waktu bertahan (bobot menit di atas 30 sangat besar di Endless; Hardcore memberi bonus skor berbasis waktu). Leaderboard online per karakter, **opt-in**: submit skor dan nama hanya bila pemain memilih; data disimpan via Firebase menurut halaman itch; ada opsi hapus skor/anonim. Leaderboard pernah dimatikan karena beban data, lalu dihidupkan lagi di 0.6, sempat dimatikan lagi setelah 0.7 — pengingat bahwa leaderboard online adalah biaya operasional nyata, bukan fitur gratis.
- Unlock dari achievement diumumkan setelah run (§5), sehingga results screen juga momen "yang baru terbuka" sebelum pemain memilih Retry/menu.

Yang tidak ditonjolkan results screen versi ini: breakdown build (damage per weapon), saran next goal, atau tombol langsung ke Shop/Gacha. Alur belanja setelah run mengharuskan kembali ke menu — peluang perbaikan untuk adaptasi mobile (deep-link "cukup untuk upgrade X" dari results).

---

## 8. Meta progression & mata uang (peta lengkap)

### Mata uang / sumber daya

| Sumber daya | Didapat dari | Dibelanjakan untuk | Catatan |
|---|---|---|---|
| **HoloCoin** (utama) | Drop musuh, win bonus, achievement, jual hasil farm, tukar Sand, worker, casino (tidak langsung) | Gacha (1.000/roll), semua shop upgrade, furniture, benih/tanah, chips casino, enchant/anvil **di dalam run** | Satu mata uang untuk hampir semua keputusan = mudah dipahami; juga dipakai sebagai sumber daya taktis dalam run (enchant, item yang menguras coin/detik demi damage). |
| **Gambler's Tears** (per banner) | Duplikat gacha | 7 = karakter pilihan, 15 = outfit (banner yang sama) | Pity deterministik; fragmentasi per banner. |
| **Sand** | Jual ikan | Rod lebih baik, tukar 1:1 ke HoloCoin | Mata uang lokal fishing yang selalu bisa dicairkan ke mata uang utama — tidak pernah jadi sampah. |
| **UsaChips / HoloChips** | Beli dengan coin, menang minigame casino | Hadiah casino (pet, item drop-rate), taruhan | Sink + hadiah eksklusif; risiko judi murni in-game. |
| **Bahan farm/ikan/material gathering** | Farming, fishing, mining/woodcutting (0.7) | Cooking (food buff), makan worker, crafting/forge, jual | Menghubungkan housing ke power dan ekonomi. |
| **Food (stockpile)** | Cooking | Buff satu run di stage select | Konsumsi pra-run; 0.7 bisa ditimbun per jenis. |
| **Fan Letters** (koleksi) | Drop langka musuh setelah upgrade 50.000 | — (bonus permanen otomatis, 82 jenis) | Endgame chase; dilacak di Achievements. |
| **Skor** | Rumus akhir run | Leaderboard per karakter | Bukan mata uang; status/kompetisi. |

### Lapisan meta (dari yang paling awal terasa sampai endgame)

1. **Coin per run → upgrade stat/sistem** (menit–jam pertama): Special Attack terbuka, stat naik, stage berikutnya terasa mungkin.
2. **Stage unlock + rekomendasi upgrade** (jam pertama): target kesulitan yang jelas.
3. **Achievement → weapon/item baru** (jam-jam awal–menengah): pool build membesar karena cara main, bukan hanya karena belanja.
4. **Gacha roster + G. Rank** (menengah): karakter baru mengubah run; duplikat menaikkan stat.
5. **Fandom per karakter** (menengah–panjang): karakter favorit makin kuat sejak detik pertama run.
6. **Holo House** (setelah Stage 1, lalu selamanya): coin alternatif, food buff, furniture sink, minigame.
7. **Armory completion, Hard stage, Hardcore/Time** (panjang): mastery dan koleksi.
8. **Fan Letters, Gachikoi semua karakter, furniture lengkap, 201 achievement** (endgame ratusan jam): chase koleksi murni.

### Pacing unlock jangka panjang

- **Menit pertama:** 5 karakter, 1 stage, sistem sengaja belum lengkap (Special terkunci). Run pertama hampir pasti belum clear, tetapi coin cukup untuk pembelian pertama yang terasa (Special/HP/ATK) — loop "kalah → belanja → lebih kuat" diajarkan dalam satu siklus.
- **Jam pertama:** clear Stage 1 membuka Stage 2 + Holo House ("????" terungkap) + achievement awal memberi weapon/item baru. Tiga jenis hadiah sekaligus: tempat baru, mode baru, alat baru.
- **Belasan jam:** banner gacha mulai terisi, Fandom karakter utama naik, Hard stage terbuka, shop Enhancements lengkap, Reroll/Eliminate membuat build konsisten. Harga upgrade mulai melonjak sehingga pilihan belanja terasa.
- **Puluhan–ratusan jam:** total shop ~1,25 juta coin (0.5) dan furniture jutaan coin menjadi sink; G. Rank 21 + Gachikoi per karakter (47 karakter!) dan 82 Fan Letters adalah target completionist. Ekonomi endgame ditopang farming Endless, worker idle, dan fishing — pemain memilih sumber coin sesuai mood.
- Kunci pacing-nya: **harga awal sangat murah, harga akhir sangat mahal, dan selalu ada target berikutnya yang terlihat** (stage terkunci, "????", siluet armory, badge Fandom, Tears 5/7). Tidak ada daily login/energy/timer paksa; pacing murni dari harga dan syarat clear.

---

## 9. Kelemahan / yang jangan ditiru untuk mobile

- Run 20 menit (Endless 30–60+) terlalu panjang untuk sesi mobile; kegagalan di menit 19 terasa mahal.
- Menu dan istilah sangat dalam (banner, tears, stamps, enchant, fandom, armory, prisms, support, food, chips, sand) — pemain baru butuh panduan eksternal; wiki komunitas menjadi bagian dari pengalaman.
- Banyak mata uang lokal hanya masuk akal karena scope Holo House raksasa; di game kecil akan terasa fragmentasi.
- Gacha 47 karakter menuntut produksi kit unik yang tidak realistis untuk tim kecil; yang berharga adalah *perbedaan kit + target per karakter*, bukan jumlahnya.
- Leaderboard online membawa biaya server/moderasi/anti-cheat; riwayatnya sendiri pernah dimatikan karena beban.
- Casino judi (slots/roulette) berisiko rating/regulasi di mobile dan tidak perlu untuk fungsi sink-nya.

---

## 10. Sepuluh temuan terpenting

1. **Satu mata uang utama untuk semua keputusan besar** (gacha, upgrade, housing, bahkan enchant dalam run) membuat ekonomi mudah dibaca; mata uang sekunder selalu bisa dicairkan kembali (Sand 1:1) atau punya hadiah eksklusif jelas (chips).
2. **Kalah tetap progres**: coin selalu dibawa pulang, menang hanya menambah bonus. Ini mesin "satu run lagi".
3. **Duplikat gacha tidak pernah sampah**: stat G. Rank + Tears pity deterministik (7 = karakter pilihan, 15 = outfit), banner kecil, tanpa uang asli.
4. **Shop membuka sistem dulu, angka kemudian**: Special/Stamps/Enchant/Fandom/Reroll/Eliminate mengubah cara main; stat upgrade hanya menguatkan. Reroll/Eliminate = kontrol RNG yang sangat bernilai.
5. **Refund upgrade 100%** menghilangkan rasa takut salah belanja dan memungkinkan respec per tujuan (farming/clear/hardcore/achievement).
6. **Achievement adalah jalur unlock konten**, bukan badge: weapon/item baru masuk pool karena cara main tertentu; notifikasi unlock dikumpulkan setelah run.
7. **Stage gating jujur**: urutan unlock jelas, multiplier coin naik di stage sulit, dan rekomendasi upgrade ditampilkan sebelum masuk.
8. **Fandom memberi tangga per karakter** (clear + duplikat → stat/skill awal), sehingga roster besar punya alasan dimainkan bergantian dan karakter favorit terasa "dibesarkan".
9. **Holo House adalah ritme kedua**: santai, sumber coin alternatif, food buff pra-run, dan sink kosmetik raksasa — waktu di luar combat tetap progres.
10. **Selalu ada target terlihat berikutnya** ("????", siluet armory, Tears x/7, centang clear per karakter, badge Fandom) dengan harga awal murah dan harga endgame mahal; pacing tanpa energy/daily paksa.

## 11. Rekomendasi adaptasi orisinal untuk Lentera Bintang (mobile arena 6–8 menit)

Konteks Lentera Bintang saat ini (dari memori proyek): arena roguelite landscape, joystick + auto-fire, 6 hero dengan kit/ultimate berbeda, gacha karakter dengan pity & duplikat-sebagai-rank, build 5 aktif + 5 pasif, Forge menggabungkan dua skill maks, 3 world berdurasi 6/7/8 menit, hub Main/Karakter/Toko/Koleksi/Pengaturan, aturan teks minimal di layar (nama, angka kunci, ikon, tombol aksi; detail saat tap). Rekomendasi di bawah memetakan mekanik HoloCure ke skala itu — semua nama/istilah contoh bersifat orisinal dan boleh diganti.

### Prioritas tinggi (dampak besar, biaya kecil)

1. **Results screen yang menjual run berikutnya.** Tampilkan: menang/kalah, waktu, kill, level, mata uang didapat (+ bonus menang terpisah), rekor pribadi, dan **satu target berikutnya yang konkret** ("kurang 120 untuk upgrade berikutnya" / "achievement X 4/5") dengan tombol langsung: Ulangi, Ganti Hero, **Belanja** (deep-link ke upgrade yang hampir terbeli), Menu. Koin selalu dibawa pulang walau kalah; bonus menang adalah tambahan, bukan syarat.
2. **Refund/respec gratis untuk permanent upgrade.** Bila Toko Lentera menjual stat permanen, izinkan reset penuh kapan saja. Ini menurunkan takut salah belanja di layar ponsel dan membuat pemain berani mencoba hero/build lain.
3. **Unlock sistem secara bertahap di jam pertama.** Run 1: gerak + auto-fire + pilih 1 dari 3 saja. Setelah run/clear pertama: ultimate manual, lalu reroll/banish pilihan level-up (charge terbatas yang bisa ditambah permanen), lalu Forge, lalu mode tambahan. Satu sistem baru per milestone, diumumkan di results screen — meniru Special Attack yang terkunci lalu terbuka murah.
4. **Achievement yang membuka isi pool.** Sebagian pencapaian membuka skill/pasif/accessory baru ke pool level-up (bukan hanya mata uang), sebagian memberi mata uang. Targetnya memaksa variasi: clear tanpa dash, clear hanya senjata dasar hero, capai level X, bunuh boss sebelum menit Y, clear tiap world dengan tiap hero. Popup kecil saat tercapai; daftar unlock baru dirangkum di results.
5. **Rekomendasi kesiapan di world select.** Tiap world menampilkan ikon rekomendasi sederhana (mis. level upgrade serangan/kecepatan yang disarankan) + multiplier hadiah, dan centang clear **per hero**. Pemain tahu kenapa world 3 terasa berat dan apa yang harus dibeli/dimainkan.

### Prioritas menengah

6. **Tangga penguasaan per hero (adaptasi Fandom, skala kecil).** Tiga tingkat per hero dari clear world + duplikat gacha yang sudah ada: tingkat 1 = +stat kecil, tingkat 2 = mulai run dengan satu pasif khas hero level 1, tingkat 3 = mulai dengan skill khas lebih tinggi + badge visual di kartu hero. Syarat harus tercapai dalam hitungan run 6–8 menit (mis. total ~8–12 clear per hero untuk maks), bukan puluhan jam. Tampilkan progres sebagai ikon/angka di layar Karakter, detail saat tap.
7. **Pity gacha yang terlihat dan terikat pendek.** Pertahankan duplikat-sebagai-rank; tambahkan penghitung pity yang selalu terlihat di layar gacha ("x/7 menuju hero pilihan") dengan harga per pull yang setara ~1 run bagus, sehingga satu sesi 2–3 run selalu terasa mendekati sesuatu. Satu banner gabungan lebih cocok untuk 6 hero daripada banner terpisah; fragmentasi Tears hanya masuk akal pada roster puluhan.
8. **Mode tambahan murah dari arena yang sama.** Setelah clear world terakhir: (a) **Endless** — timer lewat batas, scaling musuh, skor lokal per hero; (b) **Tantangan 1 HP** sebagai toggle gratis dengan bonus skor; (c) **Time trial** — bunuh N musuh secepat mungkin dengan upgrade distandardisasi. Ketiganya memakai map/musuh yang ada; yang baru hanya aturan + papan skor lokal. Leaderboard online tunda sampai ada kebutuhan nyata (biaya server/anti-cheat).
9. **Koleksi sebagai target terlihat (adaptasi Armory).** Layar Koleksi menampilkan siluet skill/accessory/hero yang belum pernah didapat + petunjuk syarat satu baris saat tap ("capai level 15 dalam satu run"). Persentase koleksi di hub memberi target jangka panjang tanpa teks panjang di layar utama.

### Prioritas rendah / versi mini housing

10. **"Sudut Lentera" versi sangat kecil, bukan Holo House.** Bila ingin ritme santai: satu layar hub visual tempat hero yang dimiliki berkeliaran/berpose, satu aktivitas 30–60 detik (mis. memancing cahaya/minigame timing sederhana) yang memberi bahan untuk **satu buff pra-run** (pilih 1 dari 3 buff kecil sebelum masuk world, stockpile terbatas), dan dekorasi hub sebagai sink mata uang kosmetik (beli sekali, pasang bebas). Tanpa farming multi-plot, worker idle, casino, atau mata uang lokal baru — bahan buff sebaiknya langsung memakai mata uang utama atau satu bahan yang selalu bisa ditukar 1:1. Buka setelah clear world pertama dan tampilkan sebagai "????" sebelumnya untuk rasa penasaran.
11. **Koleksi endgame ringan (adaptasi Fan Letters).** Setelah shop hampir habis: drop langka dari boss/miniboss berupa fragmen koleksi per world yang memberi bonus permanen sangat kecil dan mengisi halaman Koleksi. Batasi jumlahnya (mis. 12–18) agar selesai dalam belasan jam, bukan ratusan; tampilkan sumber drop-nya agar farming terarah.
12. **Modifier self-nerf untuk pemain mahir.** Toggle gratis di Pengaturan/Toko: batasi slot skill, matikan accessory, naikkan spawn demi hadiah lebih besar. Ini memperpanjang umur konten yang sama untuk pemain kuat dan memberi bahan achievement, dengan biaya implementasi rendah.

### Skala pacing yang disarankan (run 6–8 menit)

- **Run 1–3:** satu pembelian permanen terasa tiap run; sistem baru terbuka tiap clear pertama.
- **Sesi pertama (~30–45 menit):** world 2 terbuka, hero ke-2/3 didapat, reroll terbuka, achievement pertama membuka skill baru.
- **Belasan run:** semua world terbuka, Forge rutin dipakai, tangga hero utama naik tingkat, gacha pity pertama tercapai.
- **Endgame:** clear semua world × semua hero, koleksi lengkap, skor Endless/1 HP, dekorasi hub — target terlihat, tanpa daily/energy, dan tidak ada yang menuntut ratusan jam.

### Yang sengaja tidak direkomendasikan

- Roster puluhan hero, banner gacha terpisah per grup, mata uang lokal berlapis, casino judi, housing multi-minigame, dan grind setara Gachikoi-47-karakter. Fungsinya (variasi, sink, ritme santai, chase) sudah diambil versi kecilnya di atas.

---

## Sumber

Sumber publik yang dipakai (diakses 20 Des 2026). URL ditulis verbatim dari hasil pencarian/pembukaan halaman.

### Resmi / toko

- itch.io resmi — fitur 47 karakter gacha mata uang in-game, tanpa monetisasi, leaderboard opt-in, belum ada rencana mobile: https://kay-yu.itch.io/holocure
- Pengumuman update 0.7 di Steam: https://steamcommunity.com/games/2420510/announcements/detail/6351858803517947961

### Wiki

- Main Menu (diorama, tombol navigasi): https://holocure.wiki.gg/wiki/Main_Menu
- Achievement (201, reward coin/weapon/item, daftar general + character specific): https://holocure.wiki.gg/wiki/Achievement
- Changelog (isi update 0.7: karakter, stage, Fan Letters, Prism, Support Items, area Holo House): https://holocure.wiki.gg/wiki/Changelog
- Stage (mode, multiplier, syarat unlock, rekomendasi upgrade, centang per karakter): https://holocure.fandom.com/wiki/Stage
- Holo House (unlock, furniture, farming/fishing/cooking/management): https://holocure.fandom.com/wiki/Holo_House
- Score (rumus skor, hardcore bonus, leaderboard per karakter): https://holocure.fandom.com/wiki/Score
- HoloCure di Hololive Fan Wiki (sejarah versi, Holo House, leaderboard): https://hololive.wiki/wiki/HoloCure
- Wikipedia (genre, 20 menit, gacha tanpa uang asli, Holo House): https://en.wikipedia.org/wiki/HoloCure_%E2%80%93_Save_the_Fans!

### Panduan & ulasan

- General Guide 0.6 (shop, gacha, prioritas upgrade, fandom, score screen): https://steamcommunity.com/sharedfiles/filedetails/?id=3021610470
- General Guide 0.6 (mirror GamePretty): https://gamepretty.com/holocure-save-the-fans-general-guide-v0-6/
- Gacha Guide (1.000 coin/roll, banner, G. Rank, farming awal): https://techraptor.net/gaming/guides/holocure-gacha-guide
- Tears (7 karakter / 15 outfit, per banner): https://gamertweak.com/get-use-tears-holocure/
- Meta progression diskusi Steam (shop, fandom rank): https://steamcommunity.com/app/2420510/discussions/0/3807279259132781368/
- Fandom guide (rank, syarat, bonus): https://www.gamezebo.com/walkthroughs/holocure-fandom/
- Fandom list 0.6 (harga unlock 2.000, tabel rank): https://samurai-gamers.com/holocure/fandom-list/
- Mematikan Fandom via refund + EXP per clear: https://commonsensegamer.com/holocure-how-to-turn-off-fandom/
- Checklist 100% (201 achievement, Fandom EXP, armory): https://steamcommunity.com/sharedfiles/filedetails/?id=3027192975
- 100% Achievements guide (Holo House, casino, tower, worker): https://steamcommunity.com/sharedfiles/filedetails/?id=3023862734
- Sistem & harga shop (total upgrade 0.5, refund, tab Others): https://en.namu.wiki/w/HoloCure/%EC%8B%9C%EC%8A%A4%ED%85%9C
- Pohon menu & tab upgrade (Survivors-likes): https://survivorslikes.com/aesthetic-tags/anime/
- Fishing guide (minigame ritme, combo, Sand, rod): https://thegamer.com/holocure-save-the-fans-fishing-guide-walkthrough/
- Unlock Holo House & aktivitas: https://gamertweak.com/unlock-holo-house-holocure/
- Holo House guide: https://www.gamezebo.com/walkthroughs/holocure-holo-house/
- Tukar Sand 1:1: https://gamerblurb.com/articles/holocure-how-to-exchange-sand
- Fan Letters (50.000 coin, drop, 82 jenis): https://www.siliconera.com/what-are-fan-letters-in-holocure-and-how-to-get-them/
- Fan Letters (detail drop & item casino): https://Gamerant.com/holocure-fan-letters-details-obtain-how-get/
- Update 0.7 & perluasan Holo House: https://www.siliconera.com/holocure-update-0-7-expands-the-holohouse-mode/
- Preview Siliconera (banner 3–5, pity, modifier shop, Holo House): https://www.siliconera.com/preview-holocure-is-worth-playing-even-if-new-to-hololive/
- Review Bullet Haven (meta, gacha, Holo House): https://www.bullethaven.com/review/holocure-save-the-fans
- Review GameFAQs 0.7 (47 karakter, support item, Holo House/casino/tower): https://gamefaqs.gamespot.com/pc/407452-holocure-save-the-fans/reviews/177331
