import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import { parseDraft } from "../../shared/pattern-engine/schema";

test("draft import rejects unsafe data", () => {
  for (const bad of [
    "x".repeat(65537),
    "{}",
    '{"review":"approved"}',
    '{"script":"alert(0)"}',
  ])
    assert.throws(() => parseDraft(bad));
});

test(
  "playground is local, keyboard accessible and round-trips drafts",
  { timeout: 120000 },
  async () => {
    const server = spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "-H",
        "127.0.0.1",
        "-p",
        "0",
      ],
      { stdio: ["ignore", "pipe", "inherit"] },
    );
    const browser = await chromium.launch({ channel: "chromium" });
    try {
      const origin = await new Promise<string>((resolve, reject) => {
        const timeout = setTimeout(
          () => reject(Error("PWA startup timeout")),
          30000,
        );
        server.stdout.on("data", (chunk) => {
          const url = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
          if (url) {
            clearTimeout(timeout);
            resolve(url);
          }
        });
        server.on("exit", () => {
          clearTimeout(timeout);
          reject(Error("Server stopped"));
        });
      });
      const page = await browser.newPage();
      const external: string[] = [];
      await page.route("**/*", (route) => {
        if (
          route
            .request()
            .url()
            .startsWith(origin + "/")
        )
          return route.continue();
        external.push(route.request().url());
        return route.abort();
      });
      await page.goto(origin);
      await page.locator('a[href="/playground"]').click();
      await page.waitForLoadState("networkidle");
      for (const width of [1280, 360]) {
        await page.setViewportSize({ width, height: 920 });
        for (const key of ["onetrust", "cookieyes", "cookiebot"]) {
          await page.getByLabel("Provider").selectOption(key);
          await page.getByRole("button", { name: "outlined" }).click();
          assert.equal(
            await page.locator("aside").getAttribute("data-decision"),
            "eligible",
          );
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
          assert.equal(await page.locator("article").count(), 2);
          const pair = await page
            .locator("article")
            .last()
            .locator("button")
            .evaluateAll((buttons) =>
              buttons.map((b) => getComputedStyle(b).backgroundColor),
            );
          assert.deepEqual(pair, ["rgb(255, 255, 255)", "rgb(255, 255, 255)"]);
        }
        mkdirSync("build/screens", { recursive: true });
        await page.screenshot({
          path: "build/screens/" + width + ".png",
          fullPage: true,
        });
      }
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const host = page.getByLabel("Exact host");
      await host.fill("example.org");
      await page.getByRole("checkbox").check();
      const reviewed = page.getByRole("heading", { name: /Reviewed examples/ });
      const count = await reviewed.innerText();
      const simulation = page.getByRole("region", {
        name: "Wording simulation",
      });
      const status = simulation.getByRole("status");
      const choices = simulation.locator("button:disabled");
      async function activate(name: string) {
        const control = button(name);
        await control.focus();
        await page.keyboard.press("Enter");
        assert.ok(await page.locator("button:focus-visible").count());
      }
      async function checkPair(labels: readonly string[]) {
        assert.deepEqual(await choices.allTextContents(), labels);
        for (const label of labels) assert.ok(await button(label).isDisabled());
        const [left, right] = await choices.evaluateAll((nodes) =>
          nodes.map((node) => {
            const css = getComputedStyle(node);
            return [
              css.color,
              css.backgroundColor,
              css.fontWeight,
              node.clientWidth,
            ];
          }),
        );
        assert.deepEqual(left, right);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      assert.equal(
        await button("Cookie choices").getAttribute("aria-pressed"),
        "true",
      );
      await button("Cookie choices").focus();
      await page.keyboard.press("Tab");
      assert.ok(
        await button("Neutral wording").evaluate(
          (el) => el === document.activeElement,
        ),
      );
      await page.keyboard.press("Enter");
      assert.equal(await host.isVisible(), false);
      for (const [width, title, original, neutral] of [
        [
          1280,
          "Weekly newsletter",
          ["Send me weekly tips", "No, I prefer to stay uninformed"],
          ["Subscribe to weekly tips", "No thanks"],
        ],
        [
          320,
          "One-time promotion",
          ["Yes, I love saving", "No, I like paying more"],
          ["Apply 10% off this order", "Continue without 10% off"],
        ],
      ] as const) {
        await page.setViewportSize({ width, height: 900 });
        await activate(title);
        for (let i = 0; i < 2; i++) {
          await checkPair(original);
          await activate("Show neutral wording");
          await checkPair(neutral);
          assert.match(await status.innerText(), /neutral wording shown/i);
          assert.deepEqual(
            await simulation.getByRole("listitem").allTextContents(),
            original,
          );
          assert.ok(
            await button("Undo").evaluate(
              (el) => el === document.activeElement,
            ),
          );
          await activate("Undo");
          assert.match(await status.innerText(), /original wording/i);
          await checkPair(original);
        }
        await activate("Show neutral wording");
      }
      await activate("Factual consequence");
      await checkPair(["Apply 10% off this order", "Continue without 10% off"]);
      assert.match(await status.innerText(), /no change needed/i);
      assert.equal(await button("Undo").count(), 0);
      assert.equal(await button("Show neutral wording").count(), 0);
      await activate("Cookie choices");
      assert.equal(await reviewed.innerText(), count);
      assert.equal(await host.inputValue(), "example.org");
      assert.ok(await page.getByRole("checkbox").isChecked());
      assert.equal(
        await button("outlined").getAttribute("aria-pressed"),
        "true",
      );
      assert.equal(
        await page.locator("aside").getAttribute("data-decision"),
        "balanced",
      );
      await page.getByRole("checkbox").uncheck();
      const pending = page.waitForEvent("download");
      await page.getByText("Export JSON").click();
      const file = await (await pending).path();
      const draft = parseDraft(readFileSync(file, "utf8"));
      assert.equal(draft.host, "example.org");
      assert.equal(draft.preset, "outlined");
      assert.equal(draft.provider, "cookiebot");
      await page.reload({ waitUntil: "networkidle" });
      const upload = page.locator("input[type=file]");
      await upload.setInputFiles(file);
      await page.getByText("Draft loaded locally.").waitFor();
      for (const bad of [
        "{",
        "x".repeat(65537),
        '{"review":{"status":"approved"}}',
      ]) {
        await upload.setInputFiles({
          name: "bad.json",
          mimeType: "application/json",
          buffer: Buffer.from(bad),
        });
        await page.getByText(/Import failed/).waitFor();
        assert.equal(
          await page.getByLabel("Exact host").inputValue(),
          "example.org",
        );
      }
      await page.getByText("Reset", { exact: true }).focus();
      await page.keyboard.press("Enter");
      assert.equal(
        await page.getByLabel("Exact host").inputValue(),
        "www.cloudflare.com",
      );
      assert.deepEqual(external, []);
    } finally {
      server.kill();
      await browser.close();
    }
  },
);
