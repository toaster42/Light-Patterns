import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, cpSync, rmSync } from "node:fs";
import { chromium } from "playwright";
import {
  providers,
  selectRules,
  type Provider,
} from "../../shared/pattern-engine/model";
import { validateRules } from "../../shared/pattern-engine/schema";
import { checkEvidence } from "../build/review";
import { tmpdir } from "node:os";
import { join } from "node:path";
import live from "../rules/live.json";

const rules = validateRules(live);
const content = readFileSync("build/extension/content.js", "utf8");
function attr(selector: string) {
  return (
    (selector.startsWith("#") ? "id" : "class") + '="' + selector.slice(1) + '"'
  );
}

test("review, fixture and provider coverage", () => {
  assert.equal(new Set(rules.map((r) => r.host)).size >= 10, true);
  assert.deepEqual(
    new Set(rules.map((r) => r.provider)),
    new Set(Object.keys(providers)),
  );
  for (const r of rules) checkEvidence(r);
  const first = rules[0];
  assert.throws(
    () => checkEvidence({ ...first, locale: "fr" }),
    /Stale review/,
  );
  assert.equal(
    validateRules([
      { ...first, review: { ...first.review, status: "retired" } },
      ...rules.slice(1),
    ]).length,
    rules.length - 1,
  );
});

test(
  "exercise every released layout and its negative cases",
  { timeout: 120000 },
  async () => {
    const browser = await chromium.launch({ channel: "chromium" });
    try {
      const context = await browser.newContext({
        viewport: { width: 640, height: 480 },
      });
      const page = await context.newPage();
      const second = await context.newPage();
      await page.context().route("**/*", (route) =>
        route.fulfill({
          contentType: "text/html",
          body: "<!doctype html><body></body>",
        }),
      );
      for (const r of rules) {
        const fixture = JSON.parse(
          readFileSync("extension/tests/fixtures/" + r.id + ".json", "utf8"),
        );
        const p = providers[fixture.provider as Provider];
        const html = `<style>body{zoom:2}button{background:white} ${p.accept}{background:blue}</style>
        <div ${attr(p.group)}><button ${attr(p.reject)}>${fixture.reject}</button><button ${attr(p.accept)}>${fixture.accept}</button></div>
        <input value="retained">`;
        await page.goto("https://" + r.host + r.path);
        await second.goto(page.url());
        await second.evaluate(
          ({ html, lang }) => {
            document.documentElement.lang = lang;
            document.body.innerHTML = html;
          },
          { html, lang: r.locale },
        );
        await page.bringToFront();
        await page.evaluate(
          ({ html, lang }) => {
            document.documentElement.lang = lang;
            document.body.innerHTML = html;
            document.querySelector("input")!.focus();
            document.addEventListener(
              "click",
              () => (document.body.dataset.clicked = "yes"),
            );
          },
          { html, lang: r.locale },
        );
        const before = await page.locator("body").innerHTML();
        for (let i = 0; i < 2; i++) {
          const result = (await page.evaluate(content)) as {
            state: string;
            preset: string;
          };
          assert.equal(result.state, "applied", r.id);
          assert.equal(result.preset, r.preset);
          assert.deepEqual(await page.evaluate(content), result);
          assert.equal(
            await second.locator("[data-light-patterns]").count(),
            0,
          );
          assert.ok(
            await page.evaluate(
              () =>
                document.activeElement?.tagName === "INPUT" &&
                !document.body.dataset.clicked,
            ),
          );
          const buttons = page.locator("button");
          const styles = await buttons.evaluateAll((nodes) =>
            nodes.map((b) => {
              const s = getComputedStyle(b);
              return [
                s.color,
                s.backgroundColor,
                s.font,
                s.padding,
                s.border,
                s.minWidth,
                s.minHeight,
                b.scrollWidth <= b.clientWidth,
              ];
            }),
          );
          assert.deepEqual(styles[0], styles[1]);
          assert.equal(styles[0].at(-1), true);
          const colors = ["rgb(255, 255, 255)", "rgb(7, 89, 82)"];
          assert.deepEqual(
            styles[0].slice(0, 2),
            r.preset === "filled" ? colors : colors.reverse(),
          );
          await page.keyboard.press("Shift+Tab");
          assert.ok(
            await buttons
              .last()
              .evaluate(
                (b) =>
                  document.activeElement === b &&
                  getComputedStyle(b).outlineStyle !== "none",
              ),
          );
          for (const name of [r.accept, r.reject]) {
            await page
              .getByRole("button", { name, exact: true })
              .press("Enter");
            assert.equal(
              await page.locator("body").getAttribute("data-clicked"),
              "yes",
            );
            await page.evaluate(() => delete document.body.dataset.clicked);
          }
          await page.evaluate("window.lightPatterns.clear()");
          assert.equal(await page.locator("body").innerHTML(), before);
          assert.equal(await page.locator("input").inputValue(), "retained");
          await page.locator("input").focus();
        }
        await page.evaluate(content);
        await page
          .locator("button")
          .first()
          .evaluate((b) => b.replaceWith(b.cloneNode(true)));
        await page
          .locator("[data-light-patterns]")
          .first()
          .waitFor({ state: "detached", timeout: 2000 });
        assert.equal(
          await page.evaluate(() => document.adoptedStyleSheets.length),
          0,
        );
        for (const change of [
          "b.disabled=true",
          "b.hidden=true",
          "b.after(b.cloneNode(true))",
          "b.textContent='Changed'",
          "b.style.background='blue'",
          "document.documentElement.lang='xx'",
        ]) {
          await page.evaluate((html) => (document.body.innerHTML = html), html);
          await page.evaluate(
            "{const b=document.querySelector('button');" + change + "}",
          );
          const original = await page.locator("body").innerHTML();
          await page.evaluate(content);
          assert.equal(await page.locator("body").innerHTML(), original);
          assert.equal(
            await page.evaluate(() => document.adoptedStyleSheets.length),
            0,
          );
        }
      }
    } finally {
      await browser.close();
    }
  },
);

test("language resolution is order independent and retired variants stay inactive", () => {
  const first = rules[0];
  const french = { ...first, locale: "fr", id: "second" };
  const origin = "https://" + first.host;
  for (const pair of [
    [first, french],
    [french, first],
  ]) {
    for (const rule of pair)
      assert.deepEqual(
        selectRules(pair, origin, first.path, first.provider, rule.locale),
        [rule],
      );
  }
  assert.throws(() =>
    validateRules([first, { ...first, id: "alias", locale: "EN" }]),
  );
  assert.deepEqual(
    selectRules(
      [{ ...first, review: { ...first.review, status: "retired" } }],
      origin,
      first.path,
      first.provider,
      first.locale,
    ),
    [],
  );
});
test("build rejects missing evidence and fixtures", () => {
  const first = rules[0];
  const root = mkdtempSync(join(tmpdir(), "light-review-"));
  try {
    assert.throws(() => checkEvidence(first, root), /review.json/);
    const dir = "/evidence/" + first.id;
    cpSync("extension" + dir, root + dir, { recursive: true });
    assert.throws(() => checkEvidence(first, root), /fixtures/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
