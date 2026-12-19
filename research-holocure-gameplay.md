# Riset HoloCure — Gameplay & Build untuk Lentera Bintang

> Tanggal riset: 20 Desember 2026 (WIB). Fokus: **mekanik saja** sebagai referensi desain.
> Lentera Bintang harus tetap orisinal: jangan salin aset, nama karakter/senjata/item, teks, musik, atau identitas visual HoloCure/Hololive.
> Angka di bawah adalah angka HoloCure versi publik yang ditemukan di wiki/panduan (umumnya 0.6–0.7); beberapa panduan lama bisa berbeda dari patch terbaru. Pakai sebagai patokan rasa/pacing, bukan untuk disalin mentah.

## 1. Snapshot: kenapa HoloCure terasa lebih dalam dari survivors-like biasa

- HoloCure adalah fan game gratis KayAnimate/Kay Yu, rilis itch.io 2022 lalu Steam 2023, terinspirasi Vampire Survivors dan Magic Survival; versi 0.7 punya 47 karakter yang bisa dimainkan.
- Inti yang membedakannya bukan sekadar “auto-attack + gerak”, melainkan **lapisan keputusan build yang saling mengunci**:
  1. senjata utama unik per karakter yang bisa **Awakened**,
  2. 3 skill pasif unik per karakter,
  3. Special/ultimate bermeter cooldown,
  4. senjata umum yang bisa digabung jadi **Collab**, lalu **Super Collab**,
  5. item pasif terpisah dari senjata,
  6. **Stamps** khusus senjata utama,
  7. **Anvil** untuk upgrade terarah + enchant + enhance,
  8. kotak hadiah boss yang bisa ditolak,
  9. reroll / eliminate / hold di layar level-up,
  10. meta-progression (shop, unlock, fandom, gacha karakter tanpa uang asli) yang membuka sistem secara bertahap.
- Akibatnya satu run punya tujuan jangka pendek (bertahan menit ini), menengah (kejar pasangan collab / max senjata utama), dan panjang (unlock item/senjata/karakter berikutnya). Build yang sama terasa beda di karakter lain karena senjata utama + skill + Special mengubah nilai item yang sama.

Sumber: Steam, Wikipedia, review GameFAQs 0.7 (URL di §14).

## 2. Loop menit-ke-menit (Stage Mode 20 menit)

Pola kasar satu stage normal:

| Fase | Waktu | Yang terjadi | Keputusan pemain |
|---|---:|---|---|
| Pembuka | 0:00–2:00 | Musuh lambat, sedikit, tipe dasar. Level-up cepat di awal. | Ambil fondasi: senjata kedua / item XP / pickup / speed. Jangan isi slot asal-asalan. |
| Pengenalan variasi | 2:00–6:00 | Mini-boss pertama ~2:00, lalu tiap ~2 menit; tipe musuh baru masuk bertahap (cepat, tanky, formasi, charger, peledak/ranged di stage lanjut). | Mulai arahkan build: pasangan collab apa, item defensif apa, apakah senjata utama dikejar ke Awakened. |
| Tekanan naik | 6:00–10:00 | Kepadatan dan HP musuh naik; formasi dari satu sisi memaksa pindah posisi; drop anvil/stamp mulai terasa nilainya. | Selesaikan 1–2 senjata ke level tinggi; simpan Special untuk mini-boss/kerumunan, bukan musuh biasa. |
| Boss tengah | 10:00 | Boss utama pertama. Di beberapa stage musuh lama dibersihkan saat boss final spawn; boss punya pola telegraf (laser, ground pound, danmaku, charge). | Ujian build: DPS boss + mobilitas. Hadiah: EXP besar + kotak boss. |
| Mid-late | 10:00–17:00 | Tipe musuh lebih cepat/tanky, siege/formasi, mini-boss lebih keras. Slot senjata/item mulai penuh; pilihan level-up bergeser ke upgrade & stat. | Kejar collab pertama; eliminate pilihan pengganggu; enchant senjata yang akan digabung. |
| Pra-final | 17:00–20:00 | Mini-boss keras (~17:30 di Stage 1), kerumunan padat. | Rapikan build, cari heal, jangan ambil risiko demi XP jauh. |
| Final | 20:00 | Boss final spawn; mengalahkannya menyelesaikan stage dan membuka stage berikutnya. Jika terlalu lama, musuh terus menguat (sekitar 22:00+ makin berat; 30:00 musuh endless-wall muncul juga). | Bunuh boss sambil kiting; jangan kehilangan posisi boss. |

Catatan penting:

- **Timer adalah struktur**, bukan sekadar skor. Pemain hafal “10 menit boss, 20 menit final”, sehingga bisa merencanakan build mundur dari tenggat itu.
- Level yang wajar untuk final Stage 1 disebut pemain sekitar ±50; level 35 terasa kurang. Artinya kurva XP dirancang agar pemain yang rajin memungut gem dan mengambil item XP mencapai puluhan level dalam 20 menit — level-up adalah denyut utama game, bukan kejadian langka.
- Setelah semua slot penuh dan max, pilihan berubah jadi **stat-up** (ATK, SPD, HP, haste, crit, pickup, dll.) sehingga level-up tidak pernah jadi hadiah kosong.

## 3. Spawn pacing & gelombang

- Spawn bukan keran acak murni: tiap stage punya **jadwal tipe musuh per menit**. Contoh Stage 1 (data 0.6): musuh dasar 0:00, varian lebih tanky 0:30, tipe baru ~3:00, musuh cepat 11:00–14:00, tipe sangat tanky 12:00–14:00 dan 14:00–16:00, siege sekitar 16:25.
- Variasi tekanan datang dari empat tuas, bukan hanya jumlah:
  1. **Kepadatan** (spawn rate naik),
  2. **Stat** (HP/ATK/SPD musuh naik per fase/stage),
  3. **Perilaku** (charger, peledak, ranged, shield, formasi garis/lingkaran, musuh yang mengejar cepat),
  4. **Arah** (gelombang dari satu sisi memaksa pemain bergerak tegak lurus, bukan berputar santai).
- Ada upgrade meta **Marketing** yang menambah spawn rate musuh per level. Kedengarannya negatif, tetapi pemain sengaja memaksimalkannya: lebih banyak musuh = lebih banyak XP, koin, dan peluang drop anvil/stamp. Ini pelajaran besar: **kepadatan adalah sumber daya**, bukan hanya ancaman.
- Item risiko **Halu** menaikkan spawn + stat musuh (HP/ATK/SPD) per level, ditukar bonus koin per kill di akhir run. Pemain farming memakainya dengan sadar; pemain yang belum kuat bisa mati karenanya. Risiko dipilih pemain, bukan dipaksakan game.
- Boss/mini-boss dijatuhkan **di atas** kerumunan yang sedang berjalan (kecuali beberapa boss final yang membersihkan musuh lama lalu membawa pasukan pendampingnya sendiri). Jadi ujian boss adalah “pola boss + manajemen kerumunan”, bukan duel kosong.

## 4. Elite / mini-boss / boss timing

- Mini-boss: kira-kira tiap 2 menit, tetapi jadwal persisnya per stage tidak selalu rata. Stage 1 contohnya: 2:00, 4:00, 6:00, 8:00, lalu 13:00, 15:00 (dua sekaligus), 17:30. HP-nya melonjak dari ratusan di awal menjadi >10.000 menjelang final; EXP hadiahnya juga besar (ratusan → ribuan).
- Boss utama: **10:00** (tengah) dan **20:00** (final). Di Hard, boss final normal bergeser ke 10:00 dan boss Hard khusus muncul 20:00 — jadi Hard bukan cuma “stat +x%”, tetapi susunan bossnya berubah.
- Boss punya pola yang bisa dibaca: lingkaran merah penanda spawn/serangan, laser horizontal, bayangan ground-pound yang mengejar, aliran/ring peluru danmaku, charge cepat, fase enrage saat HP rendah (lebih cepat, peluru lebih banyak). Boss kebal efek instant-KO.
- Hadiah boss konsisten: **EXP besar + Holozon Box** (kotak hadiah, lihat §10). Mini-boss memberi EXP besar dan peluang drop bagus. Jadi elite adalah “suntikan progres” yang terjadwal — pemain berani mengambil risiko karena hadiahnya jelas.
- Kelemahan yang disebut pemain: boss yang tertinggal di luar layar tidak selalu mengejar/teleport ke pemain, sehingga bisa “hilang” dan harus dicari lagi sambil kerumunan menguat. Untuk mobile, ini harus dihindari: beri penanda arah boss selalu.

## 5. XP & level-up choices: reroll / eliminate / hold (bukan lock bebas)

- Musuh menjatuhkan gem EXP segitiga; warna/ukuran berubah mengikuti nilai, dan gem bisa bergabung nilainya. Bar EXP di atas layar; naik level membuka pilihan **4 opsi**.
- Opsi bisa berupa: senjata baru/upgrade senjata, item baru/upgrade item, skill karakter, stat-up, atau consumable. Empat opsi (bukan tiga) penting karena pool-nya besar: senjata + item + skill + stat bersaing dalam satu layar.
- **Reroll**: acak ulang 4 opsi. Jumlahnya terbatas per run, ditambah lewat shop meta (panduan 0.6: maks 10 reroll dan 10 eliminate; reroll bisa dipakai beberapa kali dalam satu layar).
- **Eliminate**: buang satu opsi dari pool **selama run ini** (sekali per layar level-up). Ini alat membentuk build paling kuat: pemain berpengalaman menghabiskan eliminate untuk membuang senjata/item yang tidak sesuai rencana, sehingga opsi berikutnya makin terarah. Eliminate bukan “skip”, melainkan investasi permanen dalam run.
- **Hold** (0.7): opsi yang bagus tapi belum dibutuhkan bisa ditahan untuk level-up berikutnya. Ini jawaban HoloCure untuk “lock”: bukan mengunci bebas tanpa batas, melainkan menunda satu opsi agar tidak hilang. Di sumber yang ditemukan tidak ada fitur lock tanpa batas; yang ada reroll + eliminate + hold.
- Pemain juga bisa **membatasi pool** dari luar run: customize armory untuk menonaktifkan senjata/item tertentu (panduan build menyarankan menyisakan ±10 senjata dan 10 item), serta mengatur batas jumlah slot senjata/item. Build solo-weapon bahkan sengaja memakai weapon limit kecil + eliminate semua senjata lain agar stamp Solo maksimal.
- Pelajaran desain: RNG terasa adil karena pemain punya **tiga lapis kendali** — sebelum run (pool), saat pilihan muncul (reroll/hold), dan sepanjang run (eliminate). Tanpa itu, pool besar akan terasa seperti judi.

## 6. Weapon level, Collab & Super Collab

- Slot senjata: **6 total** (1 senjata utama karakter + 5 senjata umum). Slot item terpisah: **6**.
- Senjata umum naik sampai **level 7 (max)**. Senjata utama juga level 7, tetapi level terakhirnya adalah **Awakened** (lihat §8), dan senjata utama tidak bisa digabung.
- **Collab**: gabungkan **dua senjata umum max level** yang pasangan resepnya cocok, memakai **Golden Anvil**. Hasilnya satu senjata baru yang lebih kuat dan hanya memakai **1 slot** (slot lain bebas). Golden Anvil hanya bisa muncul jika pemain punya pasangan max yang bisa digabung; peluang drop-nya naik seiring menit berjalan, dan hanya satu yang ada pada satu waktu.
- Keputusan collab bersifat mengunci: satu senjata hanya bisa dipakai untuk satu collab. Memilih pasangan A menutup pasangan B dan jalur Super Collab-nya. Inilah “conundrum” build yang membuat run terasa direncanakan, bukan sekadar menumpuk angka.
- **Super Collab**: gabungkan **satu Collab + satu item max level** tertentu memakai **Golden Hammer**. Golden Hammer baru berpeluang muncul jika pemain level ≥50 atau sudah membuat ≥3 collab. Jadi Super Collab adalah hadiah late-game untuk pemain yang leveling cepat / sudah menyelesaikan beberapa collab, bukan sesuatu yang dikejar sejak menit pertama.
- Karena collab membebaskan slot, urutan optimal sering: max-kan dua senjata → collab → isi slot kosong dengan senjata baru → ulangi. Build akhir bisa berisi beberapa collab + senjata utama Awakened.
- Resep collab tidak ditampilkan sebagai daftar wajib hafal di awal; pemain menemukannya lewat armory/eksperimen/panduan. Untuk game mobile kasual, resep harus jauh lebih terbaca (lihat §13).

## 7. Items & limit

- Item pasif: **6 slot**, terpisah dari senjata. Kebanyakan max level 3, sebagian level 5, sedikit yang level 1 saja. Item naik level lewat pilihan level-up, anvil, atau kotak boss.
- Jika slot item penuh, item baru berhenti muncul; yang muncul hanya upgrade item yang sudah dimiliki (lalu stat-up). Ini mencegah layar pilihan dipenuhi barang yang tidak bisa diambil.
- Jenis efek item sangat beragam dan banyak yang **bersyarat/berisiko**, bukan sekadar +ATK:
  - ekonomi/XP: +EXP gain, +pickup range, +ukuran serangan,
  - bertahan: shield yang beregenerasi, negasi hit berkala, revive, heal saat memungut makanan, damage ditunda,
  - ofensif bersyarat: crit naik saat Special belum siap, ATK naik tetapi Special lebih lambat, HP drain ditukar damage,
  - pengubah aturan: spawn lebih banyak tapi musuh lebih kuat (Halu), anvil lebih sering dan bisa dipakai dua kali, negasi debuff item lain.
- **Super Item**: versi lebih kuat dari item max, terutama dari kotak boss langka (5% kotak jadi super box); sejak 0.7 item yang sudah dimiliki juga bisa di-upgrade jadi versi super-nya. Ini memberi “jackpot” late-game tanpa menambah slot.
- Banyak item/senjata terkunci di balik achievement/stage/karakter tertentu. Pool awal kecil, lalu membesar seiring pemain belajar — kurva belajar dijaga oleh unlock, bukan tutorial panjang.
- Batas slot bisa **diturunkan sendiri** oleh pemain untuk tantangan/build khusus. Limit adalah alat ekspresi build, bukan hanya pembatas.

## 8. Special / ultimate & Awakened

- Setiap karakter punya **3 skill pasif unik** (naik level lewat pilihan) dan **1 Special** aktif. Special harus dibuka sekali di shop meta, lalu berlaku untuk semua karakter.
- Special bermeter/cooldown: umumnya **45–100 detik** per karakter (banyak di 60–90 detik; ada pengecualian sangat singkat untuk ganti form). Item dan upgrade shop bisa memotong cooldown (mis. sampai −40%, versi super −45% + charge tambahan); item lain justru menaikkan cooldown ditukar crit damage.
- Isi Special beragam: ledakan layar, invulnerable + heal, transformasi, slow time, summon, buff stat sementara, charge serangan yang bisa disimpan. Fungsinya bukan hanya damage: ia adalah **tombol panik / pembuka ruang / alat boss** yang keputusannya adalah “pakai sekarang atau simpan untuk gelombang berikutnya”.
- Karena cooldown panjang, pemain yang menimbun Special terlalu lama rugi; item pemotong cooldown juga berfungsi psikologis: membuat pemain berani memakainya.
- **Awakened**: senjata utama level 7 berubah bentuk/perilaku secara signifikan (bukan sekadar +damage): serangan tambahan, pola baru, efek on-hit. Ini memberi identitas karakter yang makin kuat di tengah run, dan alasan untuk menginvestasikan level ke senjata utama meski senjata umum/collab terlihat lebih menggiurkan.
- Stamps hanya memperkuat senjata utama, sehingga jalur “main weapon build” (Awakened + 3 stamps + item pendukung) adalah arketipe sah yang bersaing dengan jalur “banyak collab”.

## 9. Stamps & enchant

### Stamps (khusus senjata utama)

- Drop langka dari musuh (wiki: 1/780 per musuh; musuh perak tertentu dijamin menjatuhkan stamp), ditandai panah hijau di tepi layar.
- Maks **3 stamp terpasang** di senjata utama, tiap stamp bisa diperkuat sampai **level 3** dengan mengorbankan stamp lain yang ditemukan. Stamp yang dikonsumsi/dijual tidak muncul lagi selama run itu.
- Saat menemukan stamp, pemain memilih: pasang/tukar, korbankan untuk memperkuat yang terpasang, jual jadi koin, atau tinggalkan di tanah untuk diambil nanti.
- Efeknya mengubah perilaku senjata utama: +damage/crit/haste/ukuran, ledakan on-hit, slow/freeze, stun + hancurkan proyektil musuh, lifesteal, knockback, +proyektil, bonus saat diam, bonus per slot senjata kosong (Solo), debuff musuh, sampai stamp humor tanpa efek. Ada 22 stamp di 0.7.
- Karena drop-nya acak dan slotnya cuma 3, stamp adalah **adaptasi**, bukan rencana kaku: pemain menyesuaikan gaya main dengan stamp yang datang.

### Enchant (senjata umum/collab)

- Enchant diterapkan lewat anvil (sistemnya dibuka di shop), biayanya koin dalam run, hasilnya **acak** dan menggantikan enchant lama. Senjata utama tidak bisa di-enchant (itu wilayah stamps).
- Contoh enchant: Damage +15%, Size +15%, Cooldown −10%, HitRate +20% (senjata area tertentu), Crit Damage +10%, +knockback, +1 proyektil (senjata multishot). Bobot peluangnya beda; +1 proyektil dan knockback langka.
- Trik kedalaman: jika **kedua** senjata bahan collab sudah ber-enchant, hasil collab mewarisi **dua enchant**. Jadi urutan “enchant dulu, baru gabung” memberi keuntungan nyata dan membuat anvil sebelum collab terasa berharga.
- Senjata yang ditawarkan di layar level-up kadang sudah ber-enchant (teks biru), sehingga pilihan level-up pun bisa dinilai dari enchant-nya.

## 10. Anvil / enhance, food/heal, magnet, kotak hadiah

### Anvil

- Anvil biasa drop sangat langka (wiki: 1/1301 per musuh; item tertentu menaikkan peluangnya), ditandai panah putih di tepi layar, bisa ditinggal dan diambil lagi nanti.
- Anvil memberi **upgrade terarah**: pemain memilih sendiri senjata/item mana yang naik level — kebalikan dari RNG level-up. Sekali pakai lalu hilang (item khusus membuatnya bisa dipakai dua kali). Pemain boleh membatalkan dan meninggalkan anvil untuk nanti.
- Jika senjata sudah max, anvil bisa **Enhance**: +damage dasar kecil per rank, tanpa batas rank, tetapi berbayar koin yang naik per rank dan peluang sukses turun (100% → minimum 10%; gagal = koin hilang + anvil terpakai). Ini sink koin late-game dan sumber scaling tanpa batas yang sengaja dibuat tidak efisien.
- Anvil juga tempat enchant (§9). Jadi satu drop langka membuka tiga keputusan: level-up terarah, enchant acak, atau enhance berisiko.

### Food / heal

- Makanan drop dari musuh/kotak/peti: memulihkan **20% Max HP**. Ada juga makanan hasil masak meta yang dipilih sebelum run sebagai buff persiapan.
- Heal tidak melimpah; bertahan hidup lebih banyak datang dari item defensif, lifesteal, regen, shield, dan posisi. Makanan di tanah berfungsi sebagai “tabungan heal” yang bisa diambil saat dibutuhkan — pemain mengingat lokasinya.
- Peti item di peta (item crate) bisa dihancurkan untuk peluang EXP/koin, 1–3 makanan, stamp, atau bintang yang memotong cooldown Special ±30 detik.

### Magnet & pickup

- Pickup range adalah stat penting: gem EXP, koin, makanan semua harus dipungut dengan badan. Item pickup/ukuran membuat farming jauh lebih aman.
- “Magnet” sejati adalah **Rainbow EXP**: drop sangat langka (1/3000) yang menarik semua EXP dan koin di lapangan ke pemain. Kelangkaannya membuatnya jadi momen jackpot, bukan alat rutin.
- Karena gem tertinggal di area berbahaya, ada keputusan terus-menerus: masuk mengambil XP sekarang atau tinggalkan dan berputar kembali nanti. Gem yang menumpuk bisa memicu level-up beruntun saat magnet diambil.

### Kotak boss (Holozon Box)

- Boss menjatuhkan kotak berisi 1 senjata/item (baru atau upgrade) + koin; 9% jadi kotak triple (3 isi), 5% jadi super box (1 Super Item). Pemain boleh **menolak/membuang** isinya agar slot tidak terisi barang yang tidak diinginkan.
- Ini hadiah boss yang terasa seperti perayaan (animasi + musik) sekaligus tetap menghormati rencana build pemain.

## 11. Difficulty scaling & endgame endless

- Kesulitan naik lewat: stage berikutnya (multiplier koin lebih tinggi, rekomendasi upgrade shop lebih tinggi), varian Hard (musuh dan susunan boss berubah), Marketing (spawn lebih banyak), Halu (spawn + stat musuh), batas slot yang diturunkan, dan mode 1 HP (hardcore) untuk skor.
- Meta-progression membuat stage awal makin mudah seiring shop terisi; game mengimbanginya dengan stage/Hard yang menuntut upgrade tertentu. Pemain baru tidak langsung dilempar ke kepadatan endgame.
- **Endless Mode**: gelombang terus datang, stat musuh scaling seiring waktu; sekitar 25:00 rush makin intens, dan pada **30:00** musuh “dinding” (YAGOO) datang bergerombol tanpa henti dengan HP/ATK/SPD yang terus naik tiap menit. Ini soft-ending: bukan mustahil dibunuh satu-satu, tetapi akhirnya pemain pasti tumbang. Skor leaderboard dihitung dari performa run.
- Pelajaran: endless yang baik tetap punya **tenggat lunak** dan alasan berhenti (skor/koin), bukan scaling datar tanpa ujung. Pemain mengejar “tembus 30 menit” sebagai target yang jelas.
- Time Mode adalah varian terpisah: bunuh 4.000 musuh secepat mungkin dengan stat distandardisasi, tanpa collab/super item — membuktikan sistem yang sama bisa jadi mode kompetitif yang adil.

## 12. Arketipe build yang muncul (pelajaran, bukan untuk disalin)

1. **Collab rush**: kejar dua senjata max → collab → bebaskan slot → collab berikutnya → Super Collab late.
2. **Main weapon / solo**: batasi slot senjata, eliminate senjata lain, Awakened + stamps + item pendukung; senjata utama jadi seluruh build.
3. **Tank/heal**: shield, negasi hit, revive, heal dari makanan; menang dengan tidak mati, bukan DPS tertinggi. Build seperti ini bahkan bisa semi-AFK di stage awal jika sudah kuat.
4. **XP snowball**: item EXP + pickup + Marketing/Halu sejak awal; level lebih cepat → stat-up lebih awal → makin berani mengambil risiko. Item XP terasa wajib di banyak panduan karena level adalah mata uang segalanya.
5. **Special spam**: potong cooldown Special + item yang bersinergi dengan aktivasi Special.
6. **Farming ekonomi**: item koin + Halu + stamp greed; run dioptimalkan untuk meta-currency, bukan clear tercepat.
7. **Speed/mobility**: kecepatan gerak disebut pemain endless sebagai stat terpenting late-game untuk mengitari musuh dinding dan menghindari proyektil.

Kesamaan semua arketipe: ada **pengorbanan slot**. Enam slot senjata dan enam slot item tidak cukup untuk semuanya, sehingga identitas build lahir dari yang *tidak* diambil.

## 13. Rekomendasi adaptasi orisinal untuk Lentera Bintang (mobile, 6–8 menit)

Konteks Lentera Bintang saat ini (dari memori proyek): arena roguelite landscape, gerak joystick + senjata auto-fire (analog kanan untuk aim serangan dasar, bisa dimatikan), kumpulkan gem, level-up pilih 1 dari 3, 6 hero dengan kit/ultimate berbeda, build 5 aktif + 5 pasif, Forge menggabungkan dua skill max, 3 dunia berdurasi 6/7/8 menit, aksesori hanya dari equipment pra-run, upgrade dalam run tampil sebagai ikon HUD kecil. Rekomendasi di bawah menyesuaikan pelajaran HoloCure ke struktur itu — bukan menambah sistem baru yang menumpuk.

### 13.1 Kompres struktur 20 menit menjadi 6–8 menit

Usulan timeline untuk run 7 menit (skalakan ±1 menit untuk dunia 6/8 menit):

| Waktu | Kejadian | Fungsi |
|---:|---|---|
| 0:00–0:45 | Musuh dasar lambat, level-up pertama <30 detik | Pemain langsung paham loop: gerak → bunuh → gem → pilih |
| 0:45 | Tipe cepat pertama + formasi garis pertama | Ajarkan pindah posisi |
| 1:30 | Elite pertama (mini-boss kecil) | Hadiah jelas: gem besar + peti pilihan |
| 2:30 | Tipe ranged/peledak pertama; elite kedua | Tekanan jarak |
| 3:30 | **Boss tengah** (pola telegraf sederhana) | Ujian build + hadiah peti |
| 4:30 | Siege dari dua sisi; elite ketiga | Puncak kepadatan pertama |
| 5:30 | Gelombang tanky + elite keempat | Ujian DPS area |
| 6:30 | Peringatan boss final, heal drop terjamin | Napas terakhir, rapikan build |
| 7:00 | **Boss final** + pasukan pendamping | Penutup; kalahkan = clear, lalu opsi endless |

Prinsipnya meniru HoloCure: elite tiap ±60–90 detik, boss di tengah dan akhir, tipe musuh baru diperkenalkan satu-satu, dan timer memberi janji yang bisa dihafal pemain.

### 13.2 Level-up: pertahankan 3 pilihan, tambahkan kendali terbatas

- Layar ponsel landscape tidak muat 4 kartu besar + teks; **3 pilihan** Lentera Bintang sudah tepat. Kompensasi pool yang lebih kecil: pastikan 3 pilihan itu selalu berbeda kategori bila memungkinkan (mis. 1 senjata/aktif, 1 pasif, 1 stat/heal) agar tidak ada layar “tiga pilihan buruk”.
- Beri **reroll terbatas** (mis. 2 per run, +1 dari aksesori/meta) dan **eliminate terbatas** (mis. 2 per run) sebagai tombol ikon kecil di kartu — tanpa teks panjang, sesuai aturan UI Klein (nama, angka kunci, ikon, tombol aksi; detail saat tap).
- **Hold** versi sederhana: tombol “simpan” pada satu kartu, kartu itu muncul lagi di level-up berikutnya. Ini sangat membantu di run pendek karena satu pilihan bagus yang datang terlalu awal tidak hilang. Batasi 1 hold aktif.
- Tampilkan **pratinjau resep Forge** langsung di kartu: jika kartu adalah bahan pasangan skill yang sudah dimiliki, beri ikon rantai kecil. Di run 6–8 menit pemain tidak punya waktu menghafal resep; keterbacaan mengalahkan misteri.

### 13.3 Forge = Collab versi Lentera, buat lebih cepat tercapai

- HoloCure butuh dua senjata level 7 dari run 20 menit; Lentera Bintang hanya 6–8 menit, jadi bahan Forge harus max lebih cepat: misalnya skill aktif max level 5, dan pemain yang fokus bisa menyelesaikan Forge pertama sekitar **menit 3–4** (setelah boss tengah), Forge kedua menjelang final.
- Pertahankan aturan mengunci: satu skill hanya untuk satu Forge. Tampilkan pasangan alternatif sebagai ikon redup agar pemain sadar pengorbanannya.
- “Super” versi orisinal: Forge + pasif max tertentu membuka **Bentuk Gerhana** (nama contoh orisinal) hanya jika pemain sudah level tinggi atau punya 2 Forge — meniru gerbang late-game Golden Hammer tanpa menyalin namanya. Cukup satu per run agar terasa istimewa dan tidak membebani performa ponsel.
- Slot: 5 aktif + 5 pasif sudah lebih ramping dari 6+6 HoloCure dan cocok untuk layar ponsel. Forge membebaskan 1 slot aktif seperti collab; itu hadiah yang harus terasa.

### 13.4 Senjata utama hero: Awakened + “Segel Lentera” (stamps versi orisinal)

- Serangan dasar tiap hero naik level sampai **Terbangun** di level max: pola berubah nyata (mis. tebasan jadi gelombang, proyektil memantul, area lentera membesar), bukan hanya +damage. Ini memperkuat identitas 6 hero yang sudah ada.
- Tambahkan maksimal **2–3 segel** khusus serangan dasar, drop langka dari elite (bukan 1/780 dari musuh biasa — di run 7 menit drop sejarang itu tidak akan pernah terlihat). Elite menjamin 1 segel; pemain memilih pasang/tukar/korbankan untuk memperkuat. Efek segel mengubah perilaku: ledakan on-hit, slow, lifesteal kecil, +proyektil, bonus saat diam, bonus per slot aktif kosong.
- Karena segel datang dari elite terjadwal, pemain bisa merencanakan: “elite 2:30 memberi segel” — sama seperti kotak boss HoloCure memberi kepastian di tengah RNG.

### 13.5 Anvil versi orisinal: “Bengkel Bintang” sesekali, bukan drop 1/1301

- Di run pendek, drop 1/1301 tidak masuk akal. Ganti dengan **titik bengkel** yang muncul 2 kali per run di posisi acak tepi arena (panah penunjuk di tepi layar seperti HoloCure): pilih 1 upgrade terarah gratis, **atau** enchant acak berbayar koin run, **atau** enhance berisiko setelah max.
- Enchant sebelum Forge mewarisi dua enchant adalah trik kedalaman yang layak ditiru secara mekanik: beri tahu pemain lewat ikon kecil “enchant akan terbawa saat Forge”.
- Enhance tanpa batas dengan peluang sukses menurun cocok sebagai sink koin endless, bukan kebutuhan run normal. Di run 6–8 menit, enhance cukup jadi bonus kecil.

### 13.6 Special/ultimate: cooldown lebih pendek, keputusan lebih sering

- Cooldown 60–90 detik di run 20 menit berarti ±15–20 kali pakai. Untuk run 7 menit, targetkan ultimate siap tiap **35–50 detik** (tergantung hero), sehingga pemain memakainya 8–12 kali dan tidak menimbunnya.
- Beri cara memotong cooldown lewat pasif/segel, dan item bersyarat “crit naik selagi ultimate belum siap” untuk pemain yang suka menahan tombol.
- Bintang/pickup kecil yang memotong cooldown ultimate ±8 detik dari peti/elite memberi momen “pakai sekarang!” yang seru di ponsel.

### 13.7 Food, magnet, pickup: buat terbaca di layar kecil

- Heal drop: pulihkan ±20% Max HP, bentuk ikon besar dan berdenyut, tidak hilang cepat. Pemain boleh meninggalkannya sebagai tabungan.
- Magnet: jangan 1/3000. Beri magnet **terjadwal** setelah boss tengah dan sebelum boss final (atau dari elite tertentu), menarik semua gem — ini mencegah gem tertinggal jauh di arena landscape dan memberi ledakan level-up yang memuaskan.
- Pickup range dasar harus cukup besar untuk jempol/joystick; pasif pickup tetap berharga, tetapi pemain tidak boleh merasa wajib mengambilnya hanya agar gem terambil.
- Gem bergabung nilainya dan berubah warna/ukuran seperti HoloCure agar kerumunan gem tidak membebani performa dan mata.

### 13.8 Kesulitan & risiko pilihan pemain

- Tiru Marketing/Halu sebagai **mode risiko sukarela**: sebelum run, pemain bisa memilih “Gerhana Pekat” (+spawn, +stat musuh, +hadiah koin/gem) dalam 3 tingkat. Risiko yang dipilih terasa adil; risiko yang dipaksakan terasa curang.
- Dunia 6/7/8 menit yang sudah ada bisa dibedakan bukan hanya durasi: dunia lebih lama = tipe musuh dan pola boss lebih rumit + multiplier hadiah lebih tinggi, seperti stage HoloCure.
- Hard versi Lentera: susunan boss berubah (boss final muncul di tengah, boss khusus di akhir), bukan sekadar HP musuh +50%.

### 13.9 Endless setelah clear

- Setelah boss final kalah, tawarkan **Lanjut Tanpa Fajar** (nama contoh): gelombang scaling, tiap 60 detik stat musuh naik, dan pada menit +3 datang gerombolan “Penjaga Gerhana” yang makin cepat/kuat tiap menit sebagai dinding lunak. Skor dari waktu + kill.
- Enhance bengkel dan stat-up level-up menjadi scaling pemain di endless; tanpa itu endless cepat mentok.
- Beri target jelas: “Bertahan 3 menit setelah fajar” sebagai pencapaian, meniru target 30 menit HoloCure.

### 13.10 Yang jangan ditiru

- Jangan salin nama, resep pasangan, ikon, atau teks HoloCure/Hololive. Ambil struktur keputusannya, isi dengan identitas Gerhana Amber Lentera Bintang.
- Jangan tumpuk semua sistem sekaligus (pelajaran Kabut Terakhir): urutan prioritas untuk Lentera Bintang adalah (1) timeline elite/boss yang jelas, (2) reroll/eliminate/hold terbatas, (3) Forge terbaca + lebih cepat, (4) Terbangun + segel dari elite, (5) magnet terjadwal, baru (6) bengkel/enchant dan endless.
- Jangan buat drop sepenting anvil/stamp bergantung pada peluang 1/1000+ di run 7 menit; jadwalkan lewat elite/boss agar pemain ponsel merasakan sistemnya setiap run.
- Jangan penuhi layar: ikon HUD kecil untuk segel/enchant/upgrade run, detail hanya saat tap/pause, sesuai aturan teks Klein.

## 14. Sumber (URL)

- Steam — HoloCure - Save the Fans!: https://store.steampowered.com/app/2420510/HoloCure__Save_the_Fans/?snr=1_1056_4_1056_curatorfeaturedrecommendations&curator_clanid=44987374
- Wikipedia — HoloCure – Save the Fans!: https://en.wikipedia.org/wiki/HoloCure_%E2%80%93_Save_the_Fans!
- HoloCure Wiki (wiki.gg) — Stamp: https://holocure.wiki.gg/wiki/Stamp
- HoloCure Wiki (Fandom) — Stage: https://holocure.fandom.com/wiki/Stage
- HoloCure Wiki (Fandom) — Anvil: https://holocure.fandom.com/wiki/Anvil
- HoloCure Wiki (Fandom) — Holozon Box: https://holocure.fandom.com/wiki/Holozon_Box
- HoloCure Wiki (Fandom) — Halu: https://holocure.fandom.com/wiki/Halu
- Steam Community — General Guide to HoloCure 0.6: https://steamcommunity.com/sharedfiles/filedetails/?id=3021610470
- GameFAQs — review 0.7 (4 opsi level-up, hold, stamps, anvil): https://gamefaqs.gamespot.com/pc/407452-holocure-save-the-fans/reviews/177331
- GameFAQs — cheats/unlockables (collab level 7 + Golden Anvil, Super Collab level 50/3 collab): https://Gamefaqs.gamespot.com/pc/407452-holocure-save-the-fans/cheats
- Samurai Gamers — Stage 1 enemy list (jadwal mini-boss/boss): https://samurai-gamers.com/holocure/stage-1-grassy-plains-enemy-list/
- Siliconera — Stage 5 boss 10/20 menit: https://www.siliconera.com/how-to-beat-stage-5-and-unlock-the-owl-dagger-in-holocure/
- NamuWiki — HoloCure/System (food 20%, rainbow EXP magnet 1/3000, item crate, endless 30 menit): https://en.namu.wiki/w/HoloCure/%EC%8B%9C%EC%8A%A4%ED%85%9C
- Items list 0.7 (6 slot item + 6 slot senjata, level item): https://sunday-denyu-theater.com/en/2026/12/13/holocure-items-list/
- Special cooldown per karakter: https://www.touchtapplay.com/how-to-use-special-skills-in-holocure/
- Steam discussion — endless/YAGOO scaling: https://steamcommunity.com/app/2420510/discussions/0/3810661765912042194/
- Steam discussion — build Noel (customize pool, eliminate senjata, weapon limit): https://steamcommunity.com/app/2420510/discussions/0/4634862385195147720/
