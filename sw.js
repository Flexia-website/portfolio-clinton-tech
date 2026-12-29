// offline cache. Own files: network first, so updates show at once. Versioned CDN files: cache first.
const NAME = "ct-portfolio-v1";
const CORE = [
  "./", "./image/mark-small.png",
  "./js/characters/faceted.js",
  "./js/characters/female-body-shapes.js",
  "./js/characters/lp-parts.js",
  "./js/core/adult-gate.js",
  "./js/core/furniture-interactions.js",
  "./js/core/npcs.js",
  "./js/core/quality.js",
  "./js/core/thirdperson.js",
  "./js/places/lagosflat/interior.js",
  "./js/places/lagosflat/meta.js",
  "./js/places/pleasurepark/world.js",
  "./js/ride.js",
  "./js/route.js",
  "./js/scroll-fx.js",
  "./js/vehicles/chiron3d.js",
];
const CDN = ["cdn.jsdelivr.net", "cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"];
self.addEventListener("install", e => e.waitUntil(
  caches.open(NAME).then(c => Promise.allSettled(CORE.map(u => c.add(new Request(u, { cache: "reload" }))))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("ct-portfolio-") && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const keep = async (request, response) => {
  if (response.status === 200) await (await caches.open(NAME)).put(request, response.clone()).catch(() => {});
  return response;
};
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || req.headers.has("range")) return;   // video streams go straight to the network
  if (url.origin === location.origin) {
    e.respondWith(fetch(req.url, { cache: "no-cache" }).then(r => keep(req, r)).catch(async () =>
      (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true })) || Response.error()));
  } else if (CDN.includes(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => keep(req, r))));
  }
});
