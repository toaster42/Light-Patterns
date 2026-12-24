import { test } from "node:test";
import assert from "node:assert/strict";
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
