"use client";

import { channel, prefix, type OfflineStatus } from "./protocol";
export type { OfflineStatus };

const optOut = prefix + "disabled";
const initial: OfflineStatus = { phase: "syncing", completed: 0, total: 0 };
let current = initial;
const listeners = new Set<(status: OfflineStatus) => void>();
let registration: ServiceWorkerRegistration | undefined;
let stopped = false;

function publish(status: OfflineStatus) {
  current = status;
  for (const listener of listeners) listener(status);
}
function failed() {
  publish({
    ...current,
    phase: "error",
    reason:
      "Offline storage is unavailable. Check your connection or browser storage and retry.",
  });
}

function message(event: MessageEvent) {
  if (stopped || event.data?.channel !== channel) return;
  const status: OfflineStatus = event.data.status;
  // Never replace an update notification with a report from an older worker.
  if (
    status.phase === "ready" &&
    registration?.waiting &&
    current.phase === "update" &&
    current.version !== status.version
  )
    return;
  publish(
    status.phase === "ready"
      ? status
      : { ...status, refreshedAt: current.refreshedAt },
  );
}

function check() {
  if (!registration || stopped) return;
  if (registration.waiting) {
    publish({ ...current, phase: "update" });
  } else if (!registration.installing) {
    registration.active?.postMessage({ channel, type: "status" });
  }
}

// Only catalog pages subscribe. Other tabs can keep a checklist or draft open.
let controller: ServiceWorker | null;
function controllerChanged() {
  const previous = controller;
  controller = navigator.serviceWorker.controller;
  if (!stopped && previous && controller && previous !== controller) {
    // Another tab may apply an update while this one holds an unsent report.
    const dialog = document.querySelector("dialog[open]");
    if (dialog) dialog.addEventListener("close", () => location.reload(), { once: true });
    else location.reload();
    return;
  }
  check();
}

function storage(event: StorageEvent) {
  if (event.key !== optOut) return;
  stopped = !!event.newValue;
  if (stopped) publish({ ...initial, phase: "cleared" });
  else void start(true);
}

async function start(resuming = false) {
  if (
    process.env.NODE_ENV !== "production" ||
    !("serviceWorker" in navigator) ||
    !window.isSecureContext
  ) {
    publish({ ...initial, phase: "unsupported" });
    return;
  }
  try {
    stopped = localStorage.getItem(optOut) === "1";
    if (stopped) {
      publish({ ...initial, phase: "cleared" });
      return;
    }
    registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      updateViaCache: "none",
    });
    if (stopped) {
      await registration.unregister();
      return;
    }
    function installing() {
      const worker = registration?.installing;
      worker?.addEventListener("statechange", () => {
        if (worker.state === "installed") check();
        if (worker.state === "redundant" && current.phase === "syncing")
          failed();
      });
    }
    registration.addEventListener("updatefound", installing);
    installing();
    // An open tab can keep an unregistered worker alive. Registering the same
    // script again reuses it without an install event, even after cache deletion.
    if (resuming && registration.active && !registration.installing && !registration.waiting) {
      registration.active.postMessage({ channel, type: "repair" });
      return;
    }
    check();
  } catch {
    if (!stopped) failed();
  }
}

export function watchOffline(listener: (status: OfflineStatus) => void) {
  listeners.add(listener);
  listener(current);
  if (listeners.size === 1) {
    navigator.serviceWorker?.addEventListener("message", message);
    controller = navigator.serviceWorker?.controller ?? null;
    navigator.serviceWorker?.addEventListener("controllerchange", controllerChanged);
    window.addEventListener("storage", storage);
    void start();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      navigator.serviceWorker?.removeEventListener("message", message);
      navigator.serviceWorker?.removeEventListener("controllerchange", controllerChanged);
      window.removeEventListener("storage", storage);
    }
  };
}

export async function retryOffline() {
  try {
    stopped = false;
    localStorage.removeItem(optOut);
    const previous = current;
    publish({ ...initial, refreshedAt: previous.refreshedAt });
    if (!registration?.active || previous.phase === "cleared") {
      await start(previous.phase === "cleared");
      return;
    }
    await registration.update();
    if (registration.installing) return;
    if (!registration.waiting && previous.phase === "error") {
      registration.active?.postMessage({ channel, type: "repair" });
      return;
    }
    check();
  } catch {
    failed();
  }
}

export async function clearOffline() {
  try {
    stopped = true;
    localStorage.setItem(optOut, "1");
    const reg =
      registration ?? (await navigator.serviceWorker.getRegistration("/"));
    if (reg && reg.scope === location.origin + "/") await reg.unregister();
    registration = undefined;
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix)) await caches.delete(key);
    }
    publish({ ...initial, phase: "cleared" });
  } catch {
    failed();
  }
}

export async function applyUpdate() {
  const worker = registration?.waiting;
  if (!worker) {
    check();
    return;
  }
  worker.postMessage({ channel, type: "activate" });
}
