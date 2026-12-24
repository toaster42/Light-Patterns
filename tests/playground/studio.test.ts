import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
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
      await page.getByRole("checkbox").check();
      assert.equal(
        await page.locator("aside").getAttribute("data-decision"),
        "balanced",
      );
      await page.getByRole("checkbox").uncheck();
      await page.getByLabel("Exact host").fill("example.org");
      const pending = page.waitForEvent("download");
      await page.getByText("Export JSON").click();
      const file = await (await pending).path();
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
