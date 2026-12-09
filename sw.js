// Lưu sẵn giao diện app để mở được cả khi mất mạng (dữ liệu từ vựng lưu riêng trong máy)
const CACHE = "lexi-v9";
const FILES = ["./", "index.html", "toeic950.json", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  "fonts/fraunces-600.woff2", "fonts/fraunces-italic-400.woff2", "fonts/bevietnam-400.woff2",
  "fonts/bevietnam-500.woff2", "fonts/bevietnam-600.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

// Giao diện: lấy bản mới nhất từ mạng, mất mạng thì dùng bản đã lưu
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match("index.html")))
  );
});
