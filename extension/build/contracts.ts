import { z } from "zod";
import { getAllPatterns, getAllMigrations } from "../../src/lib/catalog";
import type { Catalog } from "../shared/types";

const host = z.string().regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/);
const label = z.string().trim().min(1);
export { validateRules } from "../../shared/pattern-engine/schema";
export function catalog(
  input: unknown,
  origin: string,
  release: boolean,
): Catalog {
  const base = new URL(origin);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
  if (
    origin !== base.origin ||
    (base.protocol !== "https:" && !(local && base.protocol === "http:")) ||
    (local && release)
  )
    throw Error("Set PWA_ORIGIN to an HTTPS origin without a trailing slash");
  const services = z.record(host, label).parse(input);
  const patterns = getAllPatterns().map((p) => p.frontmatter);
  const migrations = getAllMigrations();
  const catalog: Catalog = {};
  for (const [domain, service] of Object.entries(services)) {
    const guides = patterns
      .filter((p) => p.scope.service === service)
      .map((p) => ({
        title: p.title,
        status: p.verification.status,
        url: origin + "/patterns/" + p.id,
      }));
    if (!guides.length) throw Error("Unknown service " + service);
    for (const m of migrations) {
      if ([m.source_service, m.destination_service].includes(service)) {
        guides.push({
          title: m.title,
          status: m.status,
          url: origin + "/migrations/" + m.slug,
        });
      }
    }
    catalog[domain] = guides;
  }
  return catalog;
}
