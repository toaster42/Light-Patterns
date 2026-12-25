import { cpSync, existsSync, writeFileSync } from "node:fs";
import { buildSync } from "esbuild";
import { inventory } from "./inventory";

// Bundle separately after Pagefind so the worker and the catalog share one build ID.
const snapshot = inventory();
if (!snapshot.urls.some((url) => url.startsWith("/icons/"))) {
  throw new Error("No install icons found in public/icons");
}
buildSync({
  entryPoints: ["src/app/sw.ts"],
  outfile: "public/sw.js",
  define: { __PWA_VERSION__: JSON.stringify(snapshot.version) },
  bundle: true,
  minify: true,
  target: "es2020",
});
writeFileSync("public/offline-inventory.json", JSON.stringify(snapshot));
// The hosting adapter has already collected public files at this point.
if (existsSync(".next/output/static")) {
  for (const file of ["pagefind", "sw.js", "offline-inventory.json"]) {
    cpSync("public/" + file, ".next/output/static/" + file, { recursive: true });
  }
}
console.log(`Offline inventory: ${snapshot.urls.length} resources for ${snapshot.version}`);
