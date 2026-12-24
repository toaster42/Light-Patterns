import { build } from "esbuild";
import { chromium } from "playwright";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { validateRules, catalog } from "./contracts";
import live from "../rules/live.json";
import services from "../services.json";

async function main() {
  const rules = validateRules(live);
  const guides = catalog(services, process.env.PWA_ORIGIN ?? "http://localhost:3000",
    process.env.NODE_ENV === "production");
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    const page = await browser.newPage();
    for (const rule of rules) {
      if (!readFileSync("extension/evidence/" + rule.review.evidence, "utf8").includes(rule.host))
        throw Error("Missing review for " + rule.host);
      await page.evaluate(selectors => selectors.forEach(s => document.querySelector(s)),
        [rule.banner, rule.accept.selector, rule.reject.selector]);
    }
  } finally {
    await browser.close();
  }
  const out = "build/extension/";
  mkdirSync(out, { recursive: true });
  copyFileSync("extension/manifest.json", out + "manifest.json");
  copyFileSync("extension/popup/popup.html", out + "popup.html");
  await build({
    entryPoints: ["extension/popup/index.ts"], outfile: out + "popup.js",
    bundle: true, target: "chrome120",
    define: { RULES: JSON.stringify(rules), GUIDES: JSON.stringify(guides) }
  });
}
main().catch(error => { console.error(error); process.exitCode = 1; });
