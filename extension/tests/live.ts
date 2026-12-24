import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { launch } from "./browser";
import { providers, type Rule } from "../../shared/pattern-engine/model";

async function verify() {
  const rules: Rule[] = JSON.parse(
    readFileSync("extension/rules/live.json", "utf8"),
  );
  const ids = process.argv.slice(2);
  const selected = rules.filter(r => r.review.status === "approved" && (!ids.length || ids.includes(r.id)));
  assert.ok(selected.length && ids.every(id => selected.some(r => r.id === id)), "Expected approved rule IDs");
  const { context, activate } = await launch();
  const errors = [];
  try {
    for (const rule of selected) {
      const page = await context.newPage();
      try {
        const def = providers[rule.provider];
        const folder = "build/live/" + rule.id;
        await page.goto("https://" + rule.host + rule.path, {
          waitUntil: "domcontentloaded",
          timeout: 20000,
        });
        const group = page.locator(def.group);
        await group.waitFor({ timeout: 10000 });
        await page.waitForTimeout(1000);
        const colors = () =>
          group
            .locator(def.accept + "," + def.reject)
            .evaluateAll((nodes) =>
              nodes.map((n) => getComputedStyle(n).backgroundColor),
            );
        const before = await colors();
        assert.equal(new Set(before).size, 2);
        const original = await group.screenshot({ timeout: 20000 });
        const popup = await activate(page);
        assert.match(popup.text, /Choices rebalanced/);
        await page.waitForTimeout(400);
        const after = await colors();
        assert.deepEqual(
          after,
          Array(2).fill(
            rule.preset === "filled" ? "rgb(7, 89, 82)" : "rgb(255, 255, 255)",
          ),
        );
        const adjusted = await group.screenshot({ timeout: 20000 });
        await popup.evaluate("document.querySelector('button').click()");
        await page
          .locator("[data-light-patterns]")
          .first()
          .waitFor({ state: "detached" });
        await page.waitForTimeout(850);
        assert.deepEqual(await colors(), before);
        mkdirSync(folder, { recursive: true });
        writeFileSync(folder + "/before.png", original);
        writeFileSync(folder + "/after.png", adjusted);
        writeFileSync(
          folder + "/review.json",
          JSON.stringify(
            {
              host: rule.host,
              digest: rule.review.digest,
              before,
              after,
              restored: true,
            },
            null,
            2,
          ) + "\n",
        );
        console.log("PASS", rule.id);
      } catch (error) {
        errors.push(rule.id);
        console.error(rule.id, String(error).slice(0, 220));
      } finally {
        await page.close();
      }
    }
  } finally {
    await context.close();
  }
  assert.deepEqual(errors, []);
}
verify().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
