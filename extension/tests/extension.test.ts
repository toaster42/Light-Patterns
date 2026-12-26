import { test } from "node:test";
import assert from "node:assert/strict";
import { launch } from "./browser";
import { catalog } from "../build/contracts";
import services from "../services.json";

const url = "https://www.cloudflare.com/";
const fixture = `<!doctype html><html lang="en">
<style>#onetrust-accept-btn-handler {background:orange}</style>
<div id="onetrust-button-group">
<button id="onetrust-reject-all-handler">Reject All</button>
<button id="onetrust-accept-btn-handler">Accept Cookies</button>
</div><input aria-label="Note">
<script>window.actions=[];document.querySelectorAll("button").forEach(b=>b.onclick=()=>actions.push(b.textContent))</script>`;

test("prepare a report opens a fixed PWA link without sharing the active page", async () => {
  const { context, activate } = await launch();
  try {
    const page = context.pages()[0];
    const handoffs: { url: string; referrer?: string }[] = [];
    await context.route("**/*", route => {
      const request = route.request();
      if (!request.url().startsWith("https://private.example.org/")) {
        handoffs.push({ url: request.url(), referrer: request.headers().referer });
      }
      return route.fulfill({ contentType: "text/html", body: "<main>Private notes</main>" });
    });
    await page.goto("https://private.example.org/user?token=hidden#fragment");
    const original = await page.content();
    const popup = await activate(page);
    assert.match(popup.text, /Prepare a report/);
    assert.deepEqual(handoffs, []);
    const origin = process.env.PWA_ORIGIN ?? "http://localhost:3000";
    const target = origin + "/#report";
    assert.equal(await popup.evaluate("document.querySelector('#prepare').href"), target);
    const opened = context.waitForEvent("page");
    await popup.evaluate("setTimeout(() => document.querySelector('#prepare').click(), 50)");
    const report = await opened;
    await report.waitForURL(target);
    assert.deepEqual(handoffs, [{ url: origin + "/", referrer: undefined }]);
    assert.equal(await report.evaluate(() => window.opener), null);
    assert.equal(await page.content(), original);
  } finally {
    await context.close();
  }
});

test("toolbar, undo, invalidation and guide links", { timeout: 90000 }, async () => {
  const { context, activate } = await launch();
  try {
    const requests: string[] = [];
    await context.route("**/*", route => {
      const request = route.request();
      if (!request.isNavigationRequest()) requests.push(request.url());
      return route.fulfill({ contentType: "text/html", body: fixture });
    });
    const page = context.pages()[0];
    const other = await context.newPage();
    await other.goto(url + "?other");
    await page.goto(url);
    const marked = page.locator("[data-light-patterns]");
    const group = page.locator("#onetrust-button-group");
    const original = await group.innerHTML();
    const colors = () => page.locator("button").evaluateAll(nodes => nodes.map(b => getComputedStyle(b).background));
    const initial = await colors();
    assert.equal(await marked.count(), 0);
    for (let i = 0; i < 2; i++) {
      const popup = await activate(page);
      assert.match(popup.text, /Choices rebalanced/);
      await popup.close();
      assert.equal(await other.locator("[data-light-patterns]").count(), 0);
      assert.equal(await marked.count(), 2);
      await page.locator("input").fill("preserved");
      await page.evaluate(() => document.body.dataset.other = "kept");
      const reopened = await activate(page);
      assert.match(reopened.text, /Undo changes/);
      await reopened.evaluate("document.querySelector('button').click()");
      await marked.first().waitFor({ state: "detached" });
      await reopened.close();
      assert.equal(await group.innerHTML(), original);
      assert.deepEqual(await colors(), initial);
      assert.equal(await page.locator("input").inputValue(), "preserved");
      assert.equal(await page.locator("body").getAttribute("data-other"), "kept");
    }
    await (await activate(page)).close();
    await page.setViewportSize({ width: 640, height: 480 });
    await page.evaluate(() => document.body.style.zoom = "200%");
    const styles = await marked.evaluateAll(nodes => nodes.map(b => {
      const s = getComputedStyle(b);
      return [s.font, s.color, s.backgroundColor, s.border, s.padding, s.minHeight, s.minWidth,
        b.scrollWidth <= b.clientWidth && b.scrollHeight <= b.clientHeight];
    }));
    assert.deepEqual(styles[0], styles[1]);
    assert.deepEqual(styles[0].slice(1, 3), ["rgb(255, 255, 255)", "rgb(7, 89, 82)"]);
    assert.equal(styles[0].at(-1), true);
    assert.deepEqual(await page.evaluate("actions"), []);
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await page.keyboard.press("Control+Home");
    await marked.first().focus();
    for (const name of ["Reject All", "Accept Cookies"]) {
      if (name === "Accept Cookies") await page.keyboard.press("Tab");
      const button = page.getByRole("button", { name, exact: true });
      assert.ok(await button.evaluate(b => b === document.activeElement && getComputedStyle(b).outlineStyle !== "none"));
      await page.keyboard.press("Enter");
    }
    assert.deepEqual(await page.evaluate("actions"), ["Reject All", "Accept Cookies"]);
    await page.evaluate(() => history.pushState({}, "", "/new"));
    await marked.first().waitFor({ state: "detached" });
    await page.goto(url);
    await (await activate(page)).close();
    await page.reload();
    assert.equal(await marked.count(), 0);

    for (const change of ["remove()", "after(b.cloneNode(true))", "hidden=true", "disabled=true",
      "textContent='Other'", "setAttribute('aria-label','Other')", "style.opacity='0'"]) {
      await page.goto(url);
      await (await activate(page)).close();
      assert.equal(await marked.count(), 2);
      await page.evaluate("const b=document.querySelector('button'); b." + change);
      await marked.first().waitFor({ state: "detached" });
      const popup = await activate(page);
      assert.match(popup.text, /Banner not matched/);
      await popup.close();
      assert.equal(await marked.count(), 0);
    }
    await page.goto("https://www.cloudflare.com.example.org/");
    const unknown = await activate(page);
    assert.match(unknown.text, /OneTrust controls detected/);
    assert.equal(await marked.count(),0);
    assert.equal(await page.evaluate(()=>document.adoptedStyleSheets.length),0);
    assert.equal(await unknown.evaluate("document.querySelectorAll('section a').length.toString()"), "0");
    await unknown.close();
    await page.goto("https://www.spotify.com/?private=example");
    const guides = await activate(page);
    const links = await guides.evaluate("JSON.stringify([...document.querySelectorAll('section a')].map(a=>({url:a.href,status:a.lastChild.innerText,title:a.firstChild.textContent})))");
    assert.deepEqual(JSON.parse(links), catalog(services, process.env.PWA_ORIGIN ?? "http://localhost:3000", false)["www.spotify.com"]);
    assert.equal(await guides.evaluate("document.querySelector('footer a').href"), "https://github.com/toaster42/Light-Patterns/issues/new");
    await guides.close();
    await page.goto("chrome://version/");
    assert.match((await activate(page)).text, /Page unavailable/);
    assert.deepEqual(requests, []);
  } finally { await context.close(); }
});
