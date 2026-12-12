import { z } from "zod";

// gray-matter / js-yaml auto-parses unquoted YYYY-MM-DD into a Date object;
// this accepts either a Date or an ISO date string and normalizes to YYYY-MM-DD.
const isoDateString = z.preprocess((val) => {
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString().slice(0, 10);
  }
  return val;
}, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD date"));

export const TaskTypeSchema = z.enum(["export", "cancel", "import"]);

export const ExecutionTierSchema = z.enum([
  "manual",       // Guided checklist & deep links
  "browser_api",  // In-browser OAuth PKCE / API calls
  "local_script", // Exportable CLI / Python / Node / AI-agent handoff
]);

export const VerificationStatusSchema = z.enum([
  "tested",       // Verified end-to-end by a contributor
  "partial",      // Some steps verified, others untested
  "untested",     // AI-discovered or documented from official docs only
  "outdated",     // Flagged as broken due to service changes
]);

export const ScopeSchema = z.object({
  service: z.string().min(1, "Source service slug is required (e.g., spotify)"),
  destination_service: z.string().min(1).optional(),
  task: TaskTypeSchema,
  account_types: z.array(z.string().min(1)).default(["personal"]),
  plans: z.array(z.string().min(1)).optional(), // e.g., ["Free", "Premium"]
  regions: z.array(z.string().min(1)).default(["global"]), // e.g., ["US", "EU"]
  platforms: z.array(z.enum(["web", "ios", "android", "desktop", "api"])).default(["web"]),
});

export const DataDetailsSchema = z.object({
  formats: z.array(z.string().min(1)).min(1, "List at least one format (e.g., JSON, CSV, ZIP)"),
  included: z.array(z.string().min(1)).default([]),
  omitted: z.array(z.string().min(1)).default([]),
  attachments_handling: z.string().optional(),
  estimated_wait: z.string().optional(), // e.g., "Instant", "Up to 5 days"
});

export const CancellationDetailsSchema = z.object({
  action_type: z.enum(["cancel_subscription", "delete_account", "both"]),
  confirmation_method: z.string().min(1, "Describe how to confirm the cancellation"),
  billing_consequences: z.string().min(1, "Describe when billing stops or prorates"),
  access_consequences: z.string().min(1, "Describe when access or data is lost"),
});

export const VerificationSchema = z.object({
  last_verified: isoDateString,
  status: VerificationStatusSchema,
  tested_by: z.enum(["human", "ai_assisted_human_verified", "ai_unverified"]),
  what_was_tested: z.string().min(1),
  known_limitations: z.array(z.string().min(1)).default([]),
});

export const SafetySchema = z.object({
  irreversible: z.boolean(),
  permissions_required: z.array(z.string().min(1)).default([]),
  warnings: z.array(z.string().min(1)).default([]),
});

export const PatternFrontmatterSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, "Use format: <service>/<task-slug>"),
    title: z.string().min(5).max(120),
    summary: z.string().min(10).max(300),
    execution_tier: ExecutionTierSchema,
    scope: ScopeSchema,
    prerequisites: z.array(z.string().min(1)).default([]),
    official_docs: z.array(z.string().url()).default([]),
    data_details: DataDetailsSchema.optional(),
    cancellation_details: CancellationDetailsSchema.optional(),
    verification: VerificationSchema,
    safety: SafetySchema,
  })
  .superRefine((data, ctx) => {
    if (data.scope.task === "cancel" && !data.cancellation_details) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cancellation_details"],
        message: "Patterns with task 'cancel' must include cancellation_details.",
      });
    }
    if ((data.scope.task === "export" || data.scope.task === "import") && !data.data_details) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["data_details"],
        message: "Patterns with task 'export' or 'import' must include data_details.",
      });
    }
  });

export type PatternFrontmatter = z.infer<typeof PatternFrontmatterSchema>;