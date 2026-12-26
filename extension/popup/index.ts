import {
  providers,
  taxonomy,
  type Provider,
} from "../../shared/pattern-engine/model";
import type { Catalog } from "../shared/types";
declare const GUIDES: Catalog | null;
declare const REPORT_URL: string;

document.querySelector<HTMLAnchorElement>("#prepare")!.href = REPORT_URL;

const title = document.querySelector("h2")!;
const detail = document.querySelector("p")!;
const undo = document.querySelector("button")!;

function status(heading: string, message: string, active = false) {
  title.textContent = heading;
  detail.textContent = message;
  undo.hidden = !active;
}

async function run() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url?.startsWith("https://")) throw Error();
  const tabId = tab.id;
  if (GUIDES) {
    const guides = GUIDES[new URL(tab.url).hostname] ?? [];
    if (guides.length) {
      const list = document.createElement("section");
      const heading = document.createElement("h3");
      heading.textContent = "Service guides";
      list.append(heading);
      for (const guide of guides) {
        const link = document.createElement("a");
        link.href = guide.url;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = guide.title;
        const badge = document.createElement("small");
        badge.textContent = guide.status;
        link.append(badge);
        list.append(link);
      }
      document.querySelector("footer")!.before(list);
    }
  }

  const [frame] = await chrome.scripting.executeScript({
    target: { tabId },
    files: ["content.js"],
  });
  const result = frame?.result as { state: string; provider?: Provider };
  if (!result) throw Error();
  const name = result.provider && providers[result.provider].name;
  if (result.state === "recognized")
    return status(
      "No matching rule",
      name +
        " controls detected. This variant is unreviewed. Nothing changed. You can report it below.",
    );
  if (result.state === "balanced")
    return status(
      "Matching fills",
      name + " choices already share a background. Nothing changed.",
    );
  if (result.state === "unknown")
    return status("No matching rule", "This page is unchanged.");
  if (result.state !== "applied")
    return status(
      "Banner not matched",
      "Could not verify both controls and their layout. Nothing changed.",
    );
  status(
    "Choices rebalanced",
    name +
      " · " +
      taxonomy.issue +
      ". " +
      taxonomy.remedy +
      " applied. No consent was submitted.",
    true,
  );
  undo.onclick = async () => {
    try {
      await chrome.scripting.executeScript({
        target: { tabId, documentIds: [frame.documentId!] },
        func: () => {
          (
            window as Window & { lightPatterns?: { clear: () => void } }
          ).lightPatterns?.clear();
        },
      });
      status(
        "Original styles restored",
        "Open Light Patterns again to reapply.",
      );
    } catch {
      status(
        "Page unavailable",
        "Reload the page to restore its original styles.",
      );
    }
  };
}
run().catch(() =>
  status(
    "Page unavailable",
    "Open a regular HTTPS page to use Light Patterns.",
  ),
);
