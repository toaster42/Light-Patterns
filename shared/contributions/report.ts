import { z } from "zod";
import { parseDraft } from "../pattern-engine/schema";

const prose = z.string().trim().max(2000, "Use at most 2,000 characters per description.");
const reportSchema = z.strictObject({
  category: z.enum(["consent", "catalog"]),
  subject: z.string().trim().min(1, "Enter a public page or guide.")
    .max(600, "Shorten the page or guide name to 600 characters.")
    .regex(/^[^?#@\p{Cc}]+$/u, "Remove queries, fragments and account details from the page or guide name."),
  expected: prose.min(1, "Describe what you expected."),
  observed: prose.min(1, "Describe what you observed."),
  steps: prose.min(1, "Enter the steps to reproduce this."),
  context: prose.optional(),
  correction: prose.optional(),
  draft: z.string().optional(),
});

export type ReportInput = z.input<typeof reportSchema>;

const issues = "https://github.com/toaster42/Light-Patterns/issues";
export const duplicateSearch = issues + "?q=is%3Aissue";
export const issueForms = {
  consent: issues + "/new?template=consent.yml",
  catalog: issues + "/new?template=catalog.yml",
} as const;

export function formatReport(input: ReportInput) {
  const result = reportSchema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    if (!issue.path.length) throw Error("Check the report fields and remove any extra data.");
    throw Error(issue.message);
  }
  const r = result.data;
  const lines = [
    r.category === "consent" ? "Consent banner" : "Service guide or migration",
    "Subject: " + r.subject,
    "Expected: " + r.expected,
    "Observed: " + r.observed,
    "Steps: " + r.steps,
  ];
  if (r.context) lines.push("Context: " + r.context);
  if (r.correction) lines.push("Suggested correction: " + r.correction);
  if (r.draft !== undefined) {
    if (r.category !== "consent") throw Error("Only consent reports can include rule drafts.");
    try {
      lines.push("Draft proposal (unreviewed)", JSON.stringify(parseDraft(r.draft), null, 2));
    } catch {
      throw Error("Select a valid version 1 draft of at most 64 KiB.");
    }
  }
  // Keep links, mentions and embedded Markdown inert even when pasted into GitHub.
  const body = lines.join("\n").replace(/\r\n?/g, "\n");
  const ticks = body.match(/`+/g) ?? [];
  const fence = "`".repeat(ticks.reduce((max, run) => Math.max(max, run.length), 2) + 1);
  return fence + "text\n" + body + "\n" + fence;
}
