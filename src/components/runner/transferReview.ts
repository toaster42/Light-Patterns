import type { transform } from "../../../transforms/spotify-to-yt-music.js";

export type Prepared = ReturnType<typeof transform>;
type Playlist = Prepared["playlists"][number];
// Array ordinals are stable because playlists are never reordered or removed.
export type Ref = { playlist: number; position: number };
export type Recording = { position: number; title?: string; artist?: string; album?: string };
export type Destination = { label: string; items: Recording[] };
export type Decision =
  | { status: "unreviewed" | "missing" | "skipped" }
  | { status: "found"; match: Ref }
  | { status: "uncertain"; candidates: Ref[] };
export type Review = {
  kind: "light-patterns-transfer-review";
  version: 1;
  mode: "sample" | "personal";
  source: Prepared;
  destinations: Destination[];
  decisions: Record<string, Decision>;
};
export type Action =
  | { type: "decide"; source: Ref; decision: Decision }
  | { type: "addPlaylist"; label: string }
  | { type: "renamePlaylist"; playlist: number; label: string }
  | { type: "setRecording"; playlist: number; item: Recording };
export class ReviewError extends Error {}

export function sourceKey(ref: Ref) {
  return ref.playlist + ":" + ref.position;
}

export function startReview(source: Prepared, sample?: Destination[]): Review {
  const decisions: Review["decisions"] = {};
  source.playlists.forEach((list, index) => {
    for (const { position } of list.tracks) {
      decisions[sourceKey({ playlist: index + 1, position })] = { status: "unreviewed" };
    }
  });
  return {
    kind: "light-patterns-transfer-review", version: 1, source, decisions,
    mode: sample ? "sample" : "personal", destinations: sample ?? [],
  };
}

export function recording(review: Review, ref: Ref) {
  return review.destinations[ref.playlist - 1]?.items.find(i => i.position === ref.position);
}

export function reviewReducer(review: Review, action: Action): Review {
  if (action.type === "decide") {
    const { source, decision } = action;
    const key = sourceKey(source);
    if (!review.decisions[key]) throw new ReviewError("Choose a prepared track.");
    const refs = decision.status === "found" ? [decision.match]
      : decision.status === "uncertain" ? decision.candidates : [];
    if (refs.some(ref => !recording(review, ref))) {
      throw new ReviewError("Choose an existing destination item.");
    }
    if (new Set(refs.map(sourceKey)).size !== refs.length) {
      throw new ReviewError("Choose each candidate only once.");
    }
    if (decision.status === "found") {
      for (const other in review.decisions) {
        const d = review.decisions[other];
        if (other !== key && d.status === "found" && sourceKey(d.match) === sourceKey(decision.match)) {
          const [playlist, item] = other.split(":");
          throw new ReviewError(`Already assigned to source playlist ${playlist}, item ${item}.`);
        }
      }
    }
    return { ...review, decisions: { ...review.decisions, [key]: decision } };
  }

  if (review.mode === "sample") throw new ReviewError("Example destinations are fixed.");
  const destinations = review.destinations.slice();
  if ("label" in action && !action.label.trim()) throw new ReviewError("Enter a playlist label.");
  if (action.type === "addPlaylist") {
    destinations.push({ label: action.label.trim(), items: [] });
  } else {
    const index = action.playlist - 1;
    const list = destinations[index];
    if (!list) throw new ReviewError("Choose a destination playlist.");
    if (action.type === "renamePlaylist") {
      destinations[index] = { ...list, label: action.label.trim() };
    } else {
      const { item } = action;
      if (!Number.isSafeInteger(item.position) || item.position < 1) {
        throw new ReviewError("Enter a positive whole item number.");
      }
      const items = list.items.slice();
      const i = items.findIndex(r => r.position === item.position);
      items[i < 0 ? items.length : i] = item;
      destinations[index] = { ...list, items };
    }
  }
  return { ...review, destinations };
}

export type Row =
  | (Playlist["tracks"][number] & Decision)
  | (Playlist["skipped"][number] & { status: "preparation" });

export function reviewRows(review: Review, playlist: number): Row[] {
  const { tracks, skipped } = review.source.playlists[playlist - 1];
  const rows: Row[] = Array(tracks.length + skipped.length);
  for (const track of tracks) {
    const key = sourceKey({ playlist, position: track.position });
    rows[track.position - 1] = { ...track, ...review.decisions[key] };
  }
  for (const skip of skipped) rows[skip.position - 1] = { ...skip, status: "preparation" };
  return rows;
}

export function needsAttention(status: Row["status"]) {
  return status === "unreviewed" || status === "uncertain" || status === "missing";
}

export function totals(review: Review, playlist?: number) {
  const counts = {
    total: 0, found: 0, uncertain: 0, missing: 0, skipped: 0,
    unreviewed: 0, preparation: 0, attention: 0,
  };
  const lists = review.source.playlists;
  for (let id = playlist ?? 1; id <= (playlist ?? lists.length); id++) {
    const list = lists[id - 1];
    counts.total += list.tracks.length + list.skipped.length;
    counts.preparation += list.skipped.length;
    for (const { position } of list.tracks) {
      const { status } = review.decisions[sourceKey({ playlist: id, position })];
      counts[status]++;
      if (needsAttention(status)) counts.attention++;
    }
  }
  return counts;
}
