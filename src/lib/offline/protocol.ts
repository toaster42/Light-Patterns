export const prefix = "light-patterns:catalog:";
export const channel = "light-patterns:offline";

export type OfflineStatus = {
  phase: "unsupported" | "syncing" | "ready" | "error" | "cleared" | "update";
  version?: string;
  completed: number;
  total: number;
  refreshedAt?: string;
  reason?: string;
};
