"use client";

import { useEffect, useState } from "react";
import {
  applyUpdate,
  clearOffline,
  retryOffline,
  watchOffline,
  type OfflineStatus as Status,
} from "@/lib/offline/client";

const labels = {
  ready: "Ready offline",
  syncing: "Saving the catalog",
  update: "Catalog update available",
  cleared: "Offline data cleared",
  error: "Offline sync failed",
  unsupported: "Online access only",
};

export default function OfflineStatus() {
  const [status, setStatus] = useState<Status>();
  useEffect(() => watchOffline(setStatus), []);

  const phase = status?.phase;
  const date = status?.refreshedAt;
  return (
    <section className="catalog-offline" aria-label="Offline access" data-offline-phase={phase}>
      <div role="status" aria-atomic="true">
        <strong>{phase ? labels[phase] : "Checking offline access"}</strong>
        {status && phase === "syncing" && status.total > 0 && (
          <span> · {status.completed} of {status.total} files</span>
        )}
        {date && (
          <span> · Last synced <time dateTime={date}>{new Date(date).toLocaleString(undefined, {
            dateStyle: "medium", timeStyle: "short",
          })}</time></span>
        )}
        {phase === "error" && <p>{status?.reason}</p>}
        {phase === "ready" && <p>Guides, search and the playground are saved on this device.</p>}
        {phase === "unsupported" && <p>Offline storage is unavailable here.</p>}
      </div>
      <div className="catalog-controls">
        {phase === "update" && <button onClick={applyUpdate}>Reload to update</button>}
        {phase === "ready" && <button onClick={retryOffline}>Check for updates</button>}
        {phase === "error" && <button onClick={retryOffline}>Retry</button>}
        {phase === "cleared" && <button onClick={retryOffline}>Save offline</button>}
        {(phase === "ready" || phase === "error" || phase === "update") &&
          <button onClick={clearOffline}>Clear offline data</button>}
      </div>
    </section>
  );
}
