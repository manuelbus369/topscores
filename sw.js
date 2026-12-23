// Bewaart de app zelf op de telefoon. De scores bewaart index.html.
const KAST = "topscores-app";
const APP = ["./", "manifest.webmanifest", "icoon-180.png", "icoon-512.png"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(KAST).then(k => k.addAll(APP)));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// Meteen de bewaarde app tonen en op de achtergrond verversen; een nieuwe versie zie je de keer erna.
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.endsWith("scores.json")) return;
  const sleutel = e.request.mode === "navigate" ? "./" : e.request;
  const vers = fetch(e.request).then(async r => {
    if (r.ok) await (await caches.open(KAST)).put(sleutel, r.clone());
    return r;
  });
  e.waitUntil(vers.catch(() => {}));
  e.respondWith(caches.match(sleutel).then(oud => oud || vers));
});
