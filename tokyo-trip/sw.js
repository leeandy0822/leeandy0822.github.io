/* Cache-first shell + spot photos. Relative paths keep scope correct on /repo/ Pages. */
const CACHE = "tokyo-trip-shell-v3";
const PRECACHE = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./manifest.json",
  "./data/checklist.json",
  "./js/data.js",
  "./js/shell.js",
  "./js/plan.js",
  "./js/itinerary.js",
  "./js/food.js",
  "./js/checklist-transit.js",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./images/spots/akihabara.jpg",
  "./images/spots/nihonbashi.jpg",
  "./images/spots/tokyo-station.jpg",
  "./images/spots/enoshima.jpg",
  "./images/spots/hideout-sauna.jpg",
  "./images/spots/ueno.jpg",
  "./images/spots/sensoji.jpg",
  "./images/spots/meiji-jingu.jpg",
  "./images/spots/yoyogi-park.jpg",
  "./images/spots/omotesando.jpg",
  "./images/spots/shibuya-sky.jpg",
  "./images/spots/shibuya.jpg",
  "./images/spots/teamlab-planets.jpg",
  "./images/spots/odaiba.jpg",
  "./images/spots/shinjuku-gyoen.jpg",
  "./images/spots/shinjuku.jpg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(
        PRECACHE.map(function (url) {
          return cache.add(url).catch(function () {
            /* skip missing asset; do not fail whole install */
          });
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) {
            return k !== CACHE;
          })
          .map(function (k) {
            return caches.delete(k);
          })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      const network = fetch(event.request)
        .then(function (res) {
          if (res && res.ok && (res.type === "basic" || res.type === "cors")) {
            const clone = res.clone();
            caches.open(CACHE).then(function (cache) {
              cache.put(event.request, clone);
            });
          }
          return res;
        })
        .catch(function () {
          return cached;
        });
      return cached || network;
    })
  );
});
