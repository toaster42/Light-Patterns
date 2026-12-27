import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { chromium, webkit, type Browser, type Page } from "playwright";
import { getAllMigrations, getAllPatterns } from "../../src/lib/catalog";
import { newGuide, oldGuide, production, testOrigin } from "./origin";
import { parseDraft } from "../../shared/pattern-engine/schema";

const catalog = new Map<string, { status: string; last_verified: string }>([
  ...getAllPatterns().map(
    ({ frontmatter: p }) => ["/patterns/" + p.id, p.verification] as const,
  ),
  ...getAllMigrations().map((m) => ["/migrations/" + m.slug, m] as const),
]);
const migration = "/migrations/spotify-to-yt-music";
let app: Awaited<ReturnType<typeof production>>;
let browser: Browser;
before(async () => {
  app = await production();
  browser = await chromium.launch({ channel: "chromium" });
});
after(async () => {
  app?.close();
  await browser?.close();
});

async function phase(page: Page, value: string) {
  await page
    .locator('[data-offline-phase="' + value + '"]')
    .waitFor({ timeout: 15000 });
}

async function search(page: Page, query: string, path: string) {
  await page.getByRole("searchbox").fill(query);
  const result = page.locator('search a[href="' + path + '"]');
  await result.waitFor({ timeout: 10000 });
  const status = catalog.get(path);
  if (status) {
    assert.ok((await result.innerText()).includes(status.status));
    assert.equal(
      await result.locator("time").getAttribute("datetime"),
      status.last_verified,
    );
  }
  return result;
}

test("manifest, installability, headers and one index record per public guide", async () => {
  const persistent = await chromium.launchPersistentContext("", {
    channel: "chromium",
  });
  const page = await persistent.newPage();
  try {
    await page.goto(app.origin);
    await phase(page, "ready");
    assert.match(await page.title(), /Light Patterns/);
    assert.equal(
      await page.locator('link[rel="manifest"]').getAttribute("href"),
      "/manifest.webmanifest",
    );
    const manifest = await (
      await fetch(app.origin + "/manifest.webmanifest")
    ).json();
    assert.equal(manifest.name, "Light Patterns");
    assert.equal(manifest.scope, "/");
    assert.equal(manifest.start_url, "/");
    assert.equal(manifest.display, "standalone");
    const icons = new Set<string>();
    for (const icon of manifest.icons) {
      const png = Buffer.from(
        await (await fetch(app.origin + icon.src)).arrayBuffer(),
      );
      assert.equal(png.toString("ascii", 1, 4), "PNG");
      assert.equal(
        png.readUInt32BE(16) + "x" + png.readUInt32BE(20),
        icon.sizes,
      );
      icons.add(icon.sizes + ":" + icon.purpose);
    }
    for (const key of ["192x192:any", "512x512:any", "512x512:maskable"])
      assert.ok(icons.has(key));
    const cdp = await page.context().newCDPSession(page);
    assert.deepEqual(
      (await cdp.send("Page.getInstallabilityErrors")).installabilityErrors,
      [],
    );
    for (const file of ["/sw.js", "/offline-inventory.json"]) {
      const { headers } = await fetch(app.origin + file);
      assert.match(headers.get("cache-control")!, /no-store/);
      if (file === "/sw.js")
        assert.equal(headers.get("service-worker-allowed"), "/");
    }
    const indexed = await page.evaluate(async (path) => {
      const index = await import(path);
      const { results } = await index.search(null);
      return Promise.all(
        results.map(async (hit: { data(): Promise<{ url: string }> }) =>
          (await hit.data()).url.replace(/\.html$/, ""),
        ),
      );
    }, "/pagefind/pagefind.js");
    assert.deepEqual(indexed.sort(), [...catalog.keys()].sort());
    assert.deepEqual(
      app.snapshot.urls.filter((url) => catalog.has(url)),
      indexed,
    );
  } finally {
    await page.context().close();
  }
});

for (const engine of [chromium, webkit]) {
  test(
    engine.name() + " cold offline catalog, keyboard search, draft and privacy",
    { timeout: 90000 },
    async () => {
      const instance = engine === chromium ? browser : await engine.launch();
      const context = await instance.newContext();
      const requests: string[] = [];
      context.on("request", (r) => {
        if (/^https?:/.test(r.url()))
          requests.push(r.url() + (r.postData() ?? ""));
      });
      try {
        const initial = await context.newPage();
        await initial.goto(app.origin);
        await phase(initial, "ready");
        assert.match(
          await initial
            .locator("[data-offline-phase] [role=status]")
            .innerText(),
          /Last synced/,
        );
        await context.setOffline(true);
        await initial.close();
        const page = await context.newPage();
        await page.goto(app.origin);
        await phase(page, "ready");
        const field = page.getByRole("searchbox");
        await field.fill("quinceprivatequery");
        await page
          .getByRole("search")
          .getByRole("status")
          .getByText(/No results/)
          .waitFor();
        await page.getByRole("button", { name: "Clear search" }).click();
        assert.equal(await field.inputValue(), "");
        assert.ok(
          await field.evaluate((input) => input === document.activeElement),
        );
        await search(
          page,
          "library export",
          "/patterns/spotify/export-library",
        );
        await search(page, "YouTube Music migration", migration);
        const match = await search(page, "Spotify cancellation", oldGuide);
        for (const width of [360, 1280]) {
          await page.setViewportSize({ width, height: 900 });
          for (const colorScheme of ["light", "dark"] as const) {
            await page.emulateMedia({ colorScheme });
            assert.ok(
              await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
            );
            mkdirSync("build/screens", { recursive: true });
            await page.screenshot({
              path:
                "build/screens/" +
                engine.name() +
                "-" +
                width +
                "-" +
                colorScheme +
                ".png",
              fullPage: true,
            });
          }
        }
        await match.focus();
        await page.keyboard.press("Enter");
        await page.waitForURL(app.origin + oldGuide);
        await page.getByText("Last reviewed:", { exact: true }).waitFor();
        assert.equal(catalog.get(oldGuide)?.status, "untested");
        const guide = await page.locator("main").innerText();
        assert.match(guide, /untested/i);
        assert.match(guide, /zero-priced trial/i);
        assert.match(guide, /partner billing/i);
        assert.match(guide, /Manage your plan/);
        assert.match(guide, /Cancel subscription/);
        assert.doesNotMatch(guide, /Last verified:/i);
        for (const path of [...catalog.keys(), "/playground"]) {
          const response = await page.goto(app.origin + path);
          assert.equal(response?.status(), 200);
          await page.locator("h1").first().waitFor();
          assert.ok(await page.evaluate(() => document.styleSheets.length > 0));
          if (path !== "/playground")
            await page
              .getByText(/internet/i)
              .first()
              .waitFor();
        }
        await page.waitForLoadState("networkidle");
        const button = (name: string) =>
          page.getByRole("button", { name, exact: true });
        const storage = () =>
          page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
        const beforeStorage = await storage();
        const beforeRequests = requests.length;
        await button("Neutral wording").click({ timeout: 3000 });
        await button("Show neutral wording").click();
        assert.ok(await button("Subscribe to weekly tips").isDisabled());
        await button("Undo").click();
        assert.ok(await button("Send me weekly tips").isDisabled());
        await button("Factual consequence").click();
        assert.equal(await button("Show neutral wording").count(), 0);
        await button("One-time promotion").click();
        await button("Show neutral wording").click();
        assert.ok(await button("Apply 10% off this order").isDisabled());
        await button("Cancellation").click();
        for (const version of ["Buried", "Clear"]) {
          await button(version).click();
          await button("Cancel subscription").click();
          if (version === "Buried")
            await button("Continue cancellation").click();
          await button("Confirm simulated cancellation").click();
          assert.ok(
            await page
              .getByRole("heading", { name: "Subscription canceled" })
              .isVisible(),
          );
          await button("Reset").click();
          assert.ok(
            await page
              .getByRole("heading", { name: "Plan overview" })
              .isVisible(),
          );
        }
        await button("Cancel subscription").click();
        assert.equal(await storage(), beforeStorage);
        assert.deepEqual(requests.slice(beforeRequests), []);
        await page.reload({ waitUntil: "networkidle" });
        await button("Cancellation").click();
        assert.ok(
          await page
            .getByRole("heading", { name: "Plan overview" })
            .isVisible(),
        );
        await button("Neutral wording").click();
        assert.ok(await button("Send me weekly tips").isDisabled());
        await button("Cookie choices").click();
        const host = page.getByLabel("Exact host");
        await host.fill("private-draft.example.org");
        const originalDocument = await page.evaluate(() => performance.timeOrigin);
        const urgencyStorage = await storage();
        const urgencyRequests = requests.length;
        await button("Urgency").click({ timeout: 3000 });
        const offers = page.getByRole("region", { name: "Urgency simulation" });
        const summary = offers.getByRole("status");
        const initialOffers = await summary.textContent();
        await button("Advance time").click();
        await button("Simulate refresh").click();
        await button("Advance time").click();
        assert.match(await summary.innerText(), /12:10.*5 minutes left.*fixed offer, expired/i);
        await button("Reset").click();
        assert.equal(await summary.textContent(), initialOffers);
        await button("Cookie choices").click();
        assert.equal(await host.inputValue(), "private-draft.example.org");
        assert.equal(await page.evaluate(() => performance.timeOrigin), originalDocument);
        assert.equal(await storage(), urgencyStorage);
        assert.deepEqual(requests.slice(urgencyRequests), []);
        const checkoutStorage = await storage();
        const checkoutRequests = requests.length;
        await button("Checkout").click({ timeout: 3000 });
        const cart = page.getByRole("region", { name: "Checkout simulation" });
        const membership = cart.getByRole("checkbox", {
          name: /Support membership/,
        });
        const due = cart.getByRole("status").locator("dd").first();
        for (const [version, initial, changed] of [
          ["Preselected extras", "$55.00", "$50.00"],
          ["Explicit opt-in", "$40.00", "$45.00"],
        ]) {
          await button(version).click();
          assert.equal(await due.innerText(), initial);
          await membership.click();
          assert.equal(await due.innerText(), changed);
          await button("Reset").click();
          assert.equal(await due.innerText(), initial);
        }
        await button("Cookie choices").click();
        assert.equal(await host.inputValue(), "private-draft.example.org");
        assert.equal(await storage(), checkoutStorage);
        assert.deepEqual(requests.slice(checkoutRequests), []);
        const download = page.waitForEvent("download");
        await page.getByText("Export JSON").click();
        const file = await (await download).path();
        await button("Checkout").click();
        assert.equal(await due.innerText(), "$55.00");
        await membership.uncheck();
        await page.reload({ waitUntil: "networkidle" });
        assert.equal(await button("Cookie choices").getAttribute("aria-pressed"), "true");
        assert.notEqual(await host.inputValue(), "private-draft.example.org");
        await button("Checkout").click();
        assert.equal(await due.innerText(), "$55.00");
        await button("Cookie choices").click();
        await page.locator("input[type=file]").setInputFiles(file);
        await page.getByText("Draft loaded locally.").waitFor();
        assert.equal(await host.inputValue(), "private-draft.example.org");
        await page.goto(app.origin + "/missing-route");
        await page.getByText(/isn.t saved offline/).waitFor();
        await context.setOffline(false);
        assert.equal(
          (await page.goto(app.origin + "/missing-route"))?.status(),
          404,
        );
        await page.evaluate(() =>
          fetch("/?private=never-store").then((r) => r.status),
        );
        const saved = await page.evaluate(async () => {
          const keys = await caches.keys();
          const urls = (
            await Promise.all(
              keys.map(async (key) =>
                (await (await caches.open(key)).keys()).map((r) => r.url),
              ),
            )
          ).flat();
          return {
            urls,
            storage: JSON.stringify([localStorage, sessionStorage]),
          };
        });
        assert.deepEqual(
          saved.urls.sort(),
          [...app.snapshot.urls, "/offline-inventory.json"]
            .map((url) => app.origin + url)
            .sort(),
        );
        assert.ok(requests.every((url) => url.startsWith(app.origin + "/")));
        assert.doesNotMatch(
          requests.join(" ") + saved.storage,
          /quinceprivatequery|private-draft|spotify.cancellation/i,
        );
      } finally {
        await context.close();
        if (instance !== browser) await instance.close();
      }
    },
  );
}

test("Retry restores an evicted file without reloading a previously ready homepage", async () => {
  const page = await browser.newPage();
  try {
    await page.goto(app.origin);
    await phase(page, "ready");
    const removed = await page.evaluate(async () => {
      const [key] = await caches.keys();
      return (await caches.open(key)).delete("/playground");
    });
    assert.ok(removed);
    await page.getByText("Check for updates").click();
    await phase(page, "error");
    await page.getByText("Retry", { exact: true }).click();
    await phase(page, "ready");
    assert.ok(
      await page.evaluate(async () => !!(await caches.match("/playground"))),
    );
  } finally {
    await page.context().close();
  }
});

test("reports stay local until an explicit handoff and include drafts only by choice", async () => {
  const context = await browser.newContext();
  context.setDefaultTimeout(8000);
  const external: string[] = [];
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (new URL(url).origin === app.origin) return route.continue();
    external.push(url);
    return route.fulfill({
      contentType: "text/html",
      body: "Synthetic issue form",
    });
  });
  try {
    const page = await context.newPage();
    await page.goto(app.origin + "/#report");
    await phase(page, "ready");
    const dialog = page.getByRole("dialog");
    const action = (name: string) => dialog.getByRole("button", { name });
    const subject = dialog.getByLabel("Public page or guide");
    const preview = dialog.getByLabel("Report preview");
    const handoff = dialog.getByRole("link", { name: "Open GitHub form" });
    const issues =
      "https://github.com/toaster42/Light-Patterns/issues/new?template=";
    const fill = async () => {
      await subject.fill("example.org/news");
      await dialog.getByLabel("Expected behavior").fill("Both options visible");
      await dialog
        .getByLabel("Observed behavior")
        .fill("Only one option visible");
      await dialog.getByLabel("Steps to reproduce").fill("Open the page");
    };
    assert.ok(await dialog.isVisible(), "the companion entry opens a report");
    await context.setOffline(true);
    await page.evaluate(`Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("Denied")) },
    })`);
    await fill();
    await subject.fill("example.org/?private=query#secret");
    await action("Preview report").click();
    await dialog
      .getByRole("alert")
      .filter({ hasText: /queries/ })
      .waitFor();
    await subject.fill("example.org/news");
    await action("Preview report").click();
    assert.doesNotMatch(await preview.inputValue(), /private|secret|Draft/);
    assert.equal(await handoff.getAttribute("href"), issues + "consent.yml");
    await action("Copy report").click();
    await dialog.getByText(/Copy unavailable/).waitFor();
    assert.ok(
      await preview.evaluate(
        (el: HTMLTextAreaElement) =>
          el.selectionStart === 0 && el.selectionEnd === el.value.length,
      ),
    );
    await action("Edit report").click();
    await dialog.getByLabel("Report type").selectOption("catalog");
    await subject.fill("Example Music cancellation, step 3");
    await action("Preview report").click();
    const text = await preview.inputValue();
    assert.match(text, /Example Music cancellation, step 3/);
    await page.evaluate(`Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async text => { window.testCopy = text; } },
    })`);
    await action("Copy report").click();
    await dialog.getByText(/Copied\./).waitFor();
    assert.equal(await page.evaluate("window.testCopy"), text);
    assert.doesNotMatch(
      await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
      /Example Music cancellation|private=query/,
    );
    await context.setOffline(false);
    assert.deepEqual(external, []);
    const target = issues + "catalog.yml";
    assert.equal(await handoff.getAttribute("href"), target);
    const opened = context.waitForEvent("page");
    await handoff.click();
    const github = await opened;
    await github.waitForURL(target);
    await github.close();
    assert.equal(await preview.inputValue(), text);
    await page.keyboard.press("Escape");
    await page
      .locator("button:focus")
      .filter({ hasText: "Prepare a report" })
      .waitFor();
    await page.keyboard.press("Enter");
    assert.equal(await subject.inputValue(), "");
    await action("Discard").click();
    assert.deepEqual(external, [target]);

    await page.goto(app.origin + "/playground", { waitUntil: "networkidle" });
    const host = page.getByLabel("Exact host");
    await host.fill("saved.example.org");
    await page.locator("input[type=file]").setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from('{"review":"approved"}'),
    });
    await page.getByText(/Import failed/).waitFor();
    assert.equal(await host.inputValue(), "saved.example.org");
    await page.getByRole("button", { name: "Prepare a report" }).click();
    await fill();
    await action("Preview report").click();
    assert.doesNotMatch(await preview.inputValue(), /saved\.example\.org/);
    await action("Edit report").click();
    await dialog.getByLabel("Include current draft").check();
    await action("Preview report").click();
    const proposal = await preview.inputValue();
    const draft = parseDraft(
      proposal.slice(proposal.indexOf("{"), proposal.lastIndexOf("}") + 1),
    );
    assert.equal(draft.host, "saved.example.org");
    await action("Discard").click();
    assert.equal(await host.inputValue(), draft.host);
    assert.deepEqual(external, [target]);
  } finally {
    await context.close();
  }
});

test("index failure leaves a working browse list", async () => {
  const page = await browser.newPage({ serviceWorkers: "block" });
  try {
    await page.route("**/pagefind/pagefind.js", (route) => route.abort());
    await page.goto(app.origin, { waitUntil: "networkidle" });
    await page.getByRole("searchbox").fill("Spotify");
    await page.getByText(/Search unavailable/).waitFor();
    await page.locator('a[href="' + oldGuide + '"]').click();
    await page.waitForURL(app.origin + oldGuide);
  } finally {
    await page.context().close();
  }
});

test(
  "interruption, quota, retry and a staged replacement preserve active work",
  { timeout: 120000 },
  async () => {
    const server = await testOrigin(app.origin);
    const { mode, origin } = server;
    const context = await browser.newContext();
    try {
      const page = await context.newPage();
      mode.interrupt = true;
      await page.goto(origin);
      await phase(page, "error");
      assert.equal(await page.locator("[data-offline-phase] time").count(), 0);
      mode.interrupt = false;
      mode.quota = true;
      await page.getByText("Retry", { exact: true }).click();
      await page.getByText(/Free up storage/).waitFor();
      mode.quota = false;
      await page.getByText("Retry", { exact: true }).click();
      await phase(page, "ready");
      const last = await page
        .locator("[data-offline-phase] time")
        .getAttribute("datetime");
      assert.ok(last);
      const draft = await context.newPage();
      await draft.goto(origin + "/playground", { waitUntil: "networkidle" });
      await draft.getByLabel("Exact host").fill("draft.example.org");
      const checklist = await context.newPage();
      await checklist.goto(origin + migration, { waitUntil: "networkidle" });
      await checklist.getByText("Mark Done").first().click();
      const other = await context.newPage();
      await other.goto(origin);
      await phase(other, "ready");
      await other.getByRole("button", { name: "Prepare a report" }).click();
      const subject = other.getByLabel("Public page or guide");
      await subject.fill("example.org/news");
      mode.updated = true;
      mode.interrupt = true;
      await page.getByText("Check for updates").click();
      await phase(page, "error");
      assert.equal(
        await page
          .locator("[data-offline-phase] time")
          .getAttribute("datetime"),
        last,
      );
      await context.setOffline(true);
      const saved = await context.newPage();
      assert.equal((await saved.goto(origin + oldGuide))?.status(), 200);
      await saved.close();
      await search(page, "Spotify cancellation", oldGuide);
      mode.interrupt = false;
      await context.setOffline(false);
      // Restoring connectivity may itself trigger the browser's update check.
      await page.evaluate(() =>
        document
          .querySelector<HTMLButtonElement>("[data-offline-phase=error] button")
          ?.click(),
      );
      await phase(page, "update");
      await Promise.all([
        page.waitForEvent("load"),
        page.getByText("Reload to update").click(),
      ]);
      await phase(page, "ready");
      await context.setOffline(true);
      assert.equal(
        await draft.getByLabel("Exact host").inputValue(),
        "draft.example.org",
      );
      await checklist.getByText("Completed", { exact: true }).waitFor();
      assert.equal(await subject.inputValue({ timeout: 3000 }), "example.org/news");
      await Promise.all([
        other.waitForEvent("load", { timeout: 10000 }),
        other.getByRole("button", { name: "Discard" }).click(),
      ]);
      for (const tab of [page, other]) {
        await phase(tab, "ready");
        assert.equal(
          await tab.locator('a[href="' + oldGuide + '"]').count(),
          0,
        );
        await search(tab, "starfruit", newGuide);
      }
      await other.goto(origin + newGuide);
      await other.getByRole("heading", { name: "Starfruit guide" }).waitFor();
      await other.goto(origin + oldGuide);
      await other.getByText(/isn.t saved offline/).waitFor();
      await context.setOffline(false);
      await page.evaluate(() => caches.open("unrelated").then(() => undefined));
      await page.getByText("Clear offline data").click();
      await phase(page, "cleared");
      assert.deepEqual(await page.evaluate(() => caches.keys()), ["unrelated"]);
      await page.reload();
      await phase(page, "cleared");
      await page.getByText("Save offline").click();
      await phase(page, "ready");
      assert.ok(
        await page.evaluate(() => !!navigator.serviceWorker.controller),
      );
    } finally {
      await context.close();
      server.close();
    }
  },
);
