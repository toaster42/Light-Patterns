import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";
import { validateRules, catalog } from "./contracts";
import { checkEvidence } from "./review";
import live from "../rules/live.json";
import services from "../services.json";

async function main() {
  const rules = validateRules(live);
  rules.forEach((rule) => checkEvidence(rule));
  const origin = process.env.PWA_ORIGIN ?? "http://localhost:3000";
  const guides = catalog(services, origin, process.env.NODE_ENV === "production");
  const out = "build/extension/";
  mkdirSync(out, { recursive: true });
  copyFileSync("extension/manifest.json", out + "manifest.json");
  copyFileSync("extension/popup/popup.html", out + "popup.html");
  await build({
    entryPoints: ["extension/popup/index.ts"],
    outfile: out + "popup.js",
    bundle: true,
    target: "chrome120",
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
