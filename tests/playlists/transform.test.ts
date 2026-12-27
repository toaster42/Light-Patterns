import assert from "node:assert/strict";
import { test } from "node:test";
import { preparePlaylist, transform } from "../../transforms/spotify-to-yt-music.js";

test("the versioned list preserves order and reports skips without leaking raw fields", () => {
  const song = { track: { trackName: " Rain ", artistName: " Grey ", uri: "private" } };
  const items = [
    song,
    { episode: { name: "private" } },
    { track: { trackName: "  ", artistName: "Grey" } },
    song,
    { track: { trackName: "Sky", artistName: 3, albumName: " Dawn " } },
  ];
  const input = { playlists: [
    { name: " Morning ", items, owner: "private" },
    { name: "Morning", items: [] },
    { name: " ", items: [{ track: { trackName: "Rain" } }] },
  ] };
  assert.deepEqual(transform(input), {
    version: 1,
    playlists: [
      {
        name: "Morning",
        tracks: [
          { position: 1, title: "Rain", artist: "Grey", album: "", flags: [] },
          { position: 4, title: "Rain", artist: "Grey", album: "", flags: [] },
          { position: 5, title: "Sky", artist: "", album: "Dawn", flags: ["missing_artist"] },
        ],
        skipped: [
          { position: 2, reason: "unsupported_item" },
          { position: 3, reason: "invalid_title" },
        ],
      },
      { name: "Morning", tracks: [], skipped: [] },
      {
        name: "Playlist 3",
        tracks: [{ position: 1, title: "Rain", artist: "", album: "", flags: ["missing_artist"] }],
        skipped: [],
      },
    ],
  });
  assert.equal(song.track.trackName, " Rain ");
});

test("unusable entries are distinct from an empty library or a malformed playlist", () => {
  for (const invalid of [null, [], { tracks: [] }, { playlists: {} }]) {
    assert.throws(() => transform(invalid), /Playlist1.json/);
  }
  for (const bad of [null, {}, { name: "B", items: {} }, { name: 42, items: [] }]) {
    assert.throws(() => transform({ playlists: [{ name: "A", items: [] }, bad] }), /Playlist 2/);
  }
  assert.deepEqual(transform({ playlists: [] }).playlists, []);
  const items = [null, { track: {} }, { track: { trackName: 42 } }, { track: null }];
  const [playlist] = transform({ playlists: [{ name: "A", items }] }).playlists;
  assert.deepEqual(playlist.tracks, []);
  assert.deepEqual(playlist.skipped, [
    { position: 1, reason: "unsupported_item" },
    { position: 2, reason: "invalid_title" },
    { position: 3, reason: "invalid_title" },
    { position: 4, reason: "unsupported_item" },
  ]);
});

test("the 50,000 item limit spans playlists and counts unsupported entries", () => {
  const first = { name: "A", items: Array(49_999).fill(null) };
  const second = { name: "B", items: [{ track: { trackName: "X", artistName: " " } }] };
  const data = { playlists: [first, second] };
  assert.deepEqual(transform(data).playlists[1].tracks[0].flags, ["missing_artist"]);
  second.items.push(second.items[0]);
  assert.throws(() => transform(data), /50,000/);
});

test("reject malformed bytes and archives with safe diagnostics, then retry", async () => {
  const badBytes = new Blob(['{"playlists":[],"private":"', new Uint8Array([255]), '"}']);
  await assert.rejects(preparePlaylist(badBytes), /UTF-8/);
  await assert.rejects(preparePlaylist(new Blob(["PK\x03\x04"])), /ZIP/);
  await assert.rejects(preparePlaylist(new Blob(["private"])), (error: Error) => {
    assert.doesNotMatch(error.message, /private/);
    return /JSON/.test(error.message);
  });
  const file = new File(['{"playlists":[]}'], "other.txt", { type: "text/plain" });
  assert.deepEqual(await preparePlaylist(file), { version: 1, playlists: [] });
});

test("accept exactly 10 MiB and reject one byte more before reading", async () => {
  const limit = 10 * 1024 * 1024;
  const valid = new Blob(['{"playlists":[]}'.padEnd(limit)]);
  assert.deepEqual((await preparePlaylist(valid)).playlists, []);
  const oversized = new Blob([valid, " "]);
  let read = false;
  oversized.arrayBuffer = async () => {
    read = true;
    throw new Error("unexpected read");
  };
  await assert.rejects(preparePlaylist(oversized), /10 MiB/);
  assert.equal(read, false);
});
