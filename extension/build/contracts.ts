import { z } from "zod";
import { getAllPatterns, getAllMigrations } from "../../src/lib/catalog";
import type { Catalog } from "../shared/types";

const host = z.string().regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/);
const selector = z.string().regex(/^#[a-zA-Z][\w-]*$/);
const label = z.string().trim().min(1);
const control = z.strictObject({ selector, name: label });
export const ruleSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/), host,
  path: z.string().regex(/^\/[\w/-]*$/), locale: label, banner: selector,
  accept: control, reject: control, preset: z.literal("equal-choice"),
  explanation: label,
  review: z.strictObject({
    date: z.iso.date(), reviewer: label, evidence: z.string().regex(/^[a-z0-9-]+\.md$/)
  })
});

export function validateRules(input: unknown) {
  const rules = z.array(ruleSchema).parse(input);
  const ids = new Set<string>(), scopes = new Set<string>();
  for (const r of rules) {
    const scope = [r.host, r.path, r.locale].join(":");
    if (ids.has(r.id) || scopes.has(scope) || r.accept.selector === r.reject.selector ||
        r.accept.name === r.reject.name) throw Error("Ambiguous rule " + r.id);
    ids.add(r.id);
    scopes.add(scope);
  }
  return rules;
}

export function catalog(input: unknown, origin: string, release: boolean): Catalog {
  const base = new URL(origin);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
  if (origin !== base.origin || (base.protocol !== "https:" && !(local && base.protocol === "http:")) ||
      (local && release)) throw Error("Set PWA_ORIGIN to an HTTPS origin without a trailing slash");
  const services = z.record(host, label).parse(input);
  const patterns = getAllPatterns().map(p => p.frontmatter);
  const migrations = getAllMigrations();
  const catalog: Catalog = {};
  for (const [domain, service] of Object.entries(services)) {
    const guides = patterns.filter(p => p.scope.service === service).map(p => ({
      title: p.title, status: p.verification.status, url: origin + "/patterns/" + p.id
    }));
    if (!guides.length) throw Error("Unknown service " + service);
    for (const m of migrations) {
      if ([m.source_service, m.destination_service].includes(service)) {
        guides.push({ title: m.title, status: m.status, url: origin + "/migrations/" + m.slug });
      }
    }
    catalog[domain] = guides;
  }
  return catalog;
}
