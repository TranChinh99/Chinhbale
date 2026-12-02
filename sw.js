// Service worker: cho phép mở app khi không có mạng + bấm thông báo để mở app
const V = "rt900-v5";
const FILES = ["./","index.html","style.css","app.js","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png",
  "data/grammar.js","data/listening.js","data/speaking-writing.js","data/books.js","data/toeic.js","data/toeic2.js","data/toeic3.js","data/grammar2.js","data/grammar3.js","data/grammar-ex1.js","data/grammar-ex2.js","data/grammar-ex3.js","data/grammar-ex4.js","data/grammar-ex5.js","data/writing-samples.js","data/roadmap.js","data/vocab-part7.txt","data/vocab-3000.txt",
  "data/vocab-basic.txt","data/vocab-toeic-a.txt","data/vocab-toeic-b.txt"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Mạng trước (để luôn có bản mới), mất mạng thì dùng bản đã lưu
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(ca => ca.put(e.request, c)); return r; }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = e.notification.data?.url || "./";
  e.waitUntil(clients.matchAll({type: "window"}).then(ws => { for (const w of ws) if ("focus" in w) { w.navigate(url); return w.focus(); } return clients.openWindow(url); }));
});
