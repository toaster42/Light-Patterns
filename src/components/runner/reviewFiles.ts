import { maxItems } from "../../../transforms/spotify-to-yt-music.js";
import { ReviewError, sourceKey, startReview, type Prepared, type Review } from "./transferReview";

const mib = 1024 * 1024;
const reviewLimit = 64 * mib;

function check(valid: unknown, message = "Invalid playlist data. Check the file and try again."): asserts valid {
  if (!valid) throw new ReviewError(message);
}

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

// Fail on the first unexpected field. Never forward parser text or unknown metadata.
function fields(value: unknown, keys: string[]): asserts value is Record<string, unknown> {
  check(object(value) && Object.keys(value).every(key => keys.includes(key)));
}

function positive(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function nonblank(value: unknown) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateSource(value: unknown): asserts value is Prepared {
  check(object(value) && value.version === 1 && Array.isArray(value.playlists),
    "Choose a version 1 prepared track list from step 2.");
  fields(value, ["version", "playlists"]);
  let total = 0;
  for (const list of value.playlists) {
    fields(list, ["name", "tracks", "skipped"]);
    check(nonblank(list.name) && Array.isArray(list.tracks) && Array.isArray(list.skipped));
    const length = list.tracks.length + list.skipped.length;
    total += length;
    check(total <= maxItems, "Choose a list with at most 50,000 source entries, including skips.");
    // Unique, in-range positions across both arrays imply complete coverage.
    const seen = new Set<number>();
    function position(n: unknown) {
      check(positive(n) && n <= length && !seen.has(n), "Missing or repeated source position.");
      seen.add(n);
    }
    for (const track of list.tracks) {
      fields(track, ["position", "title", "artist", "album", "flags"]);
      position(track.position);
      check(nonblank(track.title) && typeof track.artist === "string" && typeof track.album === "string");
      check(Array.isArray(track.flags) && (track.artist.trim()
        ? track.flags.length === 0
        : track.artist === "" && track.flags.length === 1 && track.flags[0] === "missing_artist"));
    }
    for (const skip of list.skipped) {
      fields(skip, ["position", "reason"]);
      position(skip.position);
      check(skip.reason === "invalid_title" || skip.reason === "unsupported_item");
    }
  }
}

function validateReview(value: unknown): asserts value is Review {
  check(object(value) && value.kind === "light-patterns-transfer-review" && value.version === 1,
    "Choose a version 1 transfer review saved in step 3.");
  fields(value, ["kind", "version", "mode", "source", "destinations", "decisions"]);
  check(value.mode === "personal" || value.mode === "sample");
  validateSource(value.source);
  check(Array.isArray(value.destinations) && object(value.decisions));
  const destinations = new Set<string>();
  for (const [i, list] of value.destinations.entries()) {
    fields(list, ["label", "items"]);
    check(nonblank(list.label) && Array.isArray(list.items));
    for (const item of list.items) {
      fields(item, ["position", "title", "artist", "album"]);
      check(positive(item.position));
      for (const field of ["title", "artist", "album"]) {
        check(item[field] === undefined || typeof item[field] === "string");
      }
      const id = sourceKey({ playlist: i + 1, position: item.position });
      check(!destinations.has(id), "Repeated destination position.");
      destinations.add(id);
    }
  }
  function reserve(ref: unknown, used: Set<string>) {
    fields(ref, ["playlist", "position"]);
    check(positive(ref.playlist) && positive(ref.position));
    const id = sourceKey({ playlist: ref.playlist, position: ref.position });
    check(destinations.has(id) && !used.has(id), "Missing or repeated destination reference.");
    used.add(id);
  }

  const assigned = new Set<string>();
  let count = 0;
  for (const [i, list] of value.source.playlists.entries()) {
    for (const { position } of list.tracks) {
      const d = value.decisions[sourceKey({ playlist: i + 1, position })];
      check(object(d), "A source decision is missing.");
      if (d.status === "found") {
        fields(d, ["status", "match"]);
        reserve(d.match, assigned);
      } else if (d.status === "uncertain") {
        fields(d, ["status", "candidates"]);
        check(Array.isArray(d.candidates));
        const candidates = new Set<string>();
        for (const ref of d.candidates) reserve(ref, candidates);
      } else {
        fields(d, ["status"]);
        check(d.status === "unreviewed" || d.status === "missing" || d.status === "skipped");
      }
      count++;
    }
  }
  check(Object.keys(value.decisions).length === count, "Unexpected source decision.");
}

export async function openReview(file: Blob, op: "open" | "resume"): Promise<Review> {
  const limit = op === "open" ? 32 * mib : reviewLimit;
  check(file.size <= limit, `Choose a file of ${limit / mib} MiB or less.`);
  const bytes = await file.arrayBuffer();
  let data: unknown;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new ReviewError("Choose a valid UTF-8 JSON file.");
  }
  if (op === "open") {
    validateSource(data);
    return startReview(data);
  }
  validateReview(data);
  return data;
}

export function saveReview(review: Review) {
  validateReview(review);
  const blob = new Blob([JSON.stringify(review)], { type: "application/json" });
  check(blob.size <= reviewLimit, "Review exceeds 64 MiB. Reduce recording details before saving.");
  return blob;
}
