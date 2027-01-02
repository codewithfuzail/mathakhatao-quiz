/* মাথা খাটাও কুইজ — অফলাইন সার্ভিস ওয়ার্কার */
var CACHE = "matha-khatao-v6";
var ASSETS = [
  "./",
  "./index.html",
  "./nsi-prostuti.html",
  "./dudok-prostuti.html",
  "./bcs-prostuti.html",
  "./bank-prostuti.html",
  "./primary-prostuti.html",
  "./bangla-dhadha.html",
  "./sadharon-ggan-quiz.html",
  "./biggan-quiz.html",
  "./khela-quiz.html",
  "./about.html",
  "./privacy.html",
  "./contact.html",
  "./manifest.json",
  "./assets/icon.svg",
  "./assets/og-image.jpg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith(".apk.b64")) return;

  /* পেজ: আগে নেটওয়ার্ক, না পেলে ওই পেজেরই ক্যাশ। প্রতিটি পেজ নিজের URL-এ ক্যাশ হয়,
     তাই BCS পেজ হোমপেজের ক্যাশ মুছে ফেলতে পারে না। */
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(e.request, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(e.request, { ignoreSearch: true }).then(function (cached) {
          if (cached) return cached;
          /* হোমপেজে ফিরলে হোমপেজই; অন্য পেজ ক্যাশে না থাকলে হোমপেজ দেখাও */
          return caches.match("./index.html");
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(function (cached) {
      if (cached) return cached;
      return fetch(e.request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(e.request, copy); });
        }
        return res;
      });
    })
  );
});
