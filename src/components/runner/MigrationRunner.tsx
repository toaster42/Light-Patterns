"use client";

import { useState } from "react";
import Link from "@/components/CatalogLink";
import type { Migration } from "../../../schemas/migration.schema";
import PlaylistPreparation from "./PlaylistPreparation";
import TransferReview from "./TransferReviewPanel";

export interface ResolvedStep {
  step: Migration["steps"][number];
  patternTitle?: string;
  patternSummary?: string;
  executionTier?: string;
}

export function MigrationRunner({ steps }: { steps: ResolvedStep[] }) {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [gateChecks, setGateChecks] = useState<Record<string, boolean[]>>({});

  function toggleStep(id: string) {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleGateCheck(stepId: string, index: number, total: number) {
    setGateChecks((prev) => {
      const current = prev[stepId] ?? Array(total).fill(false);
      const next = [...current];
      next[index] = !next[index];
      return { ...prev, [stepId]: next };
    });
  }

  return (
    <ol className="space-y-6">
      {steps.map(({ step, patternTitle, patternSummary, executionTier }, idx) => {
        const isDone = Boolean(completed[step.id]);
        const gate = step.kind === "pattern" ? step.safety_gate : undefined;
        const checks = gate
          ? gateChecks[step.id] ?? Array(gate.checklist.length).fill(false)
          : [];
        const gateUnlocked = !gate || checks.every(Boolean);

        return (
          <li
            key={step.id}
            className={`rounded-lg border p-5 transition ${
              isDone
                ? "border-emerald-400/60 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20"
                : "border-neutral-200 dark:border-neutral-800"
            }`}
          >
            <div className="flex flex-col items-start justify-between gap-4 wrap-anywhere sm:flex-row">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-neutral-500">
                  <span>Step {idx + 1}</span>
                  <span>·</span>
                  <span>{step.kind}</span>
                  {executionTier && (
                    <span className="rounded bg-neutral-100 px-2 py-0.5 dark:bg-neutral-800">
                      {executionTier}
                    </span>
                  )}
                  {step.kind === "pattern" && step.optional && (
                    <span className="rounded bg-neutral-100 px-2 py-0.5 dark:bg-neutral-800">
                      optional
                    </span>
                  )}
                  {step.kind === "pattern" && step.destructive && (
                    <span className="rounded bg-red-100 px-2 py-0.5 text-red-800 dark:bg-red-950 dark:text-red-300">
                      destructive
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-lg font-semibold">
                  {step.kind === "pattern"
                    ? patternTitle ?? step.pattern_ref
                    : step.title}
                </h3>

                {patternSummary && (
                  <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                    {patternSummary}
                  </p>
                )}

                {step.notes && (
                  <p className="mt-2 text-sm text-neutral-500">{step.notes}</p>
                )}
              </div>

              <button
                type="button"
                disabled={!gateUnlocked}
                onClick={() => toggleStep(step.id)}
                className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  !gateUnlocked
                    ? "cursor-not-allowed bg-neutral-100 text-neutral-400 dark:bg-neutral-800"
                    : isDone
                      ? "bg-emerald-600 text-white"
                      : "border border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
                }`}
              >
                {isDone ? "Completed" : "Mark Done"}
              </button>
            </div>

            {/* Safety Gate for Destructive Steps */}
            {gate && (
              <div className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40">
                <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
                  Safety Gate: {gate.prompt}
                </p>
                <ul className="mt-3 space-y-2">
                  {gate.checklist.map((item, cIdx) => (
                    <li key={item} className="flex items-start gap-2 text-sm">
                      <input
                        id={`${step.id}-gate-${cIdx}`}
                        type="checkbox"
                        checked={checks[cIdx] ?? false}
                        onChange={() =>
                          toggleGateCheck(step.id, cIdx, gate.checklist.length)
                        }
                        className="mt-1"
                      />
                      <label htmlFor={`${step.id}-gate-${cIdx}`}>{item}</label>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Action Link */}
            <div className="mt-4 wrap-anywhere text-sm">
              {step.kind === "pattern" ? (
                gateUnlocked ? (
                  <Link
                    href={`/patterns/${step.pattern_ref}`}
                    target="_blank"
                    rel="noopener"
                    className="font-medium underline hover:text-neutral-700 dark:hover:text-neutral-200"
                  >
                    Open pattern instructions in a new tab ↗
                  </Link>
                ) : (
                  <span className="text-neutral-400">
                    Complete the safety gate above to unlock this step.
                  </span>
                )
              ) : step.id === "normalize-playlists" &&
                step.script_ref === "transforms/spotify-to-yt-music.js" ? (
                <PlaylistPreparation />
              ) : (
                <span className="text-xs text-neutral-500">
                  Transform: <code>{step.input_format}</code> →{" "}
                  <code>{step.output_format}</code> (<code>{step.script_ref}</code>)
                </span>
              )}
              {step.kind === "pattern" && step.id === "import-yt-music" &&
                step.pattern_ref === "youtube-music/import-library" && <TransferReview />}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
