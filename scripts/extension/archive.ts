import assert from "node:assert/strict";
import { unzipSync, zipSync } from "fflate";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import manifest from "../../extension/manifest.json";

const sizes = [16, 32, 48, 128];
const icons = Object.fromEntries(sizes.map(size => [size, `icons/icon-${size}.png`]));
const entries = ["manifest.json", "popup.html", "popup.js", "content.js", ...Object.values(icons)].sort();

function validate(files: Record<string, Buffer>) {
  const store = JSON.parse(files["manifest.json"].toString("utf8"));
  assert.match(manifest.version, /^\d+(\.\d+){0,3}$/);
  const digits = manifest.version.split(".");
  assert(digits.some(n => Number(n) > 0) &&
    digits.every(n => String(Number(n)) === n && Number(n) <= 65535), "Invalid Chrome version");
  assert.deepEqual(store, {
    manifest_version: 3,
    version: manifest.version,
    name: manifest.name,
    description: store.description,
    permissions: ["activeTab", "scripting"],
    icons,
    action: { default_popup: "popup.html", default_title: manifest.name, default_icon: icons },
  });
  assert.equal(typeof store.description, "string");
  assert(store.description.length > 0 && store.description.length <= 132);
  for (const size of sizes) {
    const file = icons[size];
    const png = files[file];
    assert(png.length >= 24 && png.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) &&
      png.toString("ascii", 12, 16) === "IHDR" &&
      png.readUInt32BE(16) === size && png.readUInt32BE(20) === size, "Invalid " + file);
  }
  const html = files["popup.html"].toString("utf8");
  const popup = files["popup.js"].toString("utf8");
  const code = html + popup + files["content.js"].toString("utf8");
  assert.match(html, /<script src="popup\.js"><\/script>/);
  assert.match(popup, /"content\.js"/);
  assert.doesNotMatch(code, /sourceMappingURL|chrome\.storage|localStorage|\bfetch\s*\(/);
  assert.doesNotMatch(html + popup + store.description, /localhost|spotify|youtube|guides|migrations|\/patterns\//i);
  assert.deepEqual(code.match(/https?:\/\/[^\s"'<>]+/g), [
    "https://github.com/toaster42/Light-Patterns/issues/new",
    "https://light-patterns.vercel.app/#report",
  ], "Unexpected store destination");
}

export function archive(root: string) {
  const files: Record<string, Buffer> = {};
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    const name = relative(root, join(entry.parentPath, entry.name)).split(sep).join("/");
    if (entry.isDirectory() && name === "icons") continue;
    assert(entry.isFile() && entries.includes(name), "Unexpected store entry " + name);
  }
  for (const name of entries) {
    files[name] = readFileSync(join(root, name));
    assert(files[name].length, "Empty store entry " + name);
  }
  validate(files);
  // ZIP stores local clock fields. Use local midnight in every build timezone.
  const zip = zipSync(files, { mtime: new Date(2000, 0, 1), level: 9 });
  const unpacked = unzipSync(zip);
  assert.deepEqual(Object.keys(unpacked), entries);
  for (const name of entries) assert(files[name].equals(unpacked[name]), "ZIP mismatch " + name);
  return zip;
}
