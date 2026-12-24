import assert from "node:assert/strict";
import { launch } from "./browser";

async function verify() {
  const { context, activate } = await launch();
  try {
    const page = context.pages()[0];
    await page.goto("https://www.cloudflare.com/", { waitUntil: "domcontentloaded" });
    const group = page.locator("#onetrust-button-group");
    await group.waitFor({ timeout: 20000 });
    await page.waitForTimeout(1000);
    const colors = () => group.locator("#onetrust-accept-btn-handler,#onetrust-reject-all-handler")
      .evaluateAll(nodes => nodes.map(n => getComputedStyle(n).backgroundColor));
    const original = await colors();
    assert.equal(new Set(original).size, 2);
    await group.screenshot({ path: "extension/evidence/before.png" });
    const popup = await activate(page);
    console.log(popup.text);
    assert.match(popup.text, /Choices rebalanced/);
    assert.deepEqual(await colors(), ["rgb(7, 89, 82)", "rgb(7, 89, 82)"]);
    await group.screenshot({ path: "extension/evidence/after.png" });
    const tops = await group.locator("[data-light-patterns]").evaluateAll(
      nodes => nodes.map(node => node.getBoundingClientRect().top));
    assert.equal(new Set(tops).size, 1);
    await popup.evaluate("document.querySelector('button').click()");
    await page.locator("[data-light-patterns]").first().waitFor({ state: "detached" });
    // The site's original CSS transitions resume when our style sheet is removed.
    await group.evaluate(async element => {
      await Promise.allSettled(element.getAnimations({ subtree: true })
        .filter(animation => animation instanceof CSSTransition).map(animation => animation.finished));
    });
    assert.deepEqual(await colors(), original);
    console.log("Restored", original);
  } finally { await context.close(); }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
