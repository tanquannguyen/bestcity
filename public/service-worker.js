// Only public shell files belong here. Never store account pages, API data or sign-in URLs.
const CACHE = "bestcity-shell-v1";
const SHELL = ["/manifest.json", "/favicon.ico", "/home.svg", "/logo.svg", "/logo192.png", "/logo512.png"];
const isBundle = path => /^\/assets\/[a-z0-9._/-]+\.(?:js|css|svg|png|webp|jpe?g|woff2?|mp3|ogg|wasm)$/i.test(path);

function canStore(response) {
  return response.status === 200 && !response.redirected &&
    !response.headers.has("Content-Range") &&
    !/\b(?:no-store|private)\b/i.test(response.headers.get("Cache-Control") || "") &&
    !/(?:\*|cookie|authorization)/i.test(response.headers.get("Vary") || "");
}

// WebKit can accept writes to an empty cache without retaining them after
// private tabs close. Serialize recovery and retry with the same bytes once.
let recovery;
async function save(path, response) {
  if (!canStore(response)) return;
  const cache = await caches.open(CACHE);
  await cache.put(path, response.clone());
  if ((await cache.keys(path)).length) return;
  if (!recovery) {
    recovery = (async () => {
      const current = await caches.open(CACHE);
      if (!(await current.keys()).length) await caches.delete(CACHE);
    })().finally(() => { recovery = undefined; });
  }
  await recovery;
  await (await caches.open(CACHE)).put(path, response);
}

const read = path => caches.open(CACHE).then(cache => cache.match(path)).catch(() => undefined);
const fetchPublic = path => fetch(path, {
  credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", cache: "reload",
});

async function preload(path) {
  const response = await fetchPublic(path);
  if (!/text\/html/i.test(response.headers.get("Content-Type") || "")) await save(path, response);
}

async function refreshHome() {
  const home = await fetchPublic("/");
  if (!canStore(home) || !/text\/html/i.test(home.headers.get("Content-Type") || "")) return;
  // First visits load before the worker takes control. Save the entry scripts
  // and styles before switching the offline HTML to a newer build.
  const html = await home.clone().text();
  const entries = new Set();
  for (const match of html.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g)) {
    if (isBundle(match[1]) && /\.(js|css)$/.test(match[1])) entries.add(match[1]);
  }
  for (const path of entries) {
    if (!(await read(path))) await preload(path);
    if (!(await read(path))) return;
  }
  await save("/", home);
}

self.addEventListener("install", event => {
  event.waitUntil(Promise.allSettled([refreshHome(), ...SHELL.map(preload)]));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys().catch(() => []);
    const old = keys.filter(key => key !== CACHE && /^bestcity-shell-v\d+$/.test(key));
    await Promise.allSettled(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search ||
      request.headers.has("Authorization") || request.headers.has("Range") ||
      request.headers.has("RSC") || request.cache === "no-store") return;

  const path = url.pathname;
  if (request.mode === "navigate") {
    if (path !== "/" && path !== "/index.html") return;
    const live = fetch(request);
    event.respondWith(live.catch(async () => (await read("/")) || new Response(
      "You are offline. Reconnect and try again.",
      { status: 503, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } },
    )));
    // Rebuild from an anonymous request only. Never persist the user's HTML.
    event.waitUntil(live.then(async response => {
      if (response.ok && !(await read("/"))) await refreshHome();
    }).catch(() => {}));
    return;
  }
  if (!SHELL.includes(path) && !isBundle(path)) return;
  const result = read(path).then(async cached => {
    if (cached) return { response: cached };
    const response = await fetch(request);
    if (/text\/html/i.test(response.headers.get("Content-Type") || "")) return { response };
    return { response, write: save(path, response.clone()) };
  });
  event.respondWith(result.then(({ response }) => response));
  event.waitUntil(result.then(({ write }) => write).catch(() => {}));
});
