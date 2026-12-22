/* মাথা খাটাও কুইজ — অফলাইন সার্ভিস ওয়ার্কার */
var CACHE = "matha-khatao-v3";
var ASSETS = [
  "./",
  "./index.html",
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
  if (url.pathname.endsWith(".apk.b64")) return; /* APK ডাউনলোড সবসময় নেটওয়ার্ক থেকে */ /* বাইরের অনুরোধ (ফন্ট ইত্যাদি) সরাসরি যাক */

  /* পেজের জন্য: আগে নেটওয়ার্ক (নতুন সংস্করণ পেতে), না পেলে ক্যাশ (অফলাইন) */
  if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put("./index.html", copy); });
        return res;
      }).catch(function () {
        return caches.match("./index.html");
      })
    );
    return;
  }

  /* বাকি ফাইলের জন্য: আগে ক্যাশ, না থাকলে নেটওয়ার্ক */
  e.respondWith(
    caches.match(e.request).then(function (cached) {
      if (cached) return cached;
      return fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(e.request, copy); });
        return res;
      });
    })
  );
});
