import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium, webkit } from "playwright";
import { production } from "./origin";

let app: Awaited<ReturnType<typeof production>>;
before(async () => { app = await production(); });
after(() => app?.close());

const route = "/migrations/spotify-to-yt-music";

for (const engine of [chromium, webkit]) {
  test(engine.name() + " reviews and resumes playlist transfers offline", async () => {
    const browser = await engine.launch(engine === chromium ? { channel: "chromium" } : {});
    try {
      const context = await browser.newContext({ viewport: { width: 320, height: 780 } });
      const home = await context.newPage();
      await home.goto(app.origin);
      await home.locator('[data-offline-phase="ready"]').waitFor({ timeout: 15000 });
      await context.setOffline(true);
      await home.close();
      const page = await context.newPage();
      page.setDefaultTimeout(6000);
      await page.goto(app.origin + route);
      const panel = page.getByRole("region", { name: "Review transfer" });
      await panel.waitFor({ timeout: 3000 });
      const button = (name: string | RegExp) => panel.getByRole("button", { name, exact: true });
      const press = (name: string | RegExp) => button(name).press("Enter");
      const item = (n: number) => new RegExp("^Item " + n + " ");
      const check = (name: RegExp) => panel.getByRole("checkbox", { name }).press("Space");
      const marker = "private-transfer-canary";
      const observed: string[] = [];
      context.on("console", m => observed.push(m.text()));
      context.on("request", r => observed.push(r.url(), r.postData() ?? ""));
      const open = async (action: string, data: unknown) => {
        const [picker] = await Promise.all([page.waitForEvent("filechooser"), press(action)]);
        await picker.setFiles({
          name: marker + ".json", mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify(data)),
        });
      };
      const save = async (filename: string) => {
        const [download] = await Promise.all([page.waitForEvent("download"), press("Save review")]);
        assert.equal(download.suggestedFilename(), filename);
        return JSON.parse(await readFile(await download.path(), "utf8"));
      };
      const counts = async (...values: number[]) => {
        const summary = panel.locator("dl").first();
        assert.deepEqual(await summary.locator("dt").allTextContents(), [
          "Found", "Uncertain", "Missing", "Intentionally skipped", "Unreviewed", "Preparation skips",
        ]);
        assert.deepEqual(await summary.locator("dd").allTextContents(), values.map(String));
      };
      const attention = panel.getByRole("status").filter({ hasText: /Needs attention/ });
      const steps = page.getByRole("button", { name: "Mark Done" });
      await press("Try example");
      await counts(0, 0, 0, 0, 6, 2);
      assert.ok(await button("Confirm found").isDisabled());
      await check(/^A · 1/);
      await press("Confirm found");
      await press(item(4));
      await check(/^A · 1/);
      await press("Confirm found");
      assert.match(await panel.getByRole("alert").innerText(), /already assigned.*playlist 1.*item 1/i);
      await counts(1, 0, 0, 0, 5, 2);
      await press("Mark missing");
      await press(item(3));
      assert.equal(await button(item(3)).getAttribute("aria-pressed"), "true");
      await check(/^A · 3/);
      await check(/^A · 4/);
      assert.ok(await button("Confirm found").isDisabled());
      await press("Mark uncertain");
      await press("Next playlist");
      await press("Skip intentionally");
      await press(item(3));
      await check(/^B · 1/);
      await press("Mark uncertain");
      await counts(1, 2, 1, 1, 1, 2);
      assert.match(await attention.innerText(), /4 overall/);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

      const example = await save("light-patterns-example-review.json");
      const a = (position: number) => ({ playlist: 1, position });
      assert.equal(example.mode, "sample");
      assert.deepEqual(example.decisions, {
        "1:1": { status: "found", match: a(1) },
        "1:3": { status: "uncertain", candidates: [a(3), a(4)] },
        "1:4": { status: "missing" },
        "2:1": { status: "skipped" },
        "2:3": { status: "uncertain", candidates: [{ playlist: 2, position: 1 }] },
        "2:4": { status: "unreviewed" },
      });
      assert.deepEqual(example.source.playlists.map((p: { skipped: unknown }) => p.skipped), [
        [{ position: 2, reason: "unsupported_item" }], [{ position: 2, reason: "invalid_title" }],
      ]);
      await press("Clear review");
      await page.reload({ waitUntil: "networkidle" });
      assert.equal(await button("Save review").count(), 0);
      await open("Resume review", example);
      await attention.waitFor();
      assert.deepEqual(await save("light-patterns-example-review.json"), example);
      await press("Next playlist");
      await press(item(4));
      await press("Mark missing");
      await counts(1, 2, 2, 1, 0, 2);
      assert.match(await attention.innerText(), /4 overall/);
      await open("Resume review", { ...example, version: 99 });
      await panel.getByRole("alert").waitFor();
      await counts(1, 2, 2, 1, 0, 2);
      page.once("dialog", d => d.dismiss());
      await press("Clear review");
      await counts(1, 2, 2, 1, 0, 2);
      page.once("dialog", d => d.accept());
      await press("Clear review");
      await attention.waitFor({ state: "hidden" });

      const title = '<img src="/' + marker + '">';
      const tracks = Array.from({ length: 8 }, (_, i) => ({
        position: i + 1, title: i ? "Repeat" : title, artist: "Fiction", album: "", flags: [],
      }));
      const source = { version: 1, playlists: [{ name: marker, tracks, skipped: [] }] };
      await open("Open prepared list", source);
      await attention.waitFor();
      assert.ok((await panel.innerText()).includes(title));
      assert.equal(await panel.locator("img").count(), 0);
      await press("Next source page");
      await press("Mark missing");
      await press("Previous source page");
      await panel.getByLabel("Destination playlist label").fill("Copy");
      await press("Add playlist");
      await panel.getByLabel("Item number", { exact: true }).fill("1");
      await press("Add recording");
      await check(/Copy/);
      await press("Confirm found");
      await check(/^Needs attention/);
      assert.equal(await button(item(1)).count(), 0);
      await press("Skip intentionally");
      await button(item(3)).and(page.locator(":focus")).waitFor();
      await check(/^Needs attention/);
      await press(item(2));
      await press("Reset decision");
      await counts(1, 0, 1, 0, 6, 0);
      const personal = await save("light-patterns-review.json");
      assert.deepEqual(personal.source, source);
      assert.equal(personal.mode, "personal");
      assert.deepEqual(personal.decisions["1:1"], { status: "found", match: a(1) });
      await press("Clear review");
      await open("Resume review", personal);
      await attention.waitFor();
      assert.deepEqual(await save("light-patterns-review.json"), personal);
      assert.equal(await steps.count(), 4);
      assert.ok(await steps.last().isDisabled());
      observed.push(page.url(), JSON.stringify(await context.storageState({ indexedDB: true })),
        await page.evaluate(() => JSON.stringify(sessionStorage)));
      assert.ok(!observed.some(value => value.includes(marker)));
      await page.goto(app.origin);
      await page.goBack({ waitUntil: "networkidle" });
      assert.equal(await button("Save review").count(), 0);
      assert.ok(!(await panel.innerText()).includes(marker));
    } finally {
      await browser.close();
    }
  });
}
