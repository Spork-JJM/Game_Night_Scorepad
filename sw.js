// Keeps the scoreboard working offline. Fetches fresh copies when online.
const CACHE = "scoreboard-v10";
const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./js/lib.js",
  "./js/games/any.js",
  "./js/games/bidwhist.js",
  "./js/games/bridge.js",
  "./js/games/canasta.js",
  "./js/games/casino.js",
  "./js/games/contract.js",
  "./js/games/crazyeights.js",
  "./js/games/dutchblitz.js",
  "./js/games/euchre.js",
  "./js/games/fivecrowns.js",
  "./js/games/fivehundred.js",
  "./js/games/gin.js",
  "./js/games/golf.js",
  "./js/games/handfoot.js",
  "./js/games/hearts.js",
  "./js/games/kingscorner.js",
  "./js/games/millebornes.js",
  "./js/games/nertz.js",
  "./js/games/ohhell.js",
  "./js/games/phase10.js",
  "./js/games/pinochle.js",
  "./js/games/pitch.js",
  "./js/games/president.js",
  "./js/games/quiddler.js",
  "./js/games/racko.js",
  "./js/games/rook.js",
  "./js/games/rounds.js",
  "./js/games/rummy.js",
  "./js/games/rummy500.js",
  "./js/games/scopa.js",
  "./js/games/sheepshead.js",
  "./js/games/skipbo.js",
  "./js/games/skyjo.js",
  "./js/games/spades.js",
  "./js/games/spite.js",
  "./js/games/spoons.js",
  "./js/games/thirtyone.js",
  "./js/games/uno.js",
  "./js/games/whist.js",
  "./js/app.js"
];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html"))));
});
