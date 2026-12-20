/* Lentera Bintang v35 — service worker PWA.
   Strategi: index.html network-first (versi baru tidak terkunci cache
   lama; offline jatuh ke salinan terakhir), aset sendiri
   (assets-own/, icons/, vendor/, manifest) cache-first dengan cache
   berversi. Path relatif terhadap scope SW, jadi benar di subpath
   GitHub Pages (/lentera-bintang/) maupun root. */
"use strict";
const CACHE = "lentera-bintang-v35";
const PRECACHE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "vendor/phaser.min.js?v=5.2",
  "assets-own/boss-padang.webp?v=27",
  "assets-own/boss-rawa.webp?v=27",
  "assets-own/boss-reruntuhan.webp?v=27",
  "assets-own/boss-puncak.webp?v=27",
  "assets-own/enemy-brute.webp?v=27",
  "assets-own/enemy-charger.webp?v=27",
  "assets-own/enemy-cultist.webp?v=27",
  "assets-own/enemy-husk.webp?v=27",
  "assets-own/enemy-leech.webp?v=27",
  "assets-own/enemy-shade.webp?v=27",
  "assets-own/enemy-spitter.webp?v=27",
  "assets-own/enemy-splitter.webp?v=27",
  "assets-own/enemy-sprinter.webp?v=27",
  "assets-own/enemy-summoner.webp?v=27",
  "assets-own/enemy-warden.webp?v=27",
  "assets-own/hero-arsitek.webp?v=27",
  "assets-own/hero-ksatria.webp?v=27",
  "assets-own/hero-pemburu.webp?v=27",
  "assets-own/hero-penjaga.webp?v=27",
  "assets-own/hero-peramal.webp?v=27",
  "assets-own/hero-penyanyi.webp?v=27",
  "assets-own/hero-tabib.webp?v=27",
  "assets-own/icons-aktif.webp?v=27",
  "assets-own/icons-combine.webp?v=27",
  "assets-own/icons-pasif.webp?v=27",
  "assets-own/icons-senjata-ultimate.webp?v=27",
  "assets-own/icons-slot.webp?v=27",
  "assets-own/portrait-6-hero.webp?v=27",
  "assets-own/portrait-peramal.webp?v=27",
  "assets-own/proj-vfx.webp?v=27",
  "assets-own/props.webp?v=27",
  "assets-own/tekstur-padang-gerhana.webp?v=27",
  "assets-own/tekstur-rawa-kabut.webp?v=27",
  "assets-own/tekstur-reruntuhan-lentera.webp?v=27",
  "assets-own/tekstur-puncak-gerhana.webp?v=27",
  "assets-own/title-poster.jpg?v=27"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(PRECACHE))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys
      .filter(k => k.startsWith("lentera-bintang-") && k !== CACHE)
      .map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;
  const isIndex = req.mode === "navigate" ||
    path.endsWith("/") || path.endsWith("/index.html");
  if (isIndex) {
    /* network-first: selalu coba versi terbaru, simpan salinannya,
       offline pakai salinan terakhir (abaikan query ?v=..). */
    e.respondWith(fetch(req).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put("index.html", copy));
      }
      return res;
    }).catch(() => caches.match("index.html", {ignoreSearch: true})));
    return;
  }
  const own = /\/(assets-own|icons|vendor)\//.test(path) ||
    path.endsWith("/manifest.webmanifest");
  if (own) {
    /* cache-first aset sendiri; URL persis (termasuk ?v=) jadi kunci,
       versi baru = SW baru + cache baru, yang lama dibuang activate. */
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    })));
  }
});
