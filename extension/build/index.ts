import { build } from "esbuild";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { validateRules, catalog } from "./contracts";
import { checkEvidence } from "./review";
import live from "../rules/live.json";
import services from "../services.json";
import manifest from "../manifest.json";

const production = "https://light-patterns.vercel.app";

function stageManifest(out: string) {
  const icons: Record<number, string> = {};
  mkdirSync(out + "icons");
  for (const size of [16, 32, 48, 128]) {
    const path = `icons/icon-${size}.png`;
    copyFileSync("extension/" + path, out + path);
    icons[size] = path;
  }
  const store = {
    ...manifest,
    description: "Give cookie choices equal visual weight on reviewed pages. Undo changes or report a banner without making a consent choice.",
    icons,
    action: { ...manifest.action, default_icon: icons },
  };
  writeFileSync(out + "manifest.json", JSON.stringify(store, null, 2) + "\n");
}

async function main() {
  const store = process.argv[2] === "--store";
  if (process.argv.length !== (store ? 3 : 2)) throw Error("Expected only the optional --store flag");
  if (store && process.env.PWA_ORIGIN !== undefined && process.env.PWA_ORIGIN !== production) {
    throw Error("Store PWA_ORIGIN must be " + production);
  }
  const rules = validateRules(live);
  rules.forEach((rule) => checkEvidence(rule));
  const origin = store ? production : process.env.PWA_ORIGIN ?? "http://localhost:3000";
  const guides = store ? null : catalog(services, origin, process.env.NODE_ENV === "production");
  const out = store ? "build/store/stage/" : "build/extension/";
  if (store) rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  if (store) stageManifest(out);
  else copyFileSync("extension/manifest.json", out + "manifest.json");
  copyFileSync("extension/popup/popup.html", out + "popup.html");
  await build({
    entryPoints: ["extension/popup/index.ts"],
    outfile: out + "popup.js",
    bundle: true,
    target: "chrome120",
    // Fold the null GUIDES branch out of the store bundle.
    minifySyntax: store,
    define: {
      GUIDES: JSON.stringify(guides),
      REPORT_URL: JSON.stringify(origin + "/#report"),
    },
  });
  await build({
    entryPoints: ["extension/content/apply.ts"],
    outfile: out + "content.js",
    bundle: true,
    target: "chrome120",
    globalName: "LightPatterns",
    define: { RULES: JSON.stringify(rules) },
    footer: { js: "LightPatterns.run();" },
  });
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
