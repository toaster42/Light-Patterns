"use client";

import { useEffect, useRef, useState } from "react";
import { searchCatalog, type Guide } from "@/lib/search/local";
import styles from "./search.module.css";

type SearchState =
  | { phase: "idle" | "pending" | "error" }
  | { phase: "ready"; results: Guide[] };

export default function SearchField({ catalog }: { catalog: Guide[] }) {
  const input = useRef<HTMLInputElement>(null);
  const first = useRef<HTMLAnchorElement>(null);
  const [query, setQuery] = useState("");
  const [state, setState] = useState<SearchState>({ phase: "idle" });

  function change(value: string) {
    setQuery(value);
    setState({ phase: value.trim() ? "pending" : "idle" });
  }

  useEffect(() => {
    if (!query.trim()) return;
    let current = true;
    const timeout = window.setTimeout(() => {
      current = false;
      setState({ phase: "error" });
    }, 8000);
    const timer = window.setTimeout(async () => {
      try {
        const results = await searchCatalog(query.trim(), catalog);
        if (current) setState({ phase: "ready", results });
      } catch {
        if (current) setState({ phase: "error" });
      } finally {
        window.clearTimeout(timeout);
      }
    }, 180);
    return () => {
      current = false;
      window.clearTimeout(timer);
      window.clearTimeout(timeout);
    };
  }, [catalog, query]);

  const results = state.phase === "ready" ? state.results : [];
  return (
    <search className={styles.search} aria-label="Catalog">
      <div className={styles.field}>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
          stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round">
          <circle cx="10" cy="10" r="7" />
          <path d="m15 15 6 6" />
        </svg>
        <input
          ref={input}
          type="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          aria-label="Search guides and migrations"
          placeholder="Search guides and migrations"
          maxLength={180}
          onChange={(event) => change(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Escape") change("");
            if (event.key === "ArrowDown" && first.current) {
              event.preventDefault();
              first.current.focus();
            }
            if (event.key === "Enter") first.current?.click();
          }}
        />
        {query && (
          <button type="button" aria-label="Clear search" onClick={() => {
            change("");
            input.current?.focus();
          }}>Clear</button>
        )}
      </div>
      <p role="status">
        {state.phase === "pending" && "Searching…"}
        {state.phase === "error" && "Search unavailable. Browse the catalog below or reload to retry."}
        {state.phase === "ready" && (results.length
          ? `${results.length} ${results.length === 1 ? "result" : "results"}`
          : "No results. Try a service or task, such as Spotify or export.")}
      </p>
      {results.length > 0 && (
        <ul aria-label="Search results">
          {results.map((guide, index) => (
            <li key={guide.path}>
              <a href={guide.path} ref={index === 0 ? first : undefined}>
                <strong>{guide.title}</strong>
                <span>{guide.status} · Review date <time dateTime={guide.date}>{guide.date}</time></span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </search>
  );
}
