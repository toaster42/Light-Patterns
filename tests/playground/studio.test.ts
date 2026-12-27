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
      await button("Neutral wording").focus();
      await page.keyboard.press("Tab");
      assert.ok(
        await button("Cancellation").evaluate(
          (el) => el === document.activeElement,
        ),
      );
      await page.keyboard.press("Enter");
      const flow = page.getByRole("region", {
        name: "Cancellation simulation",
      });
      const heading = flow.getByRole("status").getByRole("heading");
      const keep = "Keep subscription";
      const cancel = "Cancel subscription";
      const confirm = "Confirm simulated cancellation";
      const overview = "Plan overview";
      const review = "Review cancellation";
      const offer = "Before you go";
      assert.equal(await heading.innerText(), overview);
      assert.match(await flow.getByRole("status").innerText(), /June 30.*\$8/);
      assert.equal(await flow.locator("a, input, form").count(), 0);

      async function move(action: string, expected: string) {
        await button(action).press("Enter");
        assert.equal(await heading.innerText(), expected);
        assert.ok(
          await heading.evaluate((el) => el === document.activeElement),
        );
        assert.match(await flow.innerText(), /simulation only/i);
        assert.equal(
          await button(confirm).count(),
          expected === review ? 1 : 0,
        );
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      for (const [version, width, route] of [
        [
          "Clear",
          1280,
          [
            [cancel, review],
            [confirm, "Subscription canceled"],
          ],
        ],
        [
          "Buried",
          320,
          [
            [cancel, offer],
            ["Continue cancellation", review],
            [confirm, "Subscription canceled"],
          ],
        ],
      ] as const) {
        await page.setViewportSize({ width, height: 900 });
        await activate(version);
        assert.equal(
          await button(version).getAttribute("aria-pressed"),
          "true",
        );
        if (version === "Clear") {
          const style = (name: string) =>
            button(name).evaluate((el) => {
              const css = getComputedStyle(el);
              return [
                css.backgroundColor,
                css.color,
                css.font,
                el.clientWidth,
                el.clientHeight,
              ];
            });
          assert.deepEqual(await style(keep), await style(cancel));
        }
        for (const [action, expected] of route) {
          await move(action, expected);
          if (expected === review) {
            const terms = await flow.getByRole("status").innerText();
            assert.match(terms, /\$8.*renewal/i);
            assert.match(terms, /access ends on June 30/i);
            assert.match(terms, /keep your account/i);
          }
        }
        assert.match(
          await button(version).innerText(),
          new RegExp(route.length + " steps"),
        );
        const path = flow.getByRole("list", { name: version + " path" });
        assert.deepEqual(
          await path.getByRole("listitem").allTextContents(),
          route.map(([action]) => action),
        );
        await move("Reset", overview);
        await move(cancel, version === "Clear" ? review : offer);
        await move("Back", overview);
        await move(keep, "Subscription kept");
        await move("Reset", overview);
      }
      await move(cancel, offer);
      await move(keep, "Subscription kept");
      await move("Reset", overview);
      await move(cancel, offer);
      await move("Clear", overview);
      await move(cancel, review);
      await move(keep, "Subscription kept");
      await button("Cancellation").focus();
      await page.keyboard.press("Tab");
      const focus = page.locator(":focus-visible");
      assert.ok(await button("Checkout").and(focus).isVisible());
      await page.keyboard.press("Enter");
      const cart = page.getByRole("region", { name: "Checkout simulation" });
      const receipt = cart.getByRole("status");
      const items = [
        /Warranty \$6\.00 one-time/i,
        /Shipping insurance \$2\.50 one-time/i,
        /Donation \$1\.50 one-time/i,
        /Support membership \$5\.00 today, then \$5\.00 per month starting next month/i,
      ].map((name) => cart.getByRole("checkbox", { name }));
      assert.match(
        await cart.innerText(),
        /simulation only.*no order or payment/i,
      );
      assert.equal(
        await cart.locator("a, form, input:not([type=checkbox])").count(),
        0,
      );
      assert.equal(await cart.getByRole("button").count(), 3);
      assert.equal(await receipt.getAttribute("aria-atomic"), "true");
      async function checkCart(checked: boolean[], amounts: string[]) {
        assert.match(
          await cart.innerText(),
          /Headphones\s+Advertised price\s+\$40\.00/i,
        );
        assert.deepEqual(
          await Promise.all(items.map((item) => item.isChecked())),
          checked,
        );
        assert.deepEqual(await receipt.locator("dt").allTextContents(), [
          "Due today",
          "Above advertised price",
          "Monthly starting next month",
        ]);
        assert.deepEqual(
          await receipt.locator("dd").allTextContents(),
          amounts,
        );
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      const all = [true, true, true, true];
      const none = [false, false, false, false];
      const full = ["$55.00", "$15.00", "$5.00"];
      const base = ["$40.00", "$0.00", "$0.00"];
      await checkCart(all, full);
      for (const item of [
        button("Urgency"),
        button("Preselected extras"),
        button("Explicit opt-in"),
        button("Reset"),
        ...items,
      ]) {
        await page.keyboard.press("Tab");
        assert.ok(await item.and(focus).isVisible());
      }
      await page.keyboard.press("Space");
      await checkCart([true, true, true, false], ["$50.00", "$10.00", "$0.00"]);
      for (const item of items.slice(0, 3)) await item.press("Space");
      await checkCart(none, base);
      assert.match(await cart.innerText(), /All four extras start checked/i);
      await activate("Reset");
      await checkCart(all, full);
      for (const item of items.slice(0, 3)) await item.press("Space");
      const membership = [false, false, false, true];
      const firstMonth = ["$45.00", "$5.00", "$5.00"];
      await checkCart(membership, firstMonth);
      await page.setViewportSize({ width: 1280, height: 900 });
      await activate("Explicit opt-in");
      await checkCart(none, base);
      await items[3].press("Space");
      await checkCart(membership, firstMonth);
      assert.match(await cart.innerText(), /All four extras start unchecked/i);
      await activate("Preselected extras");
      await checkCart(all, full);
      await activate("Explicit opt-in");
      await checkCart(none, base);
      await button("Checkout").focus();
      await page.keyboard.press("Tab");
      assert.ok(await button("Urgency").and(focus).isVisible());
      await page.keyboard.press("Enter");
      const urgency = page.getByRole("region", { name: "Urgency simulation" });
      const summary = urgency.getByRole("status");
      const misleading = urgency.getByRole("region", { name: "Misleading offer" });
      const fixed = urgency.getByRole("region", { name: "Fixed offer" });
      assert.equal(await summary.getAttribute("aria-atomic"), "true");
      assert.equal(await urgency.locator("a, form, input").count(), 0);
      assert.equal(await urgency.getByRole("button").count(), 3);
      const claims = await urgency.innerText();
      assert.match(claims, /Only 2 left[\s\S]*inventory record[\s\S]*4 in stock on May 8/i);
      assert.match(claims, /17 people are viewing this[\s\S]*dispatch schedule[\s\S]*2 business days/i);
      async function checkOffers(time: string, restarting: number, stable: number) {
        assert.ok(await urgency.getByText("Simulated time " + time).isVisible());
        assert.match(await fixed.innerText(), /Ends at 12:10/);
        for (const [panel, minutes] of [[misleading, restarting], [fixed, stable]] as const) {
          assert.ok(await panel.getByText("10% off").isVisible());
          assert.ok(await panel.getByText(minutes + " minutes left", { exact: true }).isVisible());
          assert.ok(await panel.getByText(minutes ? "Available" : "Expired", { exact: true }).isVisible());
        }
        const result = (m: number) => m ? m + " minutes left" : "expired";
        assert.equal(await summary.textContent(),
          time + ". Misleading offer, " + result(restarting) + ". Fixed offer, " + result(stable) + ".");
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      async function clockAction(name: string) {
        await button(name).press("Space");
        assert.ok(await button(name).and(focus).isVisible());
      }
      await checkOffers("12:00", 10, 10);
      for (const name of ["Advance time", "Simulate refresh", "Reset"]) {
        await page.keyboard.press("Tab");
        assert.ok(await button(name).and(focus).isVisible());
      }
      await page.setViewportSize({ width: 320, height: 900 });
      await clockAction("Advance time");
      await checkOffers("12:05", 5, 5);
      await clockAction("Simulate refresh");
      await checkOffers("12:05", 10, 5);
      await clockAction("Advance time");
      await checkOffers("12:10", 5, 0);
      await clockAction("Advance time");
      await checkOffers("12:15", 0, 0);
      await clockAction("Simulate refresh");
      await checkOffers("12:15", 10, 0);
      await clockAction("Reset");
      await checkOffers("12:00", 10, 10);
      await clockAction("Advance time");
      await clockAction("Advance time");
      await checkOffers("12:10", 0, 0);
      await activate("Checkout");
      await activate("Urgency");
      await checkOffers("12:00", 10, 10);
      await page.setViewportSize({ width: 1280, height: 900 });
      await activate("Neutral wording");
      await checkPair([
        "Send me weekly tips",
        "No, I prefer to stay uninformed",
      ]);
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
