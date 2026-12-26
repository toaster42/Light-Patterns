import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { catalog, validateRules } from "../build/contracts";
import rules from "../rules/live.json";
import services from "../services.json";
import manifest from "../manifest.json";

test("reject ambiguous, unreviewed or programmable rules", () => {
  const r = rules[0];
  assert.throws(() => validateRules([r, r]));
  for (const invalid of [{ review: undefined }, { banner: "button[" }, { script: "run()" },
    { preset: "custom" }, { css: "body{}" }, { host: "*.example.org" }, { reject: r.accept }]) {
    assert.throws(() => validateRules([{ ...r, ...invalid }]));
  }
});

test("service references and release origin", () => {
  assert.throws(() => catalog({ "example.org": "missing" }, "https://example.org", true));
  for (const origin of ["http://localhost:3000", "http://example.org", "https://example.org/path"]) {
    assert.throws(() => catalog(services, origin, true));
  }
  assert.equal(catalog(services, "https://example.org", true)["www.spotify.com"].length, 3);
});

test("unpacked files and permissions", () => {
  const folder = "build/extension/";
  assert.deepEqual(readdirSync(folder).sort(), ["content.js", "manifest.json", "popup.html", "popup.js"]);
  assert.deepEqual(JSON.parse(readFileSync(folder + "manifest.json", "utf8")), manifest);
  assert.deepEqual(manifest.permissions, ["activeTab", "scripting"]);
  assert.equal("host_permissions" in manifest, false);
  for(const file of ["popup.js","content.js"]) assert.doesNotMatch(readFileSync(folder + file, "utf8"), /fixture|localStorage|chrome\.storage|fetch\(/);
});

test("store staging isolates consent tools from pilot guides", () => {
  const folder = "build/store/stage/";
  const pilot = readFileSync("build/extension/popup.js", "utf8");
  assert.match(pilot, /spotify\.com/);
  const args = ["--import", "tsx", "extension/build/index.ts", "--store"];
  const env = { ...process.env, PWA_ORIGIN: "https://light-patterns.vercel.app" };
  execFileSync(process.execPath, args, { env });
  const store = JSON.parse(readFileSync(folder + "manifest.json", "utf8"));
  assert.equal(store.version, manifest.version);
  assert.deepEqual(store.permissions, ["activeTab", "scripting"]);
  assert.equal("host_permissions" in store, false);
  assert.equal("content_scripts" in store, false);
  for (const size of [16, 32, 48, 128]) {
    const icon = readFileSync(folder + store.icons[size]);
    assert.equal(icon.readUInt32BE(16), size);
    assert.equal(icon.readUInt32BE(20), size);
  }
  const popup = readFileSync(folder + "popup.js", "utf8");
  assert.ok(popup.includes(env.PWA_ORIGIN + "/#report"));
  const ui = popup + readFileSync(folder + "popup.html", "utf8") + store.description;
  assert.doesNotMatch(ui, /localhost|spotify|youtube|guides|migrations|\/patterns\//i);
  assert.equal(readFileSync("build/extension/popup.js", "utf8"), pilot);
  assert.throws(() => execFileSync(process.execPath, args, {
    env: { ...env, PWA_ORIGIN: "https://preview.example.org" }, stdio: "pipe",
  }), /PWA_ORIGIN/);
});
