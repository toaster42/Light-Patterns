import type { Rule, Catalog } from "../shared/types";
import { apply } from "../content/apply";

declare const RULES: Rule[];
declare const GUIDES: Catalog;

const title = document.querySelector("h2")!;
const detail = document.querySelector("p")!;
const undo = document.querySelector("button")!;
const list = document.querySelector("section")!;

function status(heading: string, message: string, active = false) {
  title.textContent = heading;
  detail.textContent = message;
  undo.hidden = !active;
}

async function run() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url?.startsWith("https://")) throw Error();
  const tabId = tab.id;
  const url = new URL(tab.url);
  for (const guide of GUIDES[url.hostname] ?? []) {
    const link = document.createElement("a");
    link.href = guide.url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = guide.title;
    const badge = document.createElement("small");
    badge.textContent = guide.status;
    link.append(badge);
    list.append(link);
    list.hidden = false;
  }
  const rule = RULES.find(r => "https://" + r.host === url.origin && r.path === url.pathname);
  if (!rule) return status("No matching rule", "This page is unchanged.");
  async function execute(rule: Rule, revert: boolean) {
    const [frame] = await chrome.scripting.executeScript({
      target: { tabId }, func: apply, args: [rule, revert]
    });
    if (!frame?.result) throw Error();
    return frame.result;
  }
  if (await execute(rule, false) !== "applied")
    return status("Banner not matched", "The reviewed controls aren’t visible here. Nothing changed.");
  status("Choices rebalanced", rule.explanation, true);
  undo.onclick = async () => {
    try {
      await execute(rule, true);
      status("Original styles restored", "Open Light Patterns again to reapply.");
    } catch {
      status("Page unavailable", "Reload the page to restore its original styles.");
    }
  };
}
run().catch(() => status("Page unavailable", "Open a regular HTTPS page to use Light Patterns."));
