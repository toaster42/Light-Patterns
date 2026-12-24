import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { providers, type Rule } from "../../shared/pattern-engine/model";

export function digest(rule: Rule) {
  const { review, ...fields } = rule;
  return createHash("sha256")
    .update(
      JSON.stringify([
        fields,
        providers[rule.provider],
        review.date,
        review.region,
        review.reviewer,
      ]),
    )
    .digest("hex");
}

export function checkEvidence(rule: Rule, root = "extension") {
  if (digest(rule) !== rule.review.digest)
    throw Error("Stale review " + rule.id);
  const base = root + "/evidence/" + rule.id;
  const record = JSON.parse(readFileSync(base + "/review.json", "utf8"));
  if (
    record.digest !== rule.review.digest ||
    record.host !== rule.host ||
    !record.restored
  )
    throw Error("Missing review " + rule.id);
  for (const name of ["before", "after"]) {
    if (!readFileSync(base + "/" + name + ".png").length)
      throw Error("Missing evidence " + rule.id);
  }
  const fixture = JSON.parse(
    readFileSync(root + "/tests/fixtures/" + rule.id + ".json", "utf8"),
  );
  if (
    fixture.accept !== rule.accept ||
    fixture.reject !== rule.reject ||
    fixture.provider !== rule.provider
  )
    throw Error("Stale fixture " + rule.id);
}
