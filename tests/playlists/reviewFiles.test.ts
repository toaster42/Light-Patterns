import assert from "node:assert/strict";
import { test } from "node:test";
import { openReview, saveReview } from "../../src/components/runner/reviewFiles";
import { reviewSample } from "../../src/components/runner/reviewSample";
import { ReviewError } from "../../src/components/runner/transferReview";

const file = (value: unknown) => new Blob([JSON.stringify(value)]);

test("one file restores the partial review and keeps prepared and sample modes distinct", async () => {
  const review = reviewSample();
  const ref = (position: number) => ({ playlist: 1, position });
  review.decisions["1:1"] = { status: "found", match: ref(1) };
  review.decisions["1:3"] = { status: "uncertain", candidates: [ref(3), ref(4)] };
  const saved = saveReview(review);
  assert.equal(saved.type, "application/json");
  assert.deepEqual(await openReview(saved, "resume"), review);
  const personal = await openReview(file(review.source), "open");
  assert.equal(personal.mode, "personal");
  assert.equal(personal.decisions["1:1"].status, "unreviewed");
  assert.deepEqual(personal.destinations, []);
  assert.deepEqual(await openReview(saveReview(personal), "resume"), personal);
  await assert.rejects(openReview(saved, "open"), ReviewError);
  await assert.rejects(openReview(file(review.source), "resume"), ReviewError);
});

test("prepared input requires dense original positions, valid metadata and skip reasons", async () => {
  const source = reviewSample().source;
  const [first] = source.playlists;
  for (const change of [
    { skipped: [] },
    { skipped: [{ position: 1, reason: "invalid_title" }] },
    { skipped: [{ position: 2, reason: "unknown" }] },
    { tracks: first.tracks.map(t => ({ ...t, flags: [] })) },
    { tracks: first.tracks.map(t => ({ ...t, title: " " })) },
    { tracks: first.tracks.map(t => ({ ...t, owner: "private" })) },
  ]) {
    await assert.rejects(openReview(file({ version: 1, playlists: [{ ...first, ...change }] }), "open"), ReviewError);
  }
  const empty = await openReview(file({ version: 1, playlists: [] }), "open");
  assert.deepEqual(empty.decisions, {});
});

test("invalid references, double assignments and decisions on skips cannot resume", async () => {
  const review = reviewSample();
  const found = { status: "found", match: { playlist: 1, position: 1 } };
  const base = { ...review.decisions, "1:1": found };
  for (const decisions of [
    {}, { ...base, "1:4": found }, { ...base, "1:2": found },
    { ...base, "1:1": { ...found, status: "missing" } },
    { ...base, "1:1": { ...found, match: { playlist: 2, position: 3 } } },
    { ...base, "1:3": { status: "uncertain", candidates: [found.match, found.match] } },
    { ...base, "1:3": { status: "invented" } },
  ]) {
    await assert.rejects(openReview(file({ ...review, decisions }), "resume"), ReviewError);
  }
  for (const change of [
    { version: 2 }, { kind: "unknown" }, { mode: "unknown" }, { counts: { found: 100 } },
    { destinations: [{ label: "A", items: [{ position: 1 }, { position: 1 }] }] },
  ]) {
    await assert.rejects(openReview(file({ ...review, ...change }), "resume"), ReviewError);
  }
});

test("reject oversize files before reading and enforce the source limit including skips", async () => {
  for (const [op, mib] of [["open", 32], ["resume", 64]] as const) {
    const over = new Blob();
    Object.defineProperty(over, "size", { value: mib * 1024 * 1024 + 1 });
    over.arrayBuffer = () => { throw new Error("read oversized file"); };
    await assert.rejects(openReview(over, op), new RegExp(mib + " MiB"));
  }
  const list = { name: "A", tracks: [], skipped: Array.from({ length: 50_000 },
    (_, i) => ({ position: i + 1, reason: "invalid_title" })) };
  const atLimit = { version: 1, playlists: [list] };
  assert.deepEqual((await openReview(file(atLimit), "open")).decisions, {});
  atLimit.playlists.push({ ...list, skipped: list.skipped.slice(0, 1) });
  await assert.rejects(openReview(file(atLimit), "open"), /50,000/);
});

test("invalid encoding and parser errors never echo private text", async () => {
  const bad = new Blob(['{"private":"', new Uint8Array([255]), '"}']);
  await assert.rejects(openReview(bad, "resume"), /UTF-8/);
  await assert.rejects(openReview(new Blob(["private-canary"]), "open"),
    (e) => e instanceof ReviewError && !e.message.includes("private-canary"));
});
