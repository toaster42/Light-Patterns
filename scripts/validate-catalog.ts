import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import yaml from "yaml";
import { PatternFrontmatterSchema } from "../schemas/pattern.schema";
import { MigrationSchema } from "../schemas/migration.schema";

const ROOT = process.cwd();
const PATTERNS_DIR = path.join(ROOT, "patterns");
const MIGRATIONS_DIR = path.join(ROOT, "migrations");

let errorCount = 0;

function logError(file: string, message: string) {
  console.error(`❌ ${path.relative(ROOT, file)}: ${message}`);
  errorCount++;
}

function walkFiles(dir: string, ext: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, ext));
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      results.push(fullPath);
    }
  }
  return results;
}

// 1. Validate atomic patterns (patterns/<service>/<task>.md)
const validPatternIds = new Set<string>();
const patternFiles = walkFiles(PATTERNS_DIR, ".md");

for (const file of patternFiles) {
  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  const parsed = PatternFrontmatterSchema.safeParse(data);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    logError(file, issues);
    continue;
  }

  const expectedId = path
    .relative(PATTERNS_DIR, file)
    .replace(/\\/g, "/")
    .replace(/\.md$/, "");

  if (parsed.data.id !== expectedId) {
    logError(file, `Frontmatter id "${parsed.data.id}" must match file path "${expectedId}"`);
  }

  if (content.trim().length < 20) {
    logError(file, "Markdown body is too short; include step-by-step instructions.");
  }

  validPatternIds.add(parsed.data.id);
}

// 2. Validate migrations (migrations/<src>-to-<dst>.yaml)
const migrationFiles = walkFiles(MIGRATIONS_DIR, ".yaml");

for (const file of migrationFiles) {
  const raw = fs.readFileSync(file, "utf8");
  let data: unknown;
  try {
    data = yaml.parse(raw);
  } catch (err) {
    logError(file, `Invalid YAML: ${(err as Error).message}`);
    continue;
  }

  const parsed = MigrationSchema.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    logError(file, issues);
    continue;
  }

  const expectedSlug = path.basename(file, ".yaml");
  if (parsed.data.slug !== expectedSlug) {
    logError(file, `Migration slug "${parsed.data.slug}" must match filename "${expectedSlug}"`);
  }

  // Cross-file reference checks
  for (const step of parsed.data.steps) {
    if (step.kind === "pattern" && !validPatternIds.has(step.pattern_ref)) {
      logError(file, `Step "${step.id}" references missing pattern "${step.pattern_ref}"`);
    }
    if (step.kind === "transform") {
      const scriptPath = path.join(ROOT, step.script_ref);
      if (!fs.existsSync(scriptPath)) {
        logError(file, `Step "${step.id}" references missing transform script "${step.script_ref}"`);
      }
    }
  }
}

if (errorCount > 0) {
  console.error(`\nValidation failed with ${errorCount} error(s).`);
  process.exit(1);
}

console.log(
  `✅ Catalog valid: ${patternFiles.length} pattern(s), ${migrationFiles.length} migration(s).`
);