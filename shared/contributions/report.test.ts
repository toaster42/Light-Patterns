import assert from "node:assert/strict";
import test from "node:test";
import { parseDraft } from "../pattern-engine/schema";
import { duplicateSearch, formatReport, issueForms, type ReportInput } from "./report";

const report: ReportInput = {
  category: "consent",
  subject: "example.org/news",
  expected: "Equal weight",
  observed: "Only Accept is filled",
  steps: "Open the public homepage",
};
const draft = {
  version: 1, providerVersion: 1, provider: "cookiebot", host: "example.org",
  path: "/news", locale: "en", accept: "Accept", reject: "Reject", preset: "filled",
};

test("reports require observations but no provider or review authority", () => {
  const text = formatReport(report);
  assert.ok(text.includes(report.observed));
  assert.ok(!text.includes("Draft"));
  const catalog = formatReport({
    ...report, category: "catalog", subject: "Music export, step 2",
    context: "Partial check in Canada", correction: "Use the archive tab",
  });
  assert.match(catalog, /Music export, step 2[\s\S]*Partial check in Canada[\s\S]*Use the archive tab/);
  assert.throws(() => formatReport({ ...report, observed: "  " }), /observed/i);
  assert.throws(() => formatReport({ ...report, ...{ review: "approved" } }));
});

test("reject private page details and keep pasted Markdown inert", () => {
  for (const subject of ["example.org/?private=yes", "/guide#secret", "https://me:pw@example.org"]) {
    assert.throws(() => formatReport({ ...report, subject }), error =>
      error instanceof Error && !error.message.includes(subject));
  }
  const observed = "Button\r\n```\r\n@team ![image](https://example.org/)";
  const text = formatReport({ ...report, observed });
  assert.ok(text.startsWith("````text\n") && text.endsWith("\n````"));
  assert.ok(text.includes("@team ![image]"));
});

test("consent proposals round-trip through the strict draft parser", () => {
  const json = JSON.stringify(draft);
  const text = formatReport({ ...report, draft: json });
  assert.deepEqual(parseDraft(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)), draft);
  for (const extra of [{ version: 2 }, { selector: "*" }, { review: "approved" }]) {
    assert.throws(() => formatReport({ ...report, draft: JSON.stringify({ ...draft, ...extra }) }));
  }
  assert.throws(() => formatReport({ ...report, draft: json.padEnd(65537) }));
  assert.throws(() => formatReport({ ...report, category: "catalog", draft: json }));
});

test("handoff links never include report data", () => {
  const issues = "https://github.com/toaster42/Light-Patterns/issues";
  assert.equal(duplicateSearch, issues + "?q=is%3Aissue");
  for (const category of ["consent", "catalog"] as const) {
    assert.equal(issueForms[category], issues + "/new?template=" + category + ".yml");
    assert.ok(!issueForms[category].includes(report.subject));
  }
});
