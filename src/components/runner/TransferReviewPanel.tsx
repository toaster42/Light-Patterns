import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { reviewSample } from "./reviewSample";
import {
  needsAttention, reviewReducer, reviewRows, sourceKey, totals,
  type Action, type Decision, type Ref, type Review, type Row,
} from "./transferReview";
import type { Reply, Request } from "./review.worker";
import styles from "./review.module.css";

const pageSize = 6;
const labels = {
  found: "Found", uncertain: "Uncertain", missing: "Missing",
  skipped: "Intentionally skipped", unreviewed: "Unreviewed", preparation: "Preparation skips",
};

function Counts({ counts }: { counts: ReturnType<typeof totals> }) {
  return (
    <dl className={styles.counts}>
      {(Object.keys(labels) as Row["status"][]).map(status => (
        <div key={status}><dt>{labels[status]}</dt><dd>{counts[status]}</dd></div>
      ))}
    </dl>
  );
}

function Pager({ label, index, count, change }: {
  label: string; index: number; count: number; change: (i: number) => void;
}) {
  if (count < 2) return null;
  return (
    <div className={styles.bar}>
      <button disabled={!index} onClick={() => change(index - 1)}>Previous {label}</button>
      <span aria-live="polite">{index + 1} of {count}</span>
      <button disabled={index + 1 >= count} onClick={() => change(index + 1)}>Next {label}</button>
    </div>
  );
}

type Edit = (action: Action) => boolean;

function DestinationEditor({ review, edit, go }: {
  review: Review; edit: Edit; go: (page: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const current = review.destinations[index];
  return (
    <div className={styles.editor}>
      <form autoComplete="off" onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        const label = String(new FormData(form).get("label"));
        if (edit({ type: "addPlaylist", label })) {
          setIndex(review.destinations.length);
          form.reset();
        }
      }}>
        <label>Destination playlist label<input name="label" required /></label>
        <button>Add playlist</button>
      </form>
      {current && (
        <>
          <h5>Destination {index + 1} · <bdi>{current.label}</bdi></h5>
          <Pager label="destination" index={index} count={review.destinations.length} change={setIndex} />
          <form autoComplete="off" key={index} onSubmit={event => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            const position = Number(data.get("position"));
            const playlist = index + 1;
            const prior = current.items.findIndex(item => item.position === position);
            if (prior >= 0) {
              const assigned = Object.values(review.decisions).some(d =>
                d.status === "found" && d.match.playlist === playlist && d.match.position === position);
              if (assigned) {
                window.alert("Reset the confirmed match before editing this recording.");
                return;
              }
              if (!window.confirm("Replace this item's details everywhere, including uncertain matches?")) return;
            }
            const text = (name: string) => String(data.get(name)).trim() || undefined;
            const item = { position, title: text("title"), artist: text("artist"), album: text("album") };
            if (edit({ type: "setRecording", playlist, item })) {
              const offset = review.destinations.slice(0, index).reduce((n, d) => n + d.items.length, 0);
              go(Math.floor((offset + (prior < 0 ? current.items.length : prior)) / pageSize));
              form.reset();
            }
          }}>
            <label>Item number<input type="number" name="position" min="1" required /></label>
            <label>Title (optional)<input name="title" /></label>
            <label>Artist (optional)<input name="artist" /></label>
            <label>Album or version (optional)<input name="album" /></label>
            <button>Add recording</button>
          </form>
          <p>Enter an existing item number to revise its details.</p>
        </>
      )}
    </div>
  );
}

function Compare({ review, row, decide, page, setPage }: {
  page: number; setPage: (page: number) => void;
  review: Review; row: Exclude<Row, { status: "preparation" }>; decide: (d: Decision) => void;
}) {
  const [chosen, setChosen] = useState<Ref[]>(row.status === "found" ? [row.match]
    : row.status === "uncertain" ? row.candidates : []);
  const items = useMemo(() => review.destinations.flatMap((list, index) =>
    list.items.map(item => ({ item, label: list.label, ref: { playlist: index + 1, position: item.position } }))),
    [review.destinations]);
  const selected = new Set(chosen.map(sourceKey));
  return (
    <>
      <h5>Compare item {row.position} · <bdi>{row.title}</bdi></h5>
      <p>{row.artist || "Missing artist"}{row.album && " · " + row.album}</p>
      <p>Select one recording to confirm a match or several possible versions for later review.</p>
      {items.slice(page * pageSize, (page + 1) * pageSize).map(({ item, label, ref }) => (
        <label className={styles.option} key={sourceKey(ref)}>
          <input type="checkbox" checked={selected.has(sourceKey(ref))} onChange={e =>
            setChosen(e.target.checked ? [...chosen, ref] : chosen.filter(r => sourceKey(r) !== sourceKey(ref)))} />
          <span>
            <strong>{review.mode === "personal" && "#" + ref.playlist + " "}<bdi>{label}</bdi> · {item.position}</strong>
            {[item.title, item.artist, item.album].filter(Boolean).map((value, i) => <bdi key={i}> · {value}</bdi>)}
          </span>
        </label>
      ))}
      <Pager label="recording page" index={page} count={Math.ceil(items.length / pageSize)} change={setPage} />
      <p>{chosen.length} selected. Apply a decision before switching items or saving.</p>
      <div className={styles.bar}>
        <button className={styles.primary} disabled={chosen.length !== 1}
          onClick={() => decide({ status: "found", match: chosen[0] })}>Confirm found</button>
        <button onClick={() => decide({ status: "uncertain", candidates: chosen })}>Mark uncertain</button>
        <button onClick={() => decide({ status: "missing" })}>Mark missing</button>
        <button onClick={() => decide({ status: "skipped" })}>Skip intentionally</button>
        <button onClick={() => { setChosen([]); decide({ status: "unreviewed" }); }}>Reset decision</button>
      </div>
    </>
  );
}

function Workspace({ review, change }: { review: Review; change: (review: Review) => void }) {
  const [list, setList] = useState(0);
  const [attention, setAttention] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [destinationPage, setDestinationPage] = useState(0);
  const [error, setError] = useState("");
  const focus = useRef<HTMLButtonElement>(null);
  const filter = useRef<HTMLInputElement>(null);
  const overall = useMemo(() => totals(review), [review]);
  const source = review.source.playlists[list];
  const counts = useMemo(() => source ? totals(review, list + 1) : overall, [review, list, source, overall]);
  const rows = useMemo(() => {
    const all = source ? reviewRows(review, list + 1) : [];
    return attention ? all.filter(row => needsAttention(row.status)) : all;
  }, [attention, review, list, source]);
  const current = Math.min(cursor, Math.max(0, rows.length - 1));
  const page = Math.floor(current / pageSize);
  const row = rows[current];

  function edit(action: Action) {
    try {
      change(reviewReducer(review, action));
      setError("");
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check your selection.");
      return false;
    }
  }

  function move(index: number) {
    setCursor(index);
    setError("");
  }

  if (!source) return <p role="status">This list contains no playlists to review.</p>;
  return (
    <>
      <h5>{review.mode === "sample" ? "Fictional example" : "Personal review"} · {overall.total} source items</h5>
      {overall.preparation === overall.total && <p>No prepared tracks to review. Check your original export.</p>}
      <Counts counts={overall} />
      <p role="status" aria-atomic="true">Needs attention · {overall.attention} overall, {counts.attention} in this playlist.
        {row && " Item " + row.position + " · " + labels[row.status]}</p>
      <p>Your decisions do not verify a transfer or change any account.</p>
      <h5>Source {list + 1} · <bdi>{review.source.playlists[list].name}</bdi></h5>
      <Counts counts={counts} />
      <Pager label="playlist" index={list} count={review.source.playlists.length}
        change={i => { setList(i); move(0); }} />
      <label className={styles.option}>
        <input type="checkbox" checked={attention} ref={filter}
          onChange={e => { setAttention(e.target.checked); move(0); }} />
        Needs attention
      </label>
      <div className={styles.columns}>
        <div>
          <h5>Source items</h5>
          {!row && <p>{attention ? "No items need attention in this playlist." : "This playlist is empty."}</p>}
          {rows.slice(page * pageSize, (page + 1) * pageSize).map((item, offset) =>
            item.status === "preparation" ? (
              <p key={item.position}>Item {item.position} · Preparation skip · {item.reason === "invalid_title" ? "Invalid title" : "Unsupported item"}</p>
            ) : (
              <button key={item.position} ref={item === row ? focus : undefined} aria-pressed={item === row}
                className={styles.track} onClick={() => move(page * pageSize + offset)}>
                Item {item.position} · <bdi>{item.title}</bdi>
                <span>{labels[item.status]}</span>
              </button>
            )
          )}
          <Pager label="source page" index={page} count={Math.ceil(rows.length / pageSize)} change={i => move(i * pageSize)} />
        </div>
        <div>
          <h5>Destination</h5>
          <p>Item numbers distinguish repeated copies.</p>
          {review.mode === "personal" && (
            <DestinationEditor review={review} edit={edit} go={setDestinationPage} />
          )}
          {row && row.status !== "preparation" ? (
            <Compare key={list + ":" + row.position + ":" + row.status} row={row} review={review}
              page={destinationPage} setPage={setDestinationPage}
              decide={decision => {
                // Filtering may remove this row. Restore focus before the next keystroke.
                const applied = flushSync(() => edit({
                  type: "decide", source: { playlist: list + 1, position: row.position }, decision,
                }));
                if (applied) (focus.current ?? filter.current)?.focus();
              }} />
          ) : <p>Choose a prepared track to compare.</p>}
          {error && <p role="alert">{error}</p>}
        </div>
      </div>
    </>
  );
}

export default function TransferReview() {
  const picker = useRef<HTMLInputElement>(null);
  const operation = useRef<"open" | "resume">("open");
  const active = useRef<Worker | null>(null);
  const downloads = useRef(new Set<string>());
  const [review, setReview] = useState<Review>();
  const [session, setSession] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const stop = useCallback(() => {
    active.current?.terminate();
    active.current = null;
    for (const url of downloads.current) URL.revokeObjectURL(url);
    downloads.current.clear();
  }, []);

  const replace = useCallback((next?: Review) => {
    stop();
    setReview(next);
    setSession(i => i + 1);
    setDirty(false);
    setError("");
    setNotice(next ? "Review opened." : "Review cleared.");
    setBusy(false);
  }, [stop]);

  useEffect(() => {
    const hide = () => flushSync(() => replace());
    window.addEventListener("pagehide", hide);
    return () => {
      window.removeEventListener("pagehide", hide);
      stop();
    };
  }, [replace, stop]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function discard() {
    return !dirty || window.confirm("Discard unsaved review changes?");
  }

  function run(request: Request) {
    stop();
    setBusy(true);
    setNotice("");
    setError("");
    const failure = "Unable to process this review. Try again or refresh your offline copy.";
    try {
      const worker = new Worker(new URL("./review.worker.ts", import.meta.url), { type: "module" });
      active.current = worker;
      const finish = (reply: Reply) => {
        if (active.current !== worker) return;
        stop();
        setBusy(false);
        if ("error" in reply) return setError(reply.error);
        if ("review" in reply) {
          if (discard()) replace(reply.review);
          return;
        }
        const link = document.createElement("a");
        const url = URL.createObjectURL(reply.blob);
        const pending = downloads.current;
        pending.add(url);
        link.href = url;
        link.download = review?.mode === "sample" ? "light-patterns-example-review.json" : "light-patterns-review.json";
        try {
          link.click();
          setNotice("Download requested. Check the file before leaving.");
          setDirty(false);
        } finally {
          setTimeout(() => { if (pending.delete(url)) URL.revokeObjectURL(url); }, 0);
        }
      };
      worker.onerror = event => {
        event.preventDefault();
        finish({ error: failure });
      };
      worker.onmessageerror = () => finish({ error: failure });
      worker.onmessage = ({ data }: MessageEvent<Reply>) => finish(data);
      worker.postMessage(request);
    } catch {
      stop();
      setBusy(false);
      setError(failure);
    }
  }

  function pick(op: "open" | "resume") {
    operation.current = op;
    picker.current?.click();
  }

  return (
    <section aria-label="Review transfer" className={styles.panel} data-pagefind-ignore>
      <h4>Review transfer</h4>
      <p>Compare recordings yourself. Try a fictional example, open the JSON from step 2 (32 MiB max)
        or resume a saved review (64 MiB max). No sign-in or upload.</p>
      <p>Reviews stay in memory until you leave or clear them. Save to keep a private JSON copy
        of the source, destinations and decisions. Clearing leaves downloaded files on your device.</p>
      <div className={styles.bar}>
        <button onClick={() => { if (discard()) replace(reviewSample()); }}>Try example</button>
        <button className={styles.primary} onClick={() => pick("open")}>Open prepared list</button>
        <button onClick={() => pick("resume")}>Resume review</button>
        <input hidden type="file" ref={picker} aria-label="Review input" onChange={event => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) run({ op: operation.current, file });
        }} />
      </div>
      <div role="status">{busy ? "Processing review…" : notice}</div>
      {error && <p role="alert">{error}</p>}
      {review && (
        <fieldset disabled={busy} key={session}>
          <Workspace review={review} change={next => {
            setDirty(true);
            setNotice("Unsaved changes.");
            setError("");
            setReview(next);
          }} />
        </fieldset>
      )}
      {(review || busy) && (
        <div className={styles.bar}>
          {review && <button className={styles.primary} disabled={busy}
            onClick={() => run({ op: "save", review })}>Save review</button>}
          <button onClick={() => { if (discard()) replace(); }}>Clear review</button>
        </div>
      )}
    </section>
  );
}
