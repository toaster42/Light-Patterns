import assert from "node:assert/strict";
import { test } from "node:test";
import { reviewSample } from "../../src/components/runner/reviewSample";
import {
  needsAttention, reviewReducer, reviewRows, startReview, totals,
  type Decision, type Review,
} from "../../src/components/runner/transferReview";

const ref = (playlist: number, position: number) => ({ playlist, position });
const found = (playlist: number, position: number): Decision =>
  ({ status: "found", match: ref(playlist, position) });
const decide = (review: Review, playlist: number, position: number, decision: Decision) =>
  reviewReducer(review, { type: "decide", source: ref(playlist, position), decision });

test("the partial example accounts for every occurrence before and after resume", () => {
  let r = reviewSample();
  assert.deepEqual(totals(r), {
    total: 8, found: 0, uncertain: 0, missing: 0, skipped: 0,
    unreviewed: 6, preparation: 2, attention: 6,
  });
  r = decide(r, 1, 1, found(1, 1));
  r = decide(r, 1, 3, { status: "uncertain", candidates: [ref(1, 3), ref(1, 4)] });
  r = decide(r, 1, 4, { status: "missing" });
  r = decide(r, 2, 1, { status: "skipped" });
  r = decide(r, 2, 3, { status: "uncertain", candidates: [ref(2, 1)] });
  assert.deepEqual(totals(r), {
    total: 8, found: 1, uncertain: 2, missing: 1, skipped: 1,
    unreviewed: 1, preparation: 2, attention: 4,
  });
  const rows = reviewRows(r, 1);
  assert.deepEqual(rows.map(row => row.status), ["found", "preparation", "uncertain", "missing"]);
  assert.deepEqual(rows.filter(row => needsAttention(row.status)).map(row => row.position), [3, 4]);
  assert.deepEqual(r.source.playlists[0].tracks[1].flags, ["missing_artist"]);
  const resumed = decide(JSON.parse(JSON.stringify(r)), 2, 4, { status: "missing" });
  assert.equal(totals(resumed).attention, 4);
  assert.equal(totals(resumed).missing, 2);
  assert.equal(totals(resumed).unreviewed, 0);
  assert.deepEqual(resumed.decisions["1:3"], r.decisions["1:3"]);
  assert.equal(totals(r).unreviewed, 1);
});

test("only a confirmed match reserves an occurrence and reset releases it", () => {
  const r = decide(reviewSample(), 1, 1, found(1, 1));
  assert.throws(() => decide(r, 1, 4, found(1, 1)), /playlist 1.*item 1/i);
  assert.equal(r.decisions["1:4"].status, "unreviewed");
  assert.deepEqual(r.decisions["1:1"], found(1, 1));
  assert.throws(() => decide(r, 1, 2, { status: "missing" }), /track/i);
  assert.throws(() => decide(r, 1, 4, found(2, 3)), /destination/i);
  const reset = decide(r, 1, 1, { status: "unreviewed" });
  const candidate = decide(reset, 1, 1, { status: "uncertain", candidates: [ref(1, 1)] });
  assert.equal(totals(decide(candidate, 1, 4, found(1, 1))).found, 1);
});

test("same-named and empty playlists keep independent identities across edits", () => {
  const [list] = reviewSample().source.playlists;
  let r = startReview({ version: 1, playlists: [list, list, { name: "Empty", tracks: [], skipped: [] }] });
  assert.equal(totals(r, 3).total, 0);
  for (const playlist of [1, 2]) {
    r = reviewReducer(r, { type: "addPlaylist", label: "Same" });
    r = reviewReducer(r, { type: "setRecording", playlist, item: { position: 1 } });
    r = decide(r, playlist, 1, found(playlist, 1));
  }
  r = reviewReducer(r, { type: "renamePlaylist", playlist: 1, label: "Changed" });
  assert.equal(totals(r).found, 2);
  assert.equal(totals(r, 1).found, 1);
  assert.deepEqual(r.decisions["1:1"], found(1, 1));
  assert.deepEqual(r.decisions["2:1"], found(2, 1));
  assert.throws(() => reviewReducer(r, { type: "setRecording", playlist: 1, item: { position: 0 } }));
});
