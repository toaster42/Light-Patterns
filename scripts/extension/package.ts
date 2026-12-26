import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { unzipSync } from "fflate";
import manifest from "../../extension/manifest.json";
import { archive } from "./archive";

const root = "build/store";
const zip = archive(join(root, "stage"));
const filename = `light-patterns-chrome-${manifest.version}.zip`;
const file = join(root, filename);
const extracted = join(root, "extracted");
rmSync(extracted, { recursive: true, force: true });
mkdirSync(join(extracted, "icons"), { recursive: true });
for (const [path, bytes] of Object.entries(unzipSync(zip))) {
  writeFileSync(join(extracted, path), bytes);
}
writeFileSync(file, zip);
const hash = createHash("sha256").update(readFileSync(file)).digest("hex");
writeFileSync(file + ".sha256", `${hash}  ${filename}\n`);
console.log(`${file}  SHA-256 ${hash}`);
