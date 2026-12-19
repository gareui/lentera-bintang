# Riset HoloCure — UI/UX, Readability, Audio Feedback & Sentimen Pemain
### Untuk Lentera Bintang (orisinal; HoloCure hanya referensi prinsip, bukan ditiru aset/IP-nya)

- Tanggal riset: 20 Des 2026 (WIB)
- Metode: `browser.search` + `browser.open` (Steam Community, wiki Fandom, review Game8/Rice Digital/Bullet Haven, agregator sentimen Steam, Survivors-likes List, patch notes Steam) + `social.search` (Instagram/Facebook/Threads).
- Batasan jujur:
  - Pencarian Reddit langsung (`site:reddit.com … visual clutter`) **tidak memberi hasil**; sentimen Reddit tidak diklaim dari sumber itu. Keluhan/pujian di bawah bertumpu pada Steam/discussion, review, dan agregator review Steam.
  - X/Twitter publik tidak terbaca langsung; yang ada hanya ringkasan carousel Facebook atas postingan X developer soal update 0.8/QoL. Itu diperlakukan sebagai laporan sekunder, bukan kutipan X terverifikasi.
  - YouTube: yang terverifikasi adalah embed/trailer dan review tertulis yang merujuk video, bukan analisis komentar YouTube.
  - **Hitstop**: tidak ditemukan bukti eksplisit HoloCure memakai hitstop sebagai fitur bernama. Jangan mengklaimnya. Yang terbukti: screen shake (toggle), portrait shake saat kena damage, screen-darkening pada sebagian Special, invulnerability singkat setelah level-up, dan input delay anti-salah-pilih saat level-up.

---

## 1. HUD layout — semua status penting di tepi atas, tengah layar untuk bermain

Temuan:
- XP bar membentang di atas layar; level di kanan atas. Di kiri atas: portrait karakter, 6 slot weapon + 6 slot item di samping/bawahnya, ikon skill + bar Special di bawah portrait. Kanan atas dekat level: koin terkumpul dan jumlah musuh dikalahkan. Timer selalu tampil (mode + waktu berjalan), buff tampil di bawah layar.
  - Sumber: Survivors-likes List (UI Walkthrough) https://survivorslikes.com/game-mode-tags/ignorable-tutorial/ ; wiki HUD https://holocure.fandom.com/wiki/HUD
- Review independen menggambarkan susunan yang sama: bar XP biru di atas, inventory + HP bar (angka current/max) di kiri atas, timer di tengah tepat di bawah XP bar, 6+6 slot, lalu 3 slot Stamp dan bar Special setelah dibuka.
  - Sumber: https://gemsimov.com/holocure-save-the-fans-a-review/
- Evolusi HUD v0.5 menunjukkan arah perbaikan readability, bukan penambahan dekorasi: HP bar + angka dipindah ke samping portrait, portrait diperkecil separuh (ukuran penuh bisa dikembalikan di Settings), bar Special dibuat lebih ringkas, ikon inventory dibuat lebih jelas, portrait bergetar saat menerima damage.
  - Sumber: https://holocure.fandom.com/wiki/HUD
- Rice Digital memuji interface yang ditweak agar status karakter dan hal yang perlu diperhatikan mudah dilacak, dan game tidak terasa menyembunyikan informasi; discovery tetap ada tapi penjelasan mekanik tidak dibuat sengaja membingungkan.
  - Sumber: https://ricedigital.co.uk/holocure-major-update/

Pelajaran prinsip: HUD adalah *instrumen*, bukan panel. Satu bar progres global (XP) di tepi paling atas, identitas+HP+build di satu sudut, ekonomi/skor di sudut berlawanan, waktu di tengah-atas. Pemain tidak perlu memindai empat sudut untuk satu keputusan.

## 2. Readability & visual clutter — pujian terbesar sekaligus keluhan paling konsisten

Dua sisi yang sama-sama benar:
- Sisi positif: pixel art dinilai tetap terbaca di combat yang memenuhi layar; weapon/effect berbeda bentuk/warna sehingga proyektil satu weapon tidak tertukar dengan ledakan weapon lain meski ratusan musuh di layar. Bullet Haven memberi Visuals 8.5 dan menekankan distinctness itu.
  - Sumber: https://www.bullethaven.com/review/holocure-save-the-fans
- Sisi negatif: agregator sentimen Steam mencatat keluhan berulang soal visual clutter — terlalu banyak damage number, effect, dan particle overlay sampai karakter dan rintangan sulit dilihat dan pemain disorientasi.
  - Sumber: https://vaporlens.app/app/2420510/holo_cure_save_the_fans
- Game8 menyebut layar cenderung terlalu padat di fase akhir run, terutama setelah punya lebih dari beberapa weapon; contoh konkretnya deposit mineral Kaela yang sulit ditemukan di bawah musuh dan cahaya weapon sendiri meski sudah ada light ray penanda.
  - Sumber: https://game8.co/reviews/holocure/770
- Review Steam panjang juga mengeluh momen ketika banyak musuh menerjang + benda jatuh dari langit + proyektil ke segala arah terasa overwhelming di map difficulty tinggi, dan pickup range awal terasa buruk/menyebalkan.
  - Sumber: https://steamcommunity.com/id/ShadorinTheCommunistCat/recommended/2420510
- Satu review negatif-menengah bahkan menilai presentasi “sakit dilihat” meski mengakui kompleksitasnya; ini minoritas, tapi menunjukkan clutter bukan cuma soal selera — bagi sebagian pemain ia menghalangi engagement.
  - Sumber: https://gemsimov.com/holocure-save-the-fans-a-review/

Inti: readability HoloCure bukan karena layarnya sepi — layarnya *sengaja* ramai sebagai power fantasy. Yang menyelamatkannya adalah (a) siluet/warna effect yang berbeda per weapon, (b) opsi untuk meredam keramaian itu sendiri (lihat §3). Tanpa (b), keluhan clutter naik.

## 3. Damage numbers, attack opacity, VFX & screen shake — readability sebagai setting, bukan takdir

Ini temuan UX terpenting dari HoloCure untuk game mobile:

Setting Display yang terdokumentasi (tersedia di main menu dan pause menu):
- Resolution 720p/1080p, Fullscreen
- **Attack Opacity** (slider transparansi serangan pemain)
- **Damage Numbers** (on/off)
- **Visual Effects** (on/off)
- **Screen Shake** (on/off)
- HUD Portrait, HUD HP bar, HUD HP number
- Show Mini HP (di atas pemain), Hide HP if full
- Show Skill Radius, Show Stamps
- Music Volume + Sound Volume slider terpisah
  - Sumber: https://survivorslikes.com/setting-tags/meme-game/ (daftar yang sama muncul di beberapa halaman Survivors-likes)
- Game8 secara eksplisit menunjuk attack opacity + toggle special effects sebagai alat resmi mengatasi layar padat.
  - Sumber: https://game8.co/reviews/holocure/770
- Di diskusi Steam soal performa, pemain melaporkan mematikan damage numbers + membuat weapon 50% transparan membantu; pemain lain memakai visual effects OFF demi clarity meski PC-nya kuat, shake off sebagai preferensi pribadi, dan mencatat damage numbers off membantu late-game.
  - Sumber: https://steamcommunity.com/app/2420510/discussions/0/3810661398181481761/
- FAQ lama juga menyarankan uncheck Damage Numbers + Visual Effects bila game melambat, termasuk saat spawn massal di stage akhir.
  - Sumber: https://samurai-gamers.com/holocure/frequently-asked-questions-faqs-4/

Artinya damage number di HoloCure berfungsi ganda: feedback kepuasan *dan* beban visual/performa. Solusi developer bukan menghapusnya, tapi memberi pemain kendali granular: angka, opacity serangan sendiri, VFX, shake, bahkan elemen HUD satu per satu.

Catatan adaptasi: di mobile, default harus sudah terbaca di layar kecil; setting adalah katup pengaman, bukan alasan default yang berantakan.

## 4. Telegraph — bahaya dibaca dari bentuk di lantai + perubahan layar, bukan dari teks

- Boss spawn dan serangan besar ditandai lingkaran merah besar di lantai; pemain harus keluar dari lingkaran itu. Contoh: Halloween Bae (spawn + backflip, diikuti spiral bullet), A-chan (spawn shockwave dengan warning sign besar), Spiderchama (red circle sebelum spawn di sekitar pemain).
  - Sumber: https://holocure.fandom.com/wiki/Halloween_Bae ; https://holocure.fandom.com/wiki/A-chan ; https://gamertweak.com/unlock-stage-3-holocure/
- A-chan juga menggelapkan layar sebelum serangan danmaku besar (ring bullet berputar / stream menyapu searah jarum jam) — perubahan pencahayaan global sebagai sinyal fase bahaya.
  - Sumber: https://holocure.fandom.com/wiki/A-chan
- Atomic SSRB memakai countdown 30 detik; di bawah 10 detik tanda merah muncul di seluruh layar sebelum ledakan damage besar yang tidak terhindarkan — telegraph berupa eskalasi UI global, bukan cuma marker lokal.
  - Sumber: https://samurai-gamers.com/holocure/stage-2-holo-office-walkthrough-and-guide/
- Boss awal “smol Ame” melompat dan ground-pound; yang didodge adalah bayangannya saat airborne — shadow sebagai telegraph posisi jatuh.
  - Sumber: https://ricedigital.co.uk/holocure-major-update/
- Guide boss merangkum polanya: boss men-layer pola ter-telegraph di atas swarm; momen sebelum pola adalah saat commit ke satu sisi, bukan saat bereaksi. Mini-boss tiap ±2 menit, boss utama tiap ±10 menit (timer tetap, bisa diantisipasi).
  - Sumber: https://antewise.com/holocure/boss-guide/ (sumber sekunder; timing disebut belum terverifikasi penuh di halamannya sendiri)
- Kelemahan telegraph yang tercatat: serangan api Mikodanye bisa tertukar dengan weapon pemain sendiri; guide membedakannya hanya dari warna lava yang lebih gelap dan memperingatkan jangan sampai tertukar. Ini contoh kegagalan readability: bahaya musuh memakai bahasa visual yang mirip serangan pemain.
  - Sumber: https://samurai-gamers.com/holocure/stage-2-holo-office-walkthrough-and-guide/
- Penanda drop penting memakai bahasa yang konsisten: Anvil dan Holozon Box ditunjukkan panah putih besar yang sama.
  - Sumber: https://holocure.fandom.com/wiki/Anvil

Prinsip: satu warna/bentuk khusus untuk “bahaya di lantai” (merah), satu penanda khusus untuk “drop penting” (panah putih), dan eskalasi global (gelap/merah layar) untuk serangan yang mengubah aturan sesaat. Teks hampir tidak dipakai untuk bahaya real-time.

## 5. Level-up UI — 4 pilihan, konteks build di kiri, alat anti-RNG yang terlihat

- Saat level-up: artwork + nama + stat karakter di kiri, pilihan 4 opsi weapon/item/skill/stat, side menu untuk melihat collab yang mungkin, tombol Reroll dan Eliminate. Skill karakter ditandai bintang di layar level-up; weapon ber-enchantment tampil dengan teks biru + bonus stat acaknya ditampilkan.
  - Sumber: https://survivorslikes.com/setting-tags/meme-game/ ; https://holocure.fandom.com/wiki/Character?veaction=edit&section=12 ; https://holocure.fandom.com/wiki/Anvil
- Reroll mengacak ulang pilihan; Eliminate menghapus satu opsi dari pool level-up selama run itu (sekali per level-up, tidak mengganti pilihan saat itu juga — beda dari reroll). Keduanya dibuka/diupgrade di shop, maksimum 10 kali per run. Eliminate mengubah semua pilihan jadi merah sebagai mode konfirmasi visual.
  - Sumber: https://steamcommunity.com/sharedfiles/filedetails/?id=3021610470 ; https://arucoppu.pages.dev/posts/holocure-eliminate-explained/
- Review 0.7 mencatat tambahan QoL pilihan: support item sebelum battle (Quick Dash i-frame disebut QoL terbaik), menghapus opsi, *hold* item untuk level-up berikutnya, dan reroll penuh.
  - Sumber: https://gamefaqs.gamespot.com/pc/407452-holocure-save-the-fans/reviews/177331
- Dua detail anti-frustrasi kecil tapi penting dari changelog lama: invulnerability singkat setelah level-up, dan input delay tambahan saat level-up agar pemain tidak sengaja memilih terlalu cepat.
  - Sumber: https://www.scribd.com/document/604052629/undefined (salinan changelog; perlakukan sebagai sekunder)
- Layar turunan memakai bahasa yang sama: Anvil menampilkan semua weapon/item (yang maxed di-grey-out); Collab menampilkan 6 weapon dan yang bisa di-collab *glow/shiny*; Super Collab menampilkan weapon+item dan yang bisa fusion glow; Stamp menampilkan stamp yang diambil di kiri + deskripsi di bawah-tengah, lalu pilih slot/tukar/jual.
  - Sumber: https://survivorslikes.com/setting-tags/meme-game/ ; https://holocure.fandom.com/wiki/Collab
- Keluhan terkait: pemain sering harus membuka wiki eksternal untuk memahami kombinasi collab dan fungsi item — indikasi dependensi data eksternal untuk keputusan dasar, diperberat grind material.
  - Sumber: https://vaporlens.app/app/2420510/holo_cure_save_the_fans

Pelajaran: kartu pilihan saja tidak cukup; yang membuat level-up terasa adil adalah (1) konteks build selalu terlihat, (2) penanda visual kategori (bintang=skill karakter, biru=enchanted, glow=bisa fusion, abu=maxed, merah=mode eliminate), (3) alat koreksi RNG (reroll/eliminate/hold) yang jumlahnya terlihat, (4) perlindungan dari salah tap dan dari mati tepat setelah memilih.

## 6. Menu flow & “seamless” — polish dipuji, kedalaman menu bisa terasa maximalist

Alur menu terdokumentasi:
- Play → Character Select → (Outfit Select bila ada) → Mode Select (Stage/Endless/Time) → Stage Select (+ Food)
- HoloHouse → Character Select
- Shop → Character Gacha → Banner Selection (1–10 roll) → Tears Menu (beli outfit/karakter langsung) → Buy Upgrades → Armory (collection), Leaderboard, Achievements (general + per karakter), Fandoms
- Settings, Credits, Quit
  - Sumber: https://survivorslikes.com/game-mode-tags/ignorable-tutorial/
- Shop upgrades dibagi 3 kelompok yang jelas: Enhancements (membuka sistem: Special Attack, Growth, Reroll, Eliminate, Stamps, Enchantments, Fandom), Stat Upgrades (HP/ATK/Speed/Crit/Pickup/Haste/Regen/Defense/dst.), Others (modifier: weapon/item limit, ban collab/super item, hardcore, refund all). Semua upgrade bisa di-refund; koin gacha tidak.
  - Sumber: https://survivorslikes.com/setting-tags/meme-game/
- Character select menampilkan efek starting weapon, Special (setelah dibuka), dan base stat — tapi nilai stat di layar select tidak menunjukkan bonus duplikat/shop; bonus itu baru terlihat di pause menu in-game. Ini inkonsistensi informasi kecil yang tercatat di wiki.
  - Sumber: https://holocure.fandom.com/wiki/Character?veaction=edit&section=12
- Pujian polish menu/presentasi sangat kuat: dibandingkan Vampire Survivors, pixel art HoloCure dinilai well-scaled tanpa artifacting, animasi excellent, menu VS terasa amateurish/DOS-like; review Steam menyebut karakter, kostum, map, dan menu “perfect, no notes”.
  - Sumber: https://ricedigital.co.uk/holocure-major-update/ ; https://steamcommunity.com/id/ShadorinTheCommunistCat/recommended/2420510
- Sisi sebaliknya: HoloCure disebut maximalist dibanding VS yang minimalis; interplay banyak menu dan “investment pots” bisa terasa berlebihan bagi sebagian pemain, dan power fantasy-nya slower burn.
  - Sumber: https://tomeraider.com/2023/08/21/this-vampire-survivors-like-has-catgirls-is-brilliant-and-costs-nothing/
- Update 0.7 mencatat “several menus revamped”, Preparation Screen untuk Food, random select di character select, dan action button baru — menu terus dirapikan seiring sistem bertambah.
  - Sumber: https://steamcommunity.com/games/2420510/announcements/detail/6351858803517947961
- Laporan sekunder soal update 0.8 (dari postingan X developer via Facebook): 9 karakter baru, rework karakter lama, janji tidak ada nerf karakter existing, dan QoL cursor size setting. Reaksi komunitas yang diringkas: cemas soal nerf, antusias roster/QoL.
  - Sumber: https://www.facebook.com/groups/vtuberrabbitholeposting/permalink/2237091127095206/

Soal “seamless UI tanpa border berat”: bukti tertulis tidak memakai istilah itu untuk HoloCure. Yang bisa disimpulkan dengan aman: kesan seamless datang dari konsistensi bahasa visual (ikon jelas, glow/grey-out/merah sebagai status, portrait+stat selalu di kiri pada layar keputusan) dan scaling pixel yang bersih — bukan dari menghilangkan semua panel. HoloCure justru punya banyak layar; yang membuatnya tidak terasa berat adalah tiap layar punya satu tugas dan status terbaca dari warna/glow, bukan dari membaca paragraf.

## 7. Ikon & kartu — status dikomunikasikan warna/glow, bukan teks panjang

- Ikon inventory dibuat lebih jelas pada v0.5; slot 6 weapon + 6 item tetap di HUD sehingga build terbaca sekilas tanpa membuka pause.
  - Sumber: https://holocure.fandom.com/wiki/HUD
- Kode warna/status yang berulang: bintang = skill karakter, teks biru = enchanted, shiny/glow = bisa collab/super collab, grey-out = maxed/tidak bisa dipilih, merah = mode eliminate / bahaya lantai, panah putih besar = drop penting, light ray = deposit/drop yang harus ditemukan.
  - Sumber: §4–§5 di atas.
- XP drop berupa “play button”/panah dengan warna berbeda menurut nilai XP; koin dan food punya bentuk drop sendiri.
  - Sumber: https://survivorslikes.com/setting-tags/meme-game/ ; https://gemsimov.com/holocure-save-the-fans-a-review/
- Kelemahan ikon yang tersirat dari keluhan wiki-eksternal: ikon+nama saja tidak mengajarkan resep fusion; pemain tetap butuh tabel collab. HoloCure mengimbanginya sebagian dengan side menu collab di level-up dan daftar collab yang sudah dibuka di pause, tapi belum sepenuhnya self-contained.
  - Sumber: https://vaporlens.app/app/2420510/holo_cure_save_the_fans ; https://survivorslikes.com/game-mode-tags/ignorable-tutorial/

## 8. Screen shake / flash / feedback kena & menyerang

Yang terbukti:
- Screen shake ada dan bisa dimatikan di Settings (preferensi + clarity + performa).
  - Sumber: https://survivorslikes.com/setting-tags/meme-game/
- Portrait HUD bergetar saat pemain menerima damage (v0.5) — feedback kerusakan dipindah juga ke HUD, berguna saat karakter tertutup effect.
  - Sumber: https://holocure.fandom.com/wiki/HUD
- Sebagian Special menggelapkan layar selama durasinya (mis. bentuk Eldritch Haato; invulnerability Okayu dikaitkan pemain dengan fase layar gelap) — flash/darken sebagai penanda “mode spesial aktif”, bukan sekadar dekorasi.
  - Sumber: https://holocure.fandom.com/wiki/Akai_Haato ; https://steamcommunity.com/app/2420510/discussions/0/604151850481001776/
- Stack penuh pada skill tertentu memicu bunyi unik sebagai penanda siap (Coexistence Haato) — audio cue untuk state yang tidak selalu terlihat.
  - Sumber: https://holocure.fandom.com/wiki/Akai_Haato
- Special Attack meter di kiri atas berubah jadi “Ready”; pemain menekan tombol khusus. Cooldown bisa dikurangi item/shop agar pemain tidak menimbun Special terlalu lama.
  - Sumber: https://gamertweak.com/use-special-attacks-holocure/ ; https://www.thegamer.com/holocure-best-items/
- Tidak ditemukan bukti eksplisit soal hitstop, hit-flash musuh per pukulan, atau damage vignette sebagai sistem bernama. Untuk Lentera, itu ruang desain orisinal — jangan dipresentasikan sebagai “meniru HoloCure”.

## 9. Musik & SFX feedback — identitas audio sekuat visualnya, repetisi adalah biayanya

Pujian:
- Game8: musik remix terasa menempel di kepala, tiap stage punya tema sendiri, BGM menu enak didengarkan sambil idle; SFX punya punchiness pas — terasa memukul tapi tidak sehektik game action hardcore.
  - Sumber: https://game8.co/reviews/holocure/770
- Bullet Haven: Audio 9/10, soundtrack remix Eufrik disebut outstanding dan jadi identitas audio; lagu disebut banger yang mengangkat aksi, bukan sekadar background kompeten.
  - Sumber: https://www.bullethaven.com/review/holocure-save-the-fans
- Steam review: sound design spot on — soundtrack bagus, weapon sounds menyenangkan, auditory feedback bagus, musik/suara cocok dengan art style; pemain sengaja menyalakan lagi musiknya.
  - Sumber: https://steamcommunity.com/id/ShadorinTheCommunistCat/recommended/2420510
- Gaming Cypher: SFX memberi audio cue untuk mengenali apa yang terjadi, sehingga pemain berinteraksi juga lewat pendengaran, bukan cuma kontrol.
  - Sumber: https://gamingcypher.com/holocure-save-the-fans-review-for-steam/
- Metacritic user review: UI punya charm, musik remix dinilai 10/10 oleh reviewer itu, sebagian track lebih disukai dari versi aslinya.
  - Sumber: https://www.metacritic.com/game/holocure-save-the-fans/

Keluhan/batas:
- Satu track per stage selama run ±20 menit terasa repetitif setelah pengulangan; musik default dinilai agak keras dan menenggelamkan SFX yang sebenarnya rapi.
  - Sumber: https://gemsimov.com/holocure-save-the-fans-a-review/
- Review Steam lain: pixel art + musik enak, tapi replay stage yang sama 2–3 jam membuat loop musik repetitif.
  - Sumber: https://steamcommunity.com/id/Jerrydactyl/recommended/2420510/
- Agregator review mencatat keluhan kurangnya variasi musik + run panjang membuat game terasa stale; pemain 100% completion menyarankan istirahat dan mematikan musik sesekali.
  - Sumber: https://gamebrain.co/game/holocure-save-the-fans-2023 ; https://www.steamcozy.com/games/holocure-save-the-fans.html
- Stamp yang memberi bunyi trumpet pada serangan (tanpa manfaat lain) disebut sebagai contoh humor audio yang disukai — SFX sebagai karakter, bukan cuma feedback.
  - Sumber: https://tomeraider.com/2023/08/21/this-vampire-survivors-like-has-catgirls-is-brilliant-and-costs-nothing/

Prinsip: musik per stage memberi identitas tempat; SFX weapon yang berbeda-beda memberi informasi build tanpa melihat; volume musik/SFX terpisah wajib. Risiko: satu loop panjang tanpa variasi intensitas akan dimatikan pemain — dan saat musik mati, SFX cue harus tetap cukup.

## 10. Sentimen pemain — angka, pujian, keluhan

Angka (hati-hati: sumber agregator berbeda tanggal/metode):
- Steam rating ±99% positif; Bullet Haven menyebut 39.000+ review, Game8/Rice menyebut posisi chart Steam sangat tinggi saat rilis Steam. TrueGG (data 8 Des 2026 menurut halamannya): 98,2% positif dari 564 review 180 hari terakhir oleh pemain 10+ jam, dekat dengan overall Steam ±99%.
  - Sumber: https://www.bullethaven.com/review/holocure-save-the-fans ; https://truegg.app/en/game/2420510/holocure-save-the-fans/
- VaporLens memberi sentimen 90% positif dengan daftar keluhan terstruktur (metode berbeda dari % Steam mentah — jangan dicampur sebagai satu angka).
  - Sumber: https://vaporlens.app/app/2420510/holo_cure_save_the_fans

Pujian yang berulang:
1. Gratis tanpa microtransaction, konten/polish/replayability melampaui banyak game berbayar genre sama; duplikat gacha tidak terbuang (naik rank/stat), mata uang hanya in-game.
   - https://www.bullethaven.com/review/holocure-save-the-fans ; https://ricedigital.co.uk/holocure-save-the-fans-review/
2. Tiap karakter benar-benar beda: weapon unik + 3 skill + Special, bukan sekadar stat/starting weapon; build variety besar.
   - https://game8.co/reviews/holocure/770 ; https://steamcommunity.com/id/ShadorinTheCommunistCat/recommended/2420510
3. Polish presentasi/menu/animasi di atas Vampire Survivors; interface tidak menyembunyikan informasi.
   - https://ricedigital.co.uk/holocure-major-update/
4. Musik/SFX (§9) dan rasa “passion project” — detail referensi, charm UI.
   - https://www.metacritic.com/game/holocure-save-the-fans/
5. Run 20 menit + boss penutup terasa lebih pas/closure dibanding 30 menit + Death tak terkalahkan.
   - https://ricedigital.co.uk/holocure-major-update/
6. Sosial publik (Instagram/Facebook): klip podcast memuji game “really well done”, reel promosi menyebutnya lebih baik dari Vampire Survivors; sentimen update 0.8 positif dengan kecemasan nerf.
   - https://www.instagram.com/reel/DEufzM0M6kx/ ; https://www.instagram.com/reel/DYYszjfgt6l/ ; https://www.facebook.com/groups/vtuberrabbitholeposting/permalink/2237091127095206/

Keluhan yang berulang:
1. **Grind/completion**: 100% dan achievement menuntut grind ekstrem (jam per karakter, fishing, dll.); gacha unlock terasa grindy; early-game grind + movement speed lambat disebut friction. GameBrain mencatat grinding sebagai mention negatif terbanyak (507) berbanding gameplay positif (633) pada sampelnya.
   - https://vaporlens.app/app/2420510/holo_cure_save_the_fans ; https://gamebrain.co/game/holocure-save-the-fans-2023 ; https://bestof.games:443/en/games-like/holocure-save-the-fans
2. **Grind yang terasa tidak membuat lebih kuat**: diskusi Steam panas soal 40 jam grind, upgrade mahal yang terasa tidak berdampak, Fandom/gacha duplikat hanya memberi rank kecil; pembela menjawab itu soal patience/skill dan upgrade mahal itu opsional/convenience. Perdebatan ini sendiri adalah data: sebagian pemain merasakan kurva kuasa meta terlalu datar.
   - https://steamcommunity.com/app/2420510/discussions/0/575995207062950380/?ctp=3
3. **Balance**: karakter tertentu terasa jauh lebih kuat/lemah (power imbalance diakui bahkan oleh penggemar; sebagian Super Collab overpowered dan mengurangi build variety); nerf greed/Marine+Greed Stamp menunjukkan ekonomi coin bisa jebol oleh combo tertentu.
   - https://www.resetera.com/threads/holocure-a-free-hololive-fan-game-heavily-inspired-by-vampire-survivors-magic-survival-new-update-now-on-steam.600510/ ; https://www.bullethaven.com/review/holocure-save-the-fans ; https://gamefaqs.gamespot.com/pc/407452-holocure-save-the-fans/reviews/177331
4. **Difficulty spike**: Tower of Pain/Suffer dan difficulty umum dinilai berlebihan oleh sebagian; TrueGG mencatat difficulty + grind lebih sering disebut negatif dibanding saat launch, terutama pemain 20–100 jam.
   - https://vaporlens.app/app/2420510/holo_cure_save_the_fans ; https://truegg.app/en/game/2420510/holocure-save-the-fans/
5. **Minigame/HoloHouse**: fishing/farming/rhythm/Jump King-like/casino dinilai filler/tidak menyenangkan oleh sebagian; gambling/gacha element ditolak sebagian pemain meski tanpa uang asli.
   - https://vaporlens.app/app/2420510/holo_cure_save_the_fans ; https://bestof.games:443/en/games-like/holocure-save-the-fans
6. **Performa**: slowdown/lag/stutter/crash saat musuh banyak atau speed tinggi; CPU single-core disebut batas; damage numbers/VFX off membantu.
   - https://vaporlens.app/app/2420510/holo_cure_save_the_fans ; https://steamcommunity.com/app/2420510/discussions/0/3810661398181481761/
7. **Readability/clutter + wiki eksternal** (§2, §5): dua keluhan UX yang paling bisa dicegah sejak desain.
8. **Repetisi**: loop terasa samey setelah banyak jam; musik satu track/stage ikut stale (§9). TrueGG: boring/repetitive 9% review negatif, difficulty 8%, grind 8% pada sampelnya.
   - https://truegg.app/en/game/2420510/holo_cure-save-the-fans/
9. **Update lambat/tidak terjadwal**: negative review terbaru paling sering menyebut updates/developers; proyek passion satu tim kecil dengan jadwal tidak komersial.
   - https://truegg.app/en/game/2420510/holo_cure-save-the-fans/ ; https://playbound.club/games/holocure

QoL yang terbukti dihargai/ditambahkan: attack opacity/VFX/damage-number/shake toggles, reroll/eliminate/hold, Quick Dash i-frame, Gambler's Tears (duplikat → mata uang untuk memilih karakter yang diinginkan), refund upgrade, controller dual-stick + strafe, cursor size (0.8, laporan sekunder), invuln + input delay setelah level-up, preparation screen.
- https://huorn.com/holocure-sept-9-update-what-we-know-so-far ; https://gamefaqs.gamespot.com/pc/407452-holocure-save-the-fans/reviews/177331

---

## 11. Rekomendasi adaptasi orisinal untuk Lentera Bintang (mobile, landscape)

Konteks Lentera yang harus dihormati: loop gerak/auto-fire/koleksi gem/level-up 1-dari-3, 6 hero dengan kit berbeda, Forge menggabungkan dua skill max, 3 dunia 6/7/8 menit, identitas Gerhana Amber, sprite mini-pixel gelap, menu painterly, teks di layar seminimal mungkin (nama/angka kunci/ikon/tombol aksi; detail saat tap), karakter selalu terlihat, satu fungsi per menu, X untuk keluar popup. Rekomendasi di bawah adalah prinsip orisinal, bukan meniru aset/nama HoloCure.

### HUD & readability
1. **Satu bar XP tipis di tepi atas penuh** (tanpa panel), level sebagai angka kecil di ujung kanan bar; timer tengah-atas kecil; HP menempel pada portrait mini kiri-atas + mini-HP di atas karakter. Koin/kill cukup ikon+angka kanan-atas. Build (aktif/pasif) sebagai ikon kecil satu baris di bawah portrait — bukan kartu berborder.
2. **Default mobile harus lebih sepi dari HoloCure PC**: damage number hanya untuk crit/kill/angka besar secara default (atau agregat per musuh), bukan tiap hit. Sediakan setting: Damage Numbers (Off/Crit saja/Semua), Attack Opacity slider, VFX (Rendah/Penuh), Screen Shake (Off/Kecil/Penuh), Mini HP on/off. Setting bisa dibuka dari pause tanpa keluar run.
3. **Bahasa bahaya tunggal**: semua telegraph musuh memakai satu keluarga visual Lentera (mis. retakan coral/merah gerhana di lantai yang mengisi dari tengah) yang *tidak pernah* dipakai serangan hero. Serangan hero memakai warna hero/amber-mint. Jangan ulangi kesalahan “lava musuh mirip weapon pemain”.
4. **Penanda drop penting konsisten**: gem besar/Forge/anvil-equivalent memakai berkas cahaya vertikal + panah tepi layar bila di luar pandangan; drop biasa tanpa penanda. Satu penanda = satu arti.
5. **Karakter tidak boleh hilang**: outline/rim-light lentera + lingkaran kaki kontras selalu di atas effect lantai; saat kerumunan padat, effect hero otomatis sedikit transparan (dynamic opacity) sebelum pemain harus mengubah setting.

### Level-up & kartu
6. **Pertahankan 3 kartu besar** (lebih cocok jempol daripada 4 ala PC), tapi tambahkan konteks HoloCure: strip build saat ini di sisi/atas kartu, penanda status tanpa teks panjang — glow amber = bisa Forge, ikon bintang kecil = skill khas hero, abu = max, angka level pip di ikon. Detail teks hanya setelah tap-tahan/ikon info, sesuai aturan teks Klein.
7. **Alat anti-RNG terlihat**: Reroll (ikon dadu + sisa), Banish/Eliminate (mode merah sekali per level-up), dan Hold/Simpan satu kartu untuk level-up berikutnya bila memungkinkan. Jumlah sisa selalu tampil sebagai angka kecil; jangan sembunyikan di shop.
8. **Anti-salah-tap**: jeda input ±250–400ms saat kartu muncul + kartu tidak langsung terpilih oleh tap yang sama dengan tap gem/joystick; setelah memilih, invulnerability singkat + gelombang kecil mendorong musuh agar pemain tidak mati saat kembali bergerak.
9. **Resep Forge self-contained**: saat dua skill max bisa digabung, kartu Forge menampilkan dua ikon bahan → ikon hasil dengan glow; pause/level-up punya tombol ikon untuk melihat pasangan Forge yang *sudah* bisa dibuat dari build saat ini. Target: pemain tidak perlu wiki/chat untuk keputusan dasar.

### Menu flow seamless
10. **Satu layar satu tugas, transisi tanpa panel berat**: hub Main/Karakter/Toko/Koleksi/Pengaturan tetap; dari Main maksimal 2 tap ke gameplay (Main → pilih dunia/hero terakhir dipakai → mulai). Ingat pilihan terakhir. Karakter/portrait selalu terlihat di layar keputusan, bukan tertutup daftar teks.
11. **Status dari warna/glow, bukan border**: terpilih = glow amber + skala sedikit naik; terkunci = siluet + ikon gembok + harga; max = pip penuh; baru = titik mint. Hindari border tebal seragam di semua kartu — border hanya untuk fokus/terpilih.
12. **Info jujur di character select**: angka yang ditampilkan harus angka final termasuk bonus rank/equipment (hindari inkonsistensi HoloCure yang baru benar di pause).

### Feedback, audio, sentimen
13. **Feedback berlapis tapi hemat**: hit-flash musuh 1 frame + knockback kecil untuk melee, angka crit membesar, portrait/HP bergetar saat kena damage besar, vignette coral tipis hanya saat HP rendah/kena hit besar, shake hanya untuk ultimate/boss slam (bukan tiap ledakan). Hitstop sangat singkat (30–50ms) hanya untuk kill elite/ultimate — ini usulan orisinal Lentera, bukan klaim HoloCure.
14. **Ultimate sebagai perubahan layar**: gelapkan tepi layar + banner nama singkat + bunyi khas hero; selama ultimate, telegraph musuh tetap di atas lapisan gelap agar tidak mengorbankan readability demi spektakel.
15. **Audio cue = informasi**: tiap hero/weapon punya timbre SFX berbeda; bunyi unik saat ultimate Ready, saat Forge tersedia, saat boss telegraph mulai, dan saat HP kritis (sekali, tidak berulang mengganggu). Musik per dunia dengan 2 lapisan intensitas (tenang → ramai saat swarm/boss) agar loop 6–8 menit tidak stale; slider Musik/SFX terpisah; default musik tidak menenggelamkan SFX.
16. **Grind yang terasa naik**: duplikat hero/rank harus memberi perubahan terasa (bukan hanya +1% tak terlihat) atau mata uang penebus untuk memilih hero yang diinginkan (prinsip Gambler's Tears, bentuk orisinal); upgrade meta awal murah dan berdampak, yang mahal bersifat convenience/kosmetik. Tampilkan “kekuatan naik” secara konkret setelah upgrade (angka sebelum→sesudah).
17. **Balance anti-meta-tunggal**: Forge/super-combo terkuat tidak boleh membuat pilihan lain terasa salah; bila satu combo ekonomi/coin jebol, nerf combo-nya secara transparan di catatan versi, bukan diam-diam. Janji “tidak nerf hero” ala laporan 0.8 menarik sentimen, tapi untuk Lentera lebih aman menjanjikan “hero lemah di-buff dulu”.
18. **Performa adalah UX**: target crowd test di HP landscape; bila FPS turun, yang dikurangi otomatis adalah partikel/damage number, bukan kecepatan musuh/karakter. Slowdown yang mengubah rasa gerak adalah keluhan HoloCure yang paling mudah dihindari sejak awal.

---

## 12. Daftar sumber (URL verbatim dari hasil pencarian/pembukaan)

- https://vaporlens.app/app/2420510/holo_cure_save_the_fans
- https://truegg.app/en/game/2420510/holocure-save-the-fans/
- https://gamebrain.co/game/holocure-save-the-fans-2023
- https://bestof.games:443/en/games-like/holocure-save-the-fans
- https://www.steamcozy.com/games/holocure-save-the-fans.html
- https://steamcommunity.com/id/ShadorinTheCommunistCat/recommended/2420510
- https://steamcommunity.com/id/EXesient/recommended/2420510/
- https://steamcommunity.com/id/Jerrydactyl/recommended/2420510/
- https://steamcommunity.com/app/2420510/discussions/0/575995207062950380/?ctp=3
- https://steamcommunity.com/app/2420510/discussions/0/3810661398181481761/
- https://steamcommunity.com/app/2420510/discussions/0/604151850481001776/
- https://steamcommunity.com/sharedfiles/filedetails/?id=3021610470
- https://steamcommunity.com/games/2420510/announcements/detail/6351858803517947961
- https://holocure.fandom.com/wiki/HUD
- https://holocure.fandom.com/wiki/Anvil
- https://holocure.fandom.com/wiki/Collab
- https://holocure.fandom.com/wiki/Character?veaction=edit&section=12
- https://holocure.fandom.com/wiki/Halloween_Bae
- https://holocure.fandom.com/wiki/A-chan
- https://holocure.fandom.com/wiki/Akai_Haato
- https://survivorslikes.com/game-mode-tags/ignorable-tutorial/
- https://survivorslikes.com/setting-tags/meme-game/
- https://game8.co/reviews/holocure/770
- https://ricedigital.co.uk/holocure-major-update/
- https://ricedigital.co.uk/holocure-save-the-fans-review/
- https://www.bullethaven.com/review/holocure-save-the-fans
- https://gamingcypher.com/holocure-save-the-fans-review-for-steam/
- https://gemsimov.com/holocure-save-the-fans-a-review/
- https://tomeraider.com/2023/08/21/this-vampire-survivors-like-has-catgirls-is-brilliant-and-costs-nothing/
- https://www.metacritic.com/game/holocure-save-the-fans/
- https://gamefaqs.gamespot.com/pc/407452-holocure-save-the-fans/reviews/177331
- https://www.resetera.com/threads/holocure-a-free-hololive-fan-game-heavily-inspired-by-vampire-survivors-magic-survival-new-update-now-on-steam.600510/
- https://samurai-gamers.com/holocure/stage-2-holo-office-walkthrough-and-guide/
- https://samurai-gamers.com/holocure/frequently-asked-questions-faqs-4/
- https://gamertweak.com/unlock-stage-3-holocure/
- https://gamertweak.com/use-special-attacks-holocure/
- https://arucoppu.pages.dev/posts/holocure-eliminate-explained/
- https://antewise.com/holocure/boss-guide/
- https://huorn.com/holocure-sept-9-update-what-we-know-so-far
- https://www.thegamer.com/holocure-best-items/
- https://playbound.club/games/holocure
- https://www.facebook.com/groups/vtuberrabbitholeposting/permalink/2237091127095206/
- https://www.instagram.com/reel/DEufzM0M6kx/
- https://www.instagram.com/reel/DYYszjfgt6l/
