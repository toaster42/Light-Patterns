import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { unzipSync } from "fflate";
import manifest from "../../extension/manifest.json";
import { archive } from "../../scripts/extension/archive";

const stage = "build/store/stage";

test("Chrome ZIP has portable root entries, normalized dates and identical payloads", () => {
  const zip = archive(stage);
  const files = unzipSync(zip);
  assert.deepEqual(Object.keys(files), [
    "content.js", "icons/icon-128.png", "icons/icon-16.png", "icons/icon-32.png",
    "icons/icon-48.png", "manifest.json", "popup.html", "popup.js",
  ]);
  for (const [file, bytes] of Object.entries(files)) {
    assert.deepEqual(Buffer.from(bytes), readFileSync(join(stage, file)));
  }
  assert.equal(Buffer.from(zip).readUInt16LE(12), 0x2821); // DOS date 2000-01-01
  assert.deepEqual(archive(stage), zip);
});

test("reject stale, incomplete, privileged, misversioned and misdirected store builds", (t) => {
  const root = mkdtempSync(join(tmpdir(), "light-patterns-zip-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  cpSync(stage, root, { recursive: true });
  const extra = join(root, "popup.js.map");
  writeFileSync(extra, "private");
  assert.throws(() => archive(root), /Unexpected/);
  rmSync(extra);
  const file = join(root, "manifest.json");
  const store = JSON.parse(readFileSync(file, "utf8"));
  assert.equal(store.version, manifest.version);
  for (const change of [
    { version: "999.0" }, { permissions: ["tabs"] },
    { host_permissions: ["<all_urls>"] }, { action: { default_popup: "missing.html" } },
  ]) {
    writeFileSync(file, JSON.stringify({ ...store, ...change }));
    assert.throws(() => archive(root));
  }
  writeFileSync(file, JSON.stringify(store));
  const popup = join(root, "popup.js");
  const js = readFileSync(popup, "utf8");
  writeFileSync(popup, js.replace("light-patterns.vercel.app", "preview.example.org"));
  assert.throws(() => archive(root), /destination/);
  writeFileSync(popup, js);
  const icon = join(root, "icons/icon-16.png");
  writeFileSync(icon, readFileSync(join(root, "icons/icon-32.png")));
  assert.throws(() => archive(root), /icon-16/);
  rmSync(icon);
  assert.throws(() => archive(root), /icon-16/);
});
