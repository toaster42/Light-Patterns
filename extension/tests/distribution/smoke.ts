import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { launch } from "../browser";
import { fixture } from "./fixture";

const capture = process.argv.includes("--capture");
const directory = "build/store/extracted";
const reviewed = "https://www.cloudflare.com/";
const service = "https://www.spotify.com/?private=example#fragment";

async function verify(channel: "chrome" | "msedge") {
  const { context, activate } = await launch(channel, directory);
  try {
    console.log(channel, context.browser()!.version(), directory);
    const page = context.pages()[0];
    await page.setViewportSize({ width: 1280, height: 800 });
    const requests: { url: string; referrer?: string }[] = [];
    await context.route("**/*", route => {
      const request = route.request();
      requests.push({ url: request.url(), referrer: request.headers().referer });
      return route.fulfill({ contentType: "text/html", body: fixture });
    });
    const group = page.locator("#onetrust-button-group");
    const buttons = page.locator("button");
    const marked = page.locator("[data-light-patterns]");
    async function visit(url: string) {
      await page.goto(url);
      assert.deepEqual(requests.splice(0), [{ url: url.split("#")[0], referrer: undefined }]);
      assert.equal(await marked.count(), 0);
    }
    async function unchanged() {
      assert.equal(await page.evaluate("events"), 0);
      assert.equal(await page.evaluate("intact()"), true);
      assert.deepEqual(await buttons.allTextContents(), ["Reject All", "Accept Cookies"]);
      assert.deepEqual(requests, []);
    }
    await visit(service);
    const unmatched = await activate(page);
    assert.doesNotMatch(unmatched.text, /Service guides|Spotify/i);
    assert.match(unmatched.text, /unreviewed/);
    assert.equal(await marked.count(), 0);
    await unchanged();
    await unmatched.close();

    await visit(reviewed);
    const original = await group.innerHTML();
    const applied = await activate(page);
    assert.match(applied.text, /Choices rebalanced/);
    assert.equal(await marked.count(), 2);
    await unchanged();

    // Place a native-size capture of the real toolbar popup on the fixture.
    // Playwright's page screenshot alone excludes browser UI.
    async function listing(popup: typeof applied, name: "choices" | "undo") {
      if (channel !== "chrome" || !capture) return;
      await mkdir("extension/listing-assets", { recursive: true });
      await page.evaluate(async ({ png, name }) => {
        const image = new Image();
        image.src = "data:image/png;base64," + png;
        await image.decode();
        if (name === "undo") {
          document.querySelector("header")!.innerHTML = `<small>LIGHT PATTERNS &nbsp; / &nbsp; SAMPLE BANNER</small>
          <h1>One click<br>to undo.</h1>Restore the page’s original styling.<br>Your cookie choice stays open.`;
        }
        document.body.append(image);
      }, { png: await popup.screenshot(), name });
      await page.screenshot({ path: "extension/listing-assets/" + name + ".png" });
      await page.locator("img").evaluate(el => el.remove());
    }
    await listing(applied, "choices");
    await applied.evaluate("void chrome.tabs.setZoom(2)");
    await page.waitForFunction(() => devicePixelRatio === 2);
    await applied.close();
    const colors = await marked.evaluateAll(nodes => nodes.map(b => getComputedStyle(b).backgroundColor));
    assert.deepEqual(colors, ["rgb(7, 89, 82)", "rgb(7, 89, 82)"]);
    assert.ok(await group.evaluate(g => {
      const rect = g.getBoundingClientRect();
      return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight &&
        [...g.children].every(b => b.scrollWidth <= b.clientWidth && b.scrollHeight <= b.clientHeight &&
          b.getBoundingClientRect().left >= rect.left && b.getBoundingClientRect().right <= rect.right);
    }));
    for (const button of await buttons.all()) {
      await page.keyboard.press("Tab");
      assert.ok(await button.evaluate(b => document.activeElement === b && getComputedStyle(b).outlineStyle !== "none"));
    }
    await unchanged();
    const undo = await activate(page);
    await undo.evaluate("void chrome.tabs.setZoom(1)");
    await page.waitForFunction(() => devicePixelRatio === 1);
    await undo.evaluate("document.querySelector('button').click()");
    await marked.first().waitFor({ state: "detached" });
    assert.equal(await group.innerHTML(), original);
    await unchanged();
    await page.waitForTimeout(200);
    assert.equal(await undo.evaluate("document.querySelector('h2').textContent"), "Original styles restored");
    await listing(undo, "undo");
    await undo.close();

    for (const variant of ["matching", "ambiguous"]) {
      await buttons.first().evaluate((b, variant) => {
        if (variant === "matching") b.style.backgroundColor = getComputedStyle(b.nextElementSibling!).backgroundColor;
        else {
          b.removeAttribute("style");
          b.setAttribute("aria-label", "Other");
        }
      }, variant);
      const before = await group.innerHTML();
      const skipped = await activate(page);
      assert.match(skipped.text, variant === "matching" ? /Matching fills/ : /Banner not matched/);
      assert.equal(await group.innerHTML(), before);
      assert.equal(await marked.count(), 0);
      await unchanged();
      await skipped.close();
    }
    await page.goto(channel === "chrome" ? "chrome://version/" : "edge://version/");
    const restricted = await activate(page);
    assert.match(restricted.text, /Page unavailable/);
    await restricted.close();

    for (const [selector, destination] of [
      ["#prepare", "https://light-patterns.vercel.app/#report"],
      ["footer a", "https://github.com/toaster42/Light-Patterns/issues/new"],
    ]) {
      if (page.url() !== service) await visit(service);
      const popup = await activate(page);
      await unchanged();
      const opened = context.waitForEvent("page");
      await popup.evaluate(`setTimeout(() => document.querySelector('${selector}').click(), 50)`);
      const report = await opened;
      await report.waitForURL(destination);
      assert.deepEqual(requests.splice(0), [{ url: destination.split("#")[0], referrer: undefined }]);
      assert.equal(await report.evaluate(() => window.opener), null);
      await report.close();
    }
    console.log(channel, "passed");
  } finally {
    await context.close();
  }
}

verify("chrome").then(() => verify("msedge"));
