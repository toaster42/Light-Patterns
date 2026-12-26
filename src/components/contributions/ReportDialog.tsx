"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Draft } from "../../../shared/pattern-engine/model";
import {
  duplicateSearch,
  formatReport,
  issueForms,
  type ReportInput,
} from "../../../shared/contributions/report";
import styles from "./report.module.css";

const fields = {
  expected: "Expected behavior",
  observed: "Observed behavior",
  steps: "Steps to reproduce",
  context: "Context (optional)",
  correction: "Suggested correction (optional)",
};

export default function ReportDialog({ draft }: { draft?: Draft }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const alert = useRef<HTMLDivElement>(null);
  const output = useRef<HTMLTextAreaElement>(null);
  const [category, setCategory] = useState<ReportInput["category"]>("consent");
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (draft) return;
    function fromCompanion() {
      if (location.hash === "#report") dialog.current?.showModal();
    }
    fromCompanion();
    window.addEventListener("hashchange", fromCompanion);
    return () => window.removeEventListener("hashchange", fromCompanion);
  }, [draft]);

  function discard() {
    form.current?.reset();
    setCategory("consent");
    setPreview("");
    setError("");
    setNotice("");
    if (location.hash === "#report") {
      history.replaceState(history.state, "", location.pathname + location.search);
    }
    trigger.current?.focus();
  }

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    try {
      setPreview(formatReport({
        category,
        subject: text("subject"),
        expected: text("expected"),
        observed: text("observed"),
        steps: text("steps"),
        context: text("context"),
        correction: text("correction"),
        draft: data.has("include") ? JSON.stringify(draft) : undefined,
      }));
      setError("");
      dialog.current?.scrollTo(0, 0);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Check the report fields.");
      requestAnimationFrame(() => alert.current?.focus());
    }
  }

  async function copy() {
    const area = output.current;
    try {
      await navigator.clipboard.writeText(preview);
      if (area?.isConnected) setNotice("Copied. Paste into GitHub when ready.");
    } catch {
      if (!area?.isConnected) return;
      area.focus();
      area.select();
      setNotice("Copy unavailable. Use your device’s Copy command on the selected text.");
    }
  }

  return (
    <>
      <button ref={trigger} type="button" className={styles.trigger}
        aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        Prepare a report
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="report-title" onClose={discard}>
        <div className={styles.row}>
          <span className={styles.kicker}>Community · {preview ? "2 of 2" : "1 of 2"}</span>
          <button type="button" onClick={() => dialog.current?.close()}>Discard</button>
        </div>
        <h2 id="report-title">{preview ? "Review before sharing" : "Prepare a report"}</h2>
        <p>GitHub issues are public. Remove personal details, account links and tokens.
          Your report stays here until you copy it.</p>
        <form hidden={!!preview} ref={form} autoComplete="off" spellCheck={false} method="dialog"
          noValidate onSubmit={prepare} onInput={() => setError("")}>
          <a href={duplicateSearch} target="_blank" rel="noreferrer">Search existing issues</a>
          <div className={styles.grid}>
            <label>Report type
              <select value={category} onChange={e => setCategory(e.target.value as ReportInput["category"])}>
                <option value="consent">Consent banner</option>
                <option value="catalog">Service guide or migration</option>
              </select>
            </label>
            <label>Public page or guide
              <input name="subject" required maxLength={600} pattern="[^?#@]+"
                onKeyDown={event => {
                  if (event.key === "Enter") event.preventDefault();
                }}
                placeholder={category === "consent" ? "example.org/news" : "Guide title, step 2"} />
            </label>
            {Object.entries(fields).map(([name, label]) => (
              <label key={name} className={name === "steps" ? styles.wide : undefined}>
                {label}
                <textarea name={name} rows={2} maxLength={2000}
                  required={name !== "context" && name !== "correction"}
                  placeholder={name === "context" ? "Region, language, date checked" : undefined} />
              </label>
            ))}
          </div>
          {draft && category === "consent" && (
            <label className={styles.include}>
              <input type="checkbox" name="include" /> Include current draft
            </label>
          )}
          <div role="alert" className={styles.error} tabIndex={-1} ref={alert}>{error}</div>
          <button className={styles.primary} type="submit">Preview report</button>
        </form>
        {preview && (
          <>
            <label>Report preview
              <textarea ref={output} autoFocus spellCheck={false} readOnly rows={10} value={preview} />
            </label>
            <div className={styles.row}>
              <button type="button" onClick={() => {
                setPreview("");
                setNotice("");
                requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
              }}>Edit report</button>
              <button className={styles.primary} type="button" onClick={copy}>Copy report</button>
            </div>
            <div role="status">{notice}</div>
            <p>When online, open the form, paste your report and submit it yourself.
              Follow the issue and linked pull requests for updates.</p>
            <a href={issueForms[category]} target="_blank" rel="noreferrer">Open GitHub form</a>
          </>
        )}
      </dialog>
    </>
  );
}
