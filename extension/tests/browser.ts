import { chromium, type Page } from "playwright";
import { resolve } from "node:path";

export async function launch(channel = "chromium", folder = "build/extension") {
  const context = await chromium.launchPersistentContext("", {
    channel, ignoreDefaultArgs: ["--disable-extensions"],
    args: ["--enable-unsafe-extension-debugging"]
  });
  const cdp = await context.browser()!.newBrowserCDPSession();
  const { id } = await cdp.send("Extensions.loadUnpacked", { path: resolve(folder) });
  context.setDefaultTimeout(6000);
  async function activate(page: Page) {
    await page.bringToFront();
    await page.waitForFunction(() => document.visibilityState === "visible");
    await page.waitForTimeout(150);
    const { targetInfos } = await cdp.send("Target.getTargets", {
      filter: [{ type: "tab" }, { exclude: true }]
    });
    const targetInfo = targetInfos.find(t => t.url === page.url());
    if (!targetInfo) throw Error(JSON.stringify(targetInfos.map(t => t.type)));
    await cdp.send("Extensions.triggerAction", { id, targetId: targetInfo.targetId });
    // Chromium exposes action popups as CDP targets outside Playwright's tab list.
    for (let i = 0; i < 50; i++) {
      await page.waitForTimeout(50);
      const targets = await cdp.send("Target.getTargets");
      const popup = targets.targetInfos.find(t => t.url === "chrome-extension://" + id + "/popup.html");
      if (!popup) continue;
      const attached = await cdp.send("Target.attachToTarget", { targetId: popup.targetId }).catch(() => null);
      if (!attached) continue;
      const { sessionId } = attached;
      let counter = 0;
      async function command(method: string, params: object): Promise<string> {
        const request = ++counter;
        return new Promise((resolve, reject) => {
          const timeout = setTimeout(() => reject(Error("Popup timed out")), 4000);
          function receive(event: { sessionId: string; message: string }) {
            const data = JSON.parse(event.message);
            if (event.sessionId !== sessionId || data.id !== request) return;
            cdp.off("Target.receivedMessageFromTarget", receive);
            clearTimeout(timeout);
            if (data.result?.exceptionDetails) reject(Error(data.result.exceptionDetails.text));
            else resolve(method === "Page.captureScreenshot" ? data.result.data : data.result.result.value);
          }
          cdp.on("Target.receivedMessageFromTarget", receive);
          const message = JSON.stringify({ id: request, method, params });
          cdp.send("Target.sendMessageToTarget", { sessionId, message }).catch(reject);
        });
      }
      const evaluate = (expression: string) => command("Runtime.evaluate", { expression });
      const screenshot = () => command("Page.captureScreenshot", { format: "png" });
      for (let attempt = 0; attempt < 50; attempt++) {
        const text = await evaluate("document.body?.innerText");
        if (text && !text.includes("Checking this page")) return {
          text, evaluate, screenshot, close: async () => {
            await cdp.send("Target.closeTarget", { targetId: popup.targetId });
            for (let i = 0; i < 50; i++) {
              const { targetInfos } = await cdp.send("Target.getTargets");
              if (!targetInfos.some(t => t.targetId === popup.targetId)) return;
              await page.waitForTimeout(50);
            }
            throw Error("Popup did not close");
          }
        };
        await page.waitForTimeout(50);
      }
    }
    throw Error("Cannot inspect popup");
  }
  return { context, activate, id };
}
