import { z } from "zod";
import { providers } from "./model";

const label = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[^<>\p{Cc}]+$/u);
export const fields = {
  version: z.literal(1),
  provider: z.enum(["onetrust", "cookiebot", "cookieyes"]),
  providerVersion: z.literal(1),
  host: z
    .string()
    .max(253)
    .regex(/^(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/),
  path: z
    .string()
    .max(300)
    .regex(/^\/[\w/-]*$/),
  locale: z.string().regex(/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]+)*$/),
  accept: label,
  reject: label,
  preset: z.enum(["filled", "outlined"]),
};
export const draftSchema = z
  .strictObject(fields)
  .refine((d) => d.accept !== d.reject, "Use distinct button labels");
export function parseDraft(text: string) {
  if (new TextEncoder().encode(text).length > 65536)
    throw Error("Draft exceeds 64 KiB.");
  const parsed = draftSchema.safeParse(JSON.parse(text));
  if (!parsed.success)
    throw Error(
      parsed.error.issues
        .map((i) => i.path.join(".") + " " + i.message)
        .join(", "),
    );
  return parsed.data;
}
export const ruleSchema = z
  .strictObject({
    ...fields,
    id: z.string().regex(/^[a-z0-9-]+$/),
    revision: z.number().int().positive(),
    review: z.strictObject({
      date: z.iso.date(),
      region: label,
      reviewer: label,
      status: z.enum(["approved", "retired"]),
      digest: z.string().regex(/^[a-f0-9]{64}$/),
    }),
  })
  .refine((r) => r.accept !== r.reject);
export function validateRules(input: unknown) {
  const rules = z.array(ruleSchema).parse(input);
  const ids = new Set<string>(),
    scopes = new Set<string>();
  for (const r of rules) {
    const scope = [r.host, r.path, r.locale.toLowerCase()].join(":");
    if (ids.has(r.id) || scopes.has(scope))
      throw Error("Ambiguous rule " + r.id);
    ids.add(r.id);
    scopes.add(scope);
    const { group, accept, reject } = providers[r.provider];
    if (![group, accept, reject].every((s) => /^[.#][A-Za-z][\w-]*$/.test(s)))
      throw Error("Invalid provider locator");
  }
  return rules.filter((r) => r.review.status === "approved");
}
