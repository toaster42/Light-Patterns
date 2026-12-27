import { channel, prefix, type OfflineStatus } from "../lib/offline/protocol";

declare const self: ServiceWorkerGlobalScope;
declare const __PWA_VERSION__: string;

const version = __PWA_VERSION__;
const name = prefix + version;
const inventory = "/offline-inventory.json";
const origin = self.location.origin;
type Inventory = { version: string; urls: string[]; refreshedAt?: string };
let progress: OfflineStatus | undefined;

function allowed(path: string) {
  if (
    typeof path !== "string" ||
    !path.startsWith("/") ||
    path.startsWith("//")
  )
    return false;
  const url = new URL(path, origin);
  return (
    url.origin === origin &&
    url.pathname === path &&
    ([
      "/",
      "/playground",
      "/offline",
      "/manifest.webmanifest",
      "/favicon.ico",
    ].includes(path) ||
      /^\/(?:patterns\/[^/]+\/[^/]+|migrations\/[^/]+)$/.test(path) ||
      /^\/(?:_next\/static|pagefind|icons)\//.test(path))
  );
}

function documentPath(path: string) {
  return (
    ["/", "/playground", "/offline"].includes(path) ||
    /^\/(patterns|migrations)\//.test(path)
  );
}

async function download(path: string) {
  const response = await fetch(path, {
    cache: "no-store",
    redirect: "error",
    mode: "same-origin",
    signal: AbortSignal.timeout(30000),
  });
  const control = response.headers.get("cache-control") ?? "";
  const html =
    response.headers.get("content-type")?.includes("text/html") ?? false;
  if (
    response.status !== 200 ||
    response.redirected ||
    /\bprivate\b/i.test(control) ||
    (path !== inventory && /\bno-store\b/i.test(control)) ||
    html !== documentPath(path)
  ) {
    throw Error("Unexpected public resource response");
  }
  return response;
}

async function announce(status: OfflineStatus) {
  progress = status;
  for (const client of await self.clients.matchAll({
    includeUncontrolled: true,
    type: "window",
  })) {
    client.postMessage({ channel, status });
  }
}

// The browser's worker lifecycle is the commit boundary. An installing worker
// cannot serve requests until its own version has been completely populated.
async function installSnapshot() {
  let completed = 0;
  let total = 0;
  let writing = false;
  try {
    // A retry for an already-complete version must leave it intact.
    if (await completeSnapshot()) return;
    const manifest: Inventory = await (await download(inventory)).json();
    if (
      manifest.version !== version ||
      !Array.isArray(manifest.urls) ||
      !manifest.urls.every(allowed) ||
      !["/", "/offline", "/playground", "/pagefind/pagefind-entry.json"].every(
        (path) => manifest.urls.includes(path),
      )
    ) {
      throw Error("Inconsistent inventory");
    }
    const pending = [...new Set(manifest.urls)];
    total = pending.length;
    await announce({ phase: "syncing", version, completed, total });
    const cache = await caches.open(name);
    writing = true;
    // A marker is written last. Deleting it first makes an interrupted repair detectable.
    await cache.delete(inventory);
    const jobs = Array.from({ length: 5 }, async () => {
      while (pending.length) {
        const path = pending.pop()!;
        await cache.put(path, await download(path));
        completed++;
        if (completed % 10 === 0)
          await announce({ phase: "syncing", version, completed, total });
      }
    });
    const results = await Promise.allSettled(jobs);
    for (const result of results)
      if (result.status === "rejected") throw result.reason;
    const snapshot = { ...manifest, refreshedAt: new Date().toISOString() };
    await cache.put(inventory, Response.json(snapshot));
    progress = undefined;
  } catch (error) {
    if (writing) await caches.delete(name).catch(() => false);
    const reason =
      error instanceof DOMException && error.name === "QuotaExceededError"
        ? "Free up storage and retry the download."
        : "Could not save the complete catalog. Check your connection and retry.";
    await announce({ phase: "error", version, completed, total, reason });
    throw error;
  }
}

async function completeSnapshot() {
  const cache = await caches.open(name);
  const marker = await cache.match(inventory);
  const saved: Inventory | undefined = await marker?.json();
  const entries = new Set(
    (await cache.keys()).map((request) => new URL(request.url).pathname),
  );
  return saved?.version === version &&
    saved.urls.every((path) => entries.has(path))
    ? saved
    : undefined;
}

async function report() {
  const saved = await completeSnapshot().catch(() => undefined);
  if (!saved) {
    await announce({
      phase: "error",
      version,
      completed: 0,
      total: 0,
      reason: "The saved catalog is incomplete. Retry to restore it.",
    });
    return;
  }
  await announce({
    phase: "ready",
    version,
    completed: saved.urls.length,
    total: saved.urls.length,
    refreshedAt: saved.refreshedAt,
  });
}

self.addEventListener("install", (event) => event.waitUntil(installSnapshot()));
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      // Preserve the previous release's chunks for tabs with unfinished work.
      // Retire its documents and search data, and bound storage across updates.
      const older = (await caches.keys()).filter(
        (key) => key.startsWith(prefix) && key !== name,
      );
      if ((await self.clients.matchAll({ includeUncontrolled: true })).length) {
        const previous = older.pop();
        if (previous) {
          const cache = await caches.open(previous);
          for (const request of await cache.keys()) {
            if (!new URL(request.url).pathname.startsWith("/_next/static/"))
              await cache.delete(request);
          }
        }
      }
      await Promise.all(older.map((key) => caches.delete(key)));
      await self.clients.claim();
      await report();
    })(),
  ),
);

let repair: Promise<void> | undefined;
self.addEventListener("message", (event) => {
  if (event.data?.channel !== channel) return;
  switch (event.data.type) {
    case "activate":
      event.waitUntil(self.skipWaiting());
      break;
    case "status":
      if (progress?.phase === "syncing")
        event.source?.postMessage({ channel, status: progress });
      else event.waitUntil(report());
      break;
    case "repair":
      repair ??= installSnapshot()
        .then(() => self.clients.claim())
        .then(report)
        .finally(() => {
          repair = undefined;
        });
      event.waitUntil(repair);
      break;
  }
});

async function respond(request: Request, path: string) {
  const navigation = request.mode === "navigate";
  // A cached response carries the cache URL, which omits the worker's
  // bootstrap fragment. An unset response URL preserves the requested URL.
  const fromCache = (hit: Response) =>
    request.destination === "worker" ? new Response(hit.body, hit) : hit;
  const cached = async (url: string) =>
    caches
      .match(url, { cacheName: name, ignoreVary: true })
      .catch(() => undefined);
  if (allowed(path) && navigation === documentPath(path)) {
    const saved = await cached(path);
    if (saved) return fromCache(saved);
    if (path.startsWith("/_next/static/")) {
      for (const key of await caches.keys().catch(() => [])) {
        if (!key.startsWith(prefix) || key === name) continue;
        const older = await caches.match(path, {
          cacheName: key,
          ignoreVary: true,
        });
        if (older) return fromCache(older);
      }
    }
  }
  try {
    return await fetch(request);
  } catch (error) {
    if (navigation) {
      const fallback = await cached("/offline");
      if (fallback) return fallback;
    }
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (
    request.method !== "GET" ||
    request.headers.has("RSC") ||
    request.headers.has("Next-Router-State-Tree")
  )
    return;
  const url = new URL(request.url);
  if (url.origin !== origin) return;
  // Only known build/cache busters may alias a public path. Never store queries.
  if (
    url.search &&
    !(url.pathname === "/favicon.ico" && /^\?favicon\.[\w-]+\.ico$/.test(url.search)) &&
    !(
      url.pathname === "/pagefind/pagefind-entry.json" &&
      /^\?ts=\d+$/.test(url.search)
    ) &&
    !(
      url.pathname.startsWith("/_next/static/") &&
      /^\?dpl=[\w-]+$/.test(url.search)
    )
  )
    return;
  event.respondWith(respond(request, url.pathname));
});
