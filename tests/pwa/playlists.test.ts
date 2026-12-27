import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium, webkit, type Page } from "playwright";
import { production } from "./origin";

let app: Awaited<ReturnType<typeof production>>;
before(async () => { app = await production(); });
after(() => app?.close());

const route = "/migrations/spotify-to-yt-music";
const panel = (page: Page) => page.getByRole("region", { name: "Playlist preparation" });
const marker = "private-canary";
const title = '<img src="/private-canary">';
const source = {
  playlists: [{
    name: "Road trip",
    owner: "excluded",
    items: Array.from({ length: 100 }, (_, i) => {
      if (i === 1) return { episode: { name: "excluded" } };
      if (i === 4) return { track: { trackName: "  " } };
      return { track: {
        trackName: i === 0 ? title : "Track " + (i % 7),
        artistName: i === 2 ? "" : "Fern",
        uri: "excluded",
      } };
    }),
  }],
};

function controls(page: Page) {
  const prep = panel(page);
  const button = (name: string) => prep.getByRole("button", { name, exact: true });
  const input = prep.locator('input[type="file"]');
  const choose = (value: unknown) => input.setInputFiles({
    name: marker + ".txt",
    mimeType: "text/plain",
    buffer: Buffer.from(JSON.stringify(value)),
  });
  const save = async (name: string, filename: string) => {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      button(name).click(),
    ]);
    assert.equal(download.suggestedFilename(), filename);
    return JSON.parse(await readFile(await download.path(), "utf8"));
  };
  return { button, choose, input, save };
}

for (const engine of [chromium, webkit]) {
  test(engine.name() + " prepares and saves a private playlist offline", async () => {
    const browser = await engine.launch(engine === chromium ? { channel: "chromium" } : {});
    try {
      const context = await browser.newContext({ viewport: { width: 320, height: 780 } });
      const home = await context.newPage();
      await home.goto(app.origin);
      await home.locator('[data-offline-phase="ready"]').waitFor({ timeout: 15000 });
      await context.setOffline(true);
      await home.close();
      const page = await context.newPage();
      await page.goto(app.origin + route, { waitUntil: "networkidle" });
      page.setDefaultTimeout(6000);
      const prep = panel(page);
      await prep.waitFor({ timeout: 3000 });
      const { button, choose, save } = controls(page);
      const observed: string[] = [];
      const unexpected: string[] = [];
      const downloads: string[] = [];
      page.on("download", (d) => downloads.push(d.suggestedFilename()));
      context.on("console", (m) => observed.push(m.text()));
      context.on("request", (r) => {
        observed.push(r.url(), r.postData() ?? "");
        // A worker can request only app scripts already in the offline inventory.
        const url = new URL(r.url());
        if (url.protocol === "blob:") return;
        if (r.method() !== "GET" || url.origin !== app.origin || url.search ||
            !url.pathname.endsWith(".js") || !app.snapshot.urls.includes(url.pathname)) {
          unexpected.push(r.url());
        }
      });
      const storage = () => page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
      const original = await storage();
      const steps = page.getByRole("button", { name: "Mark Done" });
      assert.match(await prep.innerText(), /Nothing is uploaded/);
      assert.equal(await prep.getByRole("status").getAttribute("aria-atomic"), "true");
      assert.equal(await steps.count(), 4);
      await button("Try sample").press("Enter");
      await prep.getByText(/Fictional sample.*4 tracks ready/).waitFor();
      await button("Next playlist").click();
      await prep.getByText("Coffee for two", { exact: false }).first().waitFor();
      assert.equal(downloads.length, 0);
      const sample = await save("Save 4 tracks with skip report", "light-patterns-sample.json");
      assert.deepEqual(sample.playlists.map((p: { name: string }) => p.name), ["Window seat", "Kitchen radio"]);

      await choose(source);
      await prep.getByText(/98 tracks ready.*2 skipped.*1 flagged/).waitFor();
      assert.ok((await prep.innerText()).includes(title));
      assert.equal(await prep.locator("img").count(), 0);
      for (const reason of ["Missing artist", "Unsupported item", "Invalid title"]) {
        assert.ok((await prep.innerText()).includes(reason), reason);
      }
      await button("Next page").press("Enter");
      assert.ok(!(await prep.innerText()).includes(title));
      await button("Previous page").press("Enter");
      assert.ok((await prep.innerText()).includes(title));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.equal(downloads.length, 1);
      const result = await save("Save 98 tracks with skip report", "light-patterns-tracks.json");
      assert.equal(downloads.length, 2);
      assert.deepEqual(result, {
        version: 1,
        playlists: [{
          name: "Road trip",
          tracks: Array.from({ length: 100 }, (_, i) => i + 1)
            .filter((position) => position !== 2 && position !== 5)
            .map((position) => ({
              position, title: position === 1 ? title : "Track " + ((position - 1) % 7),
              artist: position === 3 ? "" : "Fern", album: "",
              flags: position === 3 ? ["missing_artist"] : [],
            })),
          skipped: [
            { position: 2, reason: "unsupported_item" },
            { position: 5, reason: "invalid_title" },
          ],
        }],
      });
      assert.equal(await steps.count(), 4);
      assert.ok(await steps.last().isDisabled());
      assert.equal(await page.getByRole("checkbox", { checked: true }).count(), 0);
      assert.equal(await storage(), original);
      assert.equal(page.url(), app.origin + route);
      assert.deepEqual(unexpected, []);
      observed.push(JSON.stringify(await context.storageState({ indexedDB: true })));
      assert.ok(!observed.some((s) => s.includes(marker)));
      await page.reload({ waitUntil: "networkidle" });
      assert.ok(!(await prep.innerText()).includes(marker));
      assert.equal(await prep.getByRole("button", { name: /^Save/ }).count(), 0);
    } finally {
      await browser.close();
    }
  });
}

test("clear, replacement and worker failure never restore stale results", async () => {
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    await page.goto(app.origin + route);
    const prep = panel(page);
    await prep.waitFor({ timeout: 3000 });
    const { button, input, choose } = controls(page);
    const pending = prep.getByText(/Preparing playlists/);
    const available = prep.getByRole("button", { name: /^Save/ });
    // Hold two conversions open deterministically, then fail a third worker.
    await page.evaluate(() => {
      const original = Worker.prototype.postMessage;
      const held: Worker[] = [];
      window.addEventListener("release-stale", () => {
        for (const worker of held) {
          worker.dispatchEvent(new MessageEvent("message", { data: { error: "Late reply" } }));
        }
      });
      let requests = 0;
      Worker.prototype.postMessage = function (this: Worker) {
        if (++requests <= 2) {
          held.push(this);
          return;
        }
        Worker.prototype.postMessage = original;
        queueMicrotask(() => this.dispatchEvent(new ErrorEvent("error")));
      };
    });
    await choose(source);
    await pending.waitFor();
    await button("Clear").click();
    await pending.waitFor({ state: "hidden" });
    assert.equal(await available.count(), 0);
    await choose(source);
    await pending.waitFor();
    await button("Try sample").click();
    await prep.getByRole("alert").waitFor();
    assert.equal(await available.count(), 0);
    await choose(source);
    await available.waitFor();
    await page.evaluate(async () => {
      window.dispatchEvent(new Event("release-stale"));
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    assert.ok(await available.isVisible());
    assert.equal(await input.inputValue(), "");
    await input.dispatchEvent("cancel");
    assert.ok((await prep.innerText()).includes(title));
    await choose({ tracks: [] });
    await prep.getByRole("alert").waitFor();
    assert.equal(await available.count(), 0);
    assert.ok(!(await prep.innerText()).includes(marker));
    await choose({ playlists: [] });
    await prep.getByText(/No tracks to prepare/).last().waitFor();
    assert.equal(await available.count(), 0);
    await choose({ playlists: [{ name: "Radio", items: [null] }] });
    await prep.getByText(/No usable tracks/).last().waitFor();
    assert.equal(await available.count(), 0);
    await choose(source);
    await available.waitFor();
    await page.goto(app.origin);
    await page.goBack({ waitUntil: "networkidle" });
    await prep.waitFor();
    assert.ok(!(await prep.innerText()).includes(marker));
    assert.equal(await available.count(), 0);
    // A page can enter the back/forward cache before a cleanup timer runs.
    await choose(source);
    await available.waitFor();
    const revoked = await available.evaluate((button: HTMLButtonElement) => {
      const revoke = URL.revokeObjectURL;
      const click = HTMLAnchorElement.prototype.click;
      let saved = "";
      const released: string[] = [];
      try {
        HTMLAnchorElement.prototype.click = function () { saved = this.href; };
        URL.revokeObjectURL = (url) => { released.push(url); revoke(url); };
        button.click();
        window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
        return saved.startsWith("blob:") && released.includes(saved);
      } finally {
        URL.revokeObjectURL = revoke;
        HTMLAnchorElement.prototype.click = click;
      }
    });
    assert.ok(revoked, "pagehide releases the download URL before timers run");
  } finally {
    await browser.close();
  }
});
