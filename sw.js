import { flagUrl, states } from "./js/quiz.js";

const cachePrefix = `us-states:${self.registration.scope}:`;
const cacheName = `${cachePrefix}v2`;
const shellFiles = [
  "./index.html",
  "./styles.css",
  "./manifest.json",
  "./js/main.js",
  "./js/quiz.js",
  "./js/suggestions.js",
  "./icons/favicon.ico",
  "./icons/favicon-16x16.png",
  "./icons/favicon-32x32.png",
  "./icons/apple-touch-icon.png",
  "./icons/android-chrome-192x192.png",
  "./icons/android-chrome-512x512.png",
  "./icons/android-chrome-192x192-maskable.png",
  "./icons/android-chrome-512x512-maskable.png",
];
const assetUrls = new Set([...shellFiles, ...states.map(flagUrl)]
  .map(path => new URL(path, self.registration.scope).href));
const indexUrl = new URL("./index.html", self.registration.scope).href;

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assetUrls].map(url => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const page = request.mode === "navigate" &&
    (url.origin + url.pathname === self.registration.scope || url.origin + url.pathname === indexUrl);
  if (!page && !assetUrls.has(request.url)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(page ? indexUrl : request)) ?? fetch(request);
  })());
});
