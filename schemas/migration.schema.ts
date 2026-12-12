import { z } from "zod";
import { VerificationStatusSchema } from "./pattern.schema";

const isoDateString = z.preprocess((val) => {
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString().slice(0, 10);
  }
  return val;
}, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD date"));

export const SafetyGateSchema = z.object({
  required: z.boolean().default(true),
  prompt: z.string().min(1, "Provide a clear confirmation prompt before proceeding"),
  checklist: z.array(z.string().min(1)).min(1, "Include at least one verification check"),
});

export const MigrationStepSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("pattern"),
    id: z.string().min(1),
    pattern_ref: z
      .string()
      .regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, "Reference an atomic pattern: <service>/<task-slug>"),
    optional: z.boolean().default(false),
    destructive: z.boolean().default(false),
    safety_gate: SafetyGateSchema.optional(),
    notes: z.string().optional(),
  }),
  z.object({
    kind: z.literal("transform"),
    id: z.string().min(1),
    title: z.string().min(1),
    script_ref: z
      .string()
      .regex(/^transforms\/[a-z0-9-]+\.js$/, "Reference a script in transforms/<name>.js"),
    input_format: z.string().min(1),
    output_format: z.string().min(1),
    notes: z.string().optional(),
  }),
]);

export const MigrationSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+-to-[a-z0-9-]+$/, "Use format: <source>-to-<destination>"),
    title: z.string().min(5).max(120),
    summary: z.string().min(10).max(300),
    source_service: z.string().min(1),
    destination_service: z.string().min(1),
    last_verified: isoDateString,
    status: VerificationStatusSchema,
    steps: z.array(MigrationStepSchema).min(2, "A migration must chain at least two steps"),
  })
  .superRefine((data, ctx) => {
    data.steps.forEach((step, index) => {
      if (step.kind === "pattern" && step.destructive && !step.safety_gate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["steps", index, "safety_gate"],
          message: "Destructive steps (such as cancellations) must define a safety_gate.",
        });
      }
    });
  });

export type Migration = z.infer<typeof MigrationSchema>;