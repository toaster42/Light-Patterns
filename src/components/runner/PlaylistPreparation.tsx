import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { playlistSample } from "./playlistSample";
import type { Reply } from "./playlist.worker";
import styles from "./playlist.module.css";

const pageSize = 10;
const failure = "Could not start playlist preparation. Try again or refresh your offline copy.";
function summarize({ list, download }: Exclude<Reply, { error: string }>) {
  const { playlists } = list;
  const skipped = playlists.flatMap((p, i) => p.skipped.map((s) => ({ ...s, playlist: i + 1 })));
  const count = playlists.reduce((n, p) => n + p.tracks.length, 0);
  const flagged = playlists.reduce((n, p) => n + p.tracks.filter((t) => t.flags.length).length, 0);
  const tracks = count === 1 ? "1 track" : count + " tracks";
  return { playlists, download, skipped, count, flagged, tracks };
}

type Prepared = ReturnType<typeof summarize>;
type State =
  | { phase: "idle" | "processing" }
  | { phase: "error"; message: string }
  | { phase: "preview" | "empty"; sample: boolean; result: Prepared };

function Pager({ label, total, index, change }: {
  label: string;
  total: number;
  index: number;
  change: (next: number) => void;
}) {
  if (total <= 1) return null;
  return (
    <div className={styles.controls}>
      <button disabled={!index} onClick={() => change(index - 1)}>Previous {label}</button>
      <span aria-live="polite">{index + 1} of {total}</span>
      <button disabled={index + 1 === total} onClick={() => change(index + 1)}>Next {label}</button>
    </div>
  );
}

function Preview({ result, save }: {
  result: Prepared;
  save: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [page, setPage] = useState(0);
  const [report, setReport] = useState(0);
  const { playlists, skipped, count, tracks } = result;
  const selected = playlists[index];

  return (
    <div className={styles.preview}>
      {skipped.length > 0 && (
        <div className={styles.report}>
          <h4>Skip report</h4>
          <ul>
            {skipped.slice(report * pageSize, (report + 1) * pageSize).map((skip) => (
              <li key={skip.playlist + "-" + skip.position}>
                <span>Playlist {skip.playlist} · Item {skip.position}</span>
                <strong>{skip.reason === "invalid_title" ? "Invalid title" : "Unsupported item"}</strong>
              </li>
            ))}
          </ul>
          <Pager label="skip page" index={report} total={Math.ceil(skipped.length / pageSize)} change={setReport} />
        </div>
      )}
      {selected && (
        <>
          <div aria-live="polite">
            <h4>Playlist {index + 1} · <bdi>{selected.name}</bdi></h4>
            <p>{selected.tracks.length} ready · {selected.skipped.length} skipped</p>
          </div>
          <Pager label="playlist" index={index} total={playlists.length}
            change={(next) => { setIndex(next); setPage(0); }} />
          <ol className={styles.tracks}>
            {selected.tracks.slice(page * pageSize, (page + 1) * pageSize).map((track) => (
              <li key={track.position}>
                <span>#{track.position}</span>
                <div>
                  <strong><bdi>{track.title}</bdi></strong>
                  <div>
                    {track.artist ? <bdi>{track.artist}</bdi> : <em>Missing artist</em>}
                    {track.album && <> · <bdi>{track.album}</bdi></>}
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <Pager label="page" index={page} total={Math.ceil(selected.tracks.length / pageSize)} change={setPage} />
        </>
      )}
      {count > 0 && (
        <>
          <p>Clearing the preview leaves saved files on your device.</p>
          <button className={styles.primary} onClick={save}>
            Save {tracks}{skipped.length ? " with skip report" : ""}
          </button>
        </>
      )}
    </div>
  );
}

export default function PlaylistPreparation() {
  const picker = useRef<HTMLInputElement>(null);
  const active = useRef<Worker | null>(null);
  const downloads = useRef(new Set<string>());
  const [state, setState] = useState<State>({ phase: "idle" });

  const stop = useCallback(() => {
    active.current?.terminate();
    active.current = null;
    for (const url of downloads.current) URL.revokeObjectURL(url);
    downloads.current.clear();
  }, []);

  const clear = useCallback(() => {
    stop();
    setState({ phase: "idle" });
  }, [stop]);

  useEffect(() => {
    // A browser history entry can keep the page alive after navigation.
    const hide = () => flushSync(clear);
    window.addEventListener("pagehide", hide);
    return () => {
      window.removeEventListener("pagehide", hide);
      stop();
    };
  }, [clear, stop]);

  function start(file?: File) {
    stop();
    setState({ phase: "processing" });
    try {
      const worker = new Worker(new URL("./playlist.worker.ts", import.meta.url), { type: "module" });
      active.current = worker;
      const finish = (reply: Reply) => {
        if (active.current !== worker) return;
        stop();
        if ("error" in reply) {
          setState({ phase: "error", message: reply.error });
        } else {
          const result = summarize(reply);
          setState({ phase: result.count ? "preview" : "empty", result, sample: !file });
        }
      };
      worker.onerror = (event) => {
        event.preventDefault();
        finish({ error: failure });
      };
      worker.onmessageerror = () => finish({ error: failure });
      worker.onmessage = ({ data }: MessageEvent<Reply>) => finish(data);
      worker.postMessage(file ?? new Blob([JSON.stringify(playlistSample)]));
    } catch {
      stop();
      setState({ phase: "error", message: failure });
    }
  }

  function save() {
    if (state.phase !== "preview") return;
    const link = document.createElement("a");
    const url = URL.createObjectURL(state.result.download);
    const pending = downloads.current;
    pending.add(url);
    link.href = url;
    link.download = state.sample ? "light-patterns-sample.json" : "light-patterns-tracks.json";
    try {
      link.click();
    } finally {
      setTimeout(() => {
        if (pending.delete(url)) URL.revokeObjectURL(url);
      }, 0);
    }
  }

  return (
    <section aria-label="Playlist preparation" className={styles.panel} data-pagefind-ignore>
      <h4>Prepare playlists on this device</h4>
      <p>Try a fictional sample or choose one extracted <strong>Playlist1.json</strong> file.
        Your data stays in memory until you clear it, replace it or leave. Nothing is uploaded.
        Keep any JSON you save private because it includes playlist details.</p>
      <p>Up to 10 MiB and 50,000 items. ZIP files and liked songs from YourLibrary.json are unsupported.</p>
      <div className={styles.controls}>
        <button onClick={() => start()}>Try sample</button>
        <button className={styles.primary} onClick={() => picker.current?.click()}>Choose file</button>
        <input hidden type="file" ref={picker} aria-label="Playlist file"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) start(file);
          }} />
        <button className={styles.clear} onClick={clear}>Clear</button>
      </div>
      <div role="status" aria-atomic="true" className={styles.summary}>
        {state.phase === "processing" && "Preparing playlists…"}
        {"result" in state && (
          <p>
            {state.sample ? "Fictional sample" : "Your file"} · {state.result.tracks} ready · {state.result.skipped.length} skipped · {state.result.flagged} flagged for review
          </p>
        )}
        {state.phase === "empty" && (
          <p>{state.result.skipped.length ? "No usable tracks" : "No tracks to prepare"}. Choose another file.</p>
        )}
      </div>
      {state.phase === "error" && <p role="alert" className={styles.report}>{state.message}</p>}
      {"result" in state && <Preview result={state.result} save={save} />}
    </section>
  );
}
