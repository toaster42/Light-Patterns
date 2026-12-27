"use client";

import { useReducer, useState } from "react";
import Cancellation from "./Cancellation";
import Checkout from "./Checkout";
import Urgency from "./Urgency";
import { examples, initialWording, visibleLabels, wordingReducer } from "./wording";
import ReportDialog from "@/components/contributions/ReportDialog";
import {
  providers,
  decide,
  presentation,
  taxonomy,
  type Draft,
  type Rule,
  type Provider,
} from "../../../shared/pattern-engine/model";
import { parseDraft, draftSchema } from "../../../shared/pattern-engine/schema";
import styles from "./studio.module.css";

function sample(r: Rule): Draft {
  const {
    version,
    provider,
    providerVersion,
    host,
    path,
    locale,
    accept,
    reject,
    preset,
  } = r;
  return {
    version,
    provider,
    providerVersion,
    host,
    path,
    locale,
    accept,
    reject,
    preset,
  };
}

const activities = ["Cookie choices", "Neutral wording", "Cancellation", "Checkout", "Urgency"] as const;

export default function Playground({ rules }: { rules: Rule[] }) {
  const [activity, setActivity] = useState<(typeof activities)[number]>("Cookie choices");
  return (
    <>
      <div className={styles.activities} role="group" aria-label="Activity">
        {activities.map((name) => (
          <button key={name} aria-pressed={activity === name} onClick={() => setActivity(name)}>
            {name}
          </button>
        ))}
      </div>
      <div hidden={activity !== "Cookie choices"}>
        <CookieChoices rules={rules} />
      </div>
      {activity === "Neutral wording" && <Wording />}
      {activity === "Cancellation" && <Cancellation />}
      {activity === "Checkout" && <Checkout />}
      {activity === "Urgency" && <Urgency />}
    </>
  );
}

function Wording() {
  const [state, dispatch] = useReducer(wordingReducer, initialWording);
  const { example, isNeutral } = state;
  const labels = visibleLabels(state);
  const factual = example.kind === "factual";

  return (
    <section className={styles.layout} aria-label="Wording simulation">
      <div className={styles.editor}>
        <h2>Sample prompts</h2>
        <p>Look for the difference between describing a choice and judging it.</p>
        <div className={styles.samples} role="group" aria-label="Examples">
          {examples.map((item, index) => (
            <button
              key={item.id}
              aria-pressed={example.id === item.id}
              onClick={() => dispatch({ type: "select", example: item })}
            >
              <span aria-hidden="true">0{index + 1}</span>
              {item.title}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.preview}>
        <div className={styles.line}>
          <strong role="status">{factual ? "No change needed" : isNeutral ? "Neutral wording shown" : "Original wording"}</strong>
          {!factual && (
            <button className={styles.rewrite} onClick={() => dispatch({ type: "toggle" })}>
              {isNeutral ? "Undo" : "Show neutral wording"}
            </button>
          )}
        </div>
        <article className={styles.prompt}>
          <svg aria-hidden="true" width="94" height="58" viewBox="0 0 94 58" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
            <path fill="#f9e6a2" d="M49 22h28a9 9 0 0 1 9 9v7a9 9 0 0 1-9 9h-3l2 8-12-8H49a9 9 0 0 1-9-9v-7a9 9 0 0 1 9-9Z"/>
            <path fill="#e2eee7" d="M18 6h31a11 11 0 0 1 11 11v6a11 11 0 0 1-11 11H31L17 44l2-10a11 11 0 0 1-12-11v-6A11 11 0 0 1 18 6Z"/>
            <path d="M21 17h25M21 23h16M68 13l4-7m2 10 8-4"/>
          </svg>
          <h2>{example.prompt}</h2>
          <div className={styles.labels}>
            <button type="button" disabled>{labels.accept}</button>
            <button type="button" disabled>{labels.decline}</button>
          </div>
          <small>Simulation only · These buttons are inactive</small>
        </article>
        <aside>
          <strong>{factual ? "A factual trade-off" : "Spot the pressure"}</strong>
          <p>{example.explanation}</p>
          {isNeutral && (
            <>
              <strong>Original wording</strong>
              <ul aria-label="Original wording" className={styles.originals}>
                <li>{example.original.accept}</li>
                <li>{example.original.decline}</li>
              </ul>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}

function CookieChoices({ rules }: { rules: Rule[] }) {
  const [draft, setDraft] = useState(() => sample(rules[0]));
  const [balanced, setBalanced] = useState(false);
  const [message, setMessage] = useState("");
  const valid = draftSchema.safeParse(draft);
  const active = rules.find(
    (r) => JSON.stringify(sample(r)) === JSON.stringify(draft),
  );
  const decision = decide(
    valid.success ? valid.data : undefined,
    [draft.accept, draft.reject],
    ["blue", balanced ? "blue" : "white"],
  );
  const preset = Object.entries(presentation(draft.preset)).reduce<
    Record<string, string>
  >((acc, [k, v]) => {
    acc[k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
    return acc;
  }, {});
  function update(next: Draft) {
    setMessage("");
    setDraft(next);
  }
  function download() {
    if (!valid.success) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(valid.data, null, 2)], {
        type: "application/json",
      }),
    );
    link.download = "light-pattern.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  async function upload(file: File) {
    try {
      if (file.size > 65536) throw Error("Choose a JSON file up to 64 KiB.");
      update(parseDraft(await file.text()));
      setMessage("Draft loaded locally.");
    } catch (error) {
      setMessage(
        "Import failed. " +
          (error instanceof SyntaxError
            ? "Check the JSON syntax."
            : String(error)),
      );
    }
  }
  return (
    <>
      <div className={styles.layout}>
        <section className={styles.editor}>
          <div className={styles.line}>
            <h2>Rule draft</h2>
            <button
              onClick={() => {
                setBalanced(false);
                update(sample(rules[0]));
              }}
            >
              Reset
            </button>
          </div>
          <label>
            Provider
            <select
              value={draft.provider}
              onChange={(e) => {
                const provider = e.target.value as Provider;
                const rule = rules.find((r) => r.provider === provider);
                update(rule ? sample(rule) : { ...draft, provider });
              }}
            >
              {(Object.keys(providers) as Provider[]).map((k) => (
                <option value={k} key={k}>
                  {providers[k].name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Load example
            <select
              value={active?.id ?? ""}
              onChange={(e) =>
                update(sample(rules.find((r) => r.id === e.target.value)!))
              }
            >
              <option value="" disabled>
                Custom draft
              </option>
              {rules
                .filter((r) => r.provider === draft.provider)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.host}
                  </option>
                ))}
            </select>
          </label>
          {(["host", "path", "locale", "accept", "reject"] as const).map(
            (key) => (
              <label key={key}>
                {
                  {
                    host: "Exact host",
                    path: "Page path",
                    locale: "Language",
                    accept: "Accept label",
                    reject: "Reject label",
                  }[key]
                }
                <input
                  value={draft[key]}
                  spellCheck={false}
                  onChange={(e) => update({ ...draft, [key]: e.target.value })}
                />
              </label>
            ),
          )}
          <div className={styles.line}>
            <label className={styles.upload}>
              Import JSON
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void upload(file);
                  e.target.value = "";
                }}
              />
            </label>
            <button disabled={!valid.success} onClick={download}>
              Export JSON ↓
            </button>
          </div>
          <p role="status">
            {message || (!valid.success && valid.error.issues[0].message)}
          </p>
        </section>
        <section className={styles.preview}>
          <div className={styles.line}>
            <h2>Simulated banner</h2>
            <div className={styles.toggle}>
              {(["filled", "outlined"] as const).map((p) => (
                <button
                  key={p}
                  aria-pressed={draft.preset === p}
                  onClick={() => update({ ...draft, preset: p })}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={balanced}
              onChange={(e) => setBalanced(e.target.checked)}
            />{" "}
            Simulate matching button fills
          </label>
          {[false, true].map((after) => (
            <div key={String(after)}>
              <h3>
                {after ? "After" : "Before"} ·{" "}
                {balanced
                  ? "Matching fills"
                  : after
                    ? taxonomy.remedy
                    : taxonomy.issue}
              </h3>
              <article>
                <strong>Cookie preferences</strong>
                <p>Allow optional cookies for analytics and personalization?</p>
                <div className={styles.pair}>
                  {[draft.reject, draft.accept].map((name, i) => (
                    <button
                      key={i}
                      type="button"
                      style={
                        balanced
                          ? {
                              background: "#244faa",
                              color: "white",
                              borderColor: "#244faa",
                            }
                          : after && valid.success
                            ? preset
                            : undefined
                      }
                    >
                      {name || "Missing label"}
                    </button>
                  ))}
                </div>
              </article>
            </div>
          ))}
          <aside aria-live="polite" data-decision={decision}>
            <strong>
              {decision === "balanced"
                ? "No change needed"
                : valid.success
                  ? "Simulation matches"
                  : "Incomplete draft"}
            </strong>
            <p>
              {decision === "balanced"
                ? "Both buttons already have the same fill."
                : valid.success
                  ? "Two distinct labels and different button fills. Both choices receive the same treatment."
                  : "Correct the draft to compare styles."}
            </p>
            <p>
              {active
                ? "Example reviewed " +
                  active.review.date +
                  " · " +
                  active.review.region +
                  " · " +
                  active.locale +
                  ". Only this page variant was checked."
                : "Custom drafts cannot enable live styling."}
            </p>
          </aside>
          <ReportDialog draft={draft} />
        </section>
      </div>
      <h2>Reviewed examples · {rules.length}</h2>
      <p>
        Choose a site to load its synthetic example. Regional banners and
        languages can vary.
      </p>
      <div className={styles.catalog}>
        {rules.map((r) => (
          <button
            key={r.id}
            onClick={() => {
              update(sample(r));
              document.querySelector("select")?.focus();
            }}
          >
            <strong>
              {r.host}
              {r.path}
            </strong>
            <br />
            {providers[r.provider].name} · {r.locale} · {r.review.date}
          </button>
        ))}
      </div>
    </>
  );
}
