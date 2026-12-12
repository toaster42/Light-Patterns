import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import yaml from "yaml";
import {
  PatternFrontmatterSchema,
  type PatternFrontmatter,
} from "../../schemas/pattern.schema";
import {
  MigrationSchema,
  type Migration,
} from "../../schemas/migration.schema";

const ROOT = process.cwd();
const PATTERNS_DIR = path.join(ROOT, "patterns");
const MIGRATIONS_DIR = path.join(ROOT, "migrations");

export interface PatternRecord {
  frontmatter: PatternFrontmatter;
  content: string; // Raw Markdown body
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

export function getAllPatterns(): PatternRecord[] {
  const files = walkFiles(PATTERNS_DIR, ".md");
  return files
    .map((file) => {
      const raw = fs.readFileSync(file, "utf8");
      const { data, content } = matter(raw);
      const frontmatter = PatternFrontmatterSchema.parse(data);
      return { frontmatter, content: content.trim() };
    })
    .sort((a, b) => a.frontmatter.title.localeCompare(b.frontmatter.title));
}

export function getPatternById(
  service: string,
  task: string
): PatternRecord | null {
  const filePath = path.join(PATTERNS_DIR, service, `${task}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const frontmatter = PatternFrontmatterSchema.parse(data);
  return { frontmatter, content: content.trim() };
}

export function getAllMigrations(): Migration[] {
  const files = walkFiles(MIGRATIONS_DIR, ".yaml");
  return files
    .map((file) => {
      const raw = fs.readFileSync(file, "utf8");
      const data = yaml.parse(raw);
      return MigrationSchema.parse(data);
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

export function getMigrationBySlug(slug: string): Migration | null {
  const filePath = path.join(MIGRATIONS_DIR, `${slug}.yaml`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const data = yaml.parse(raw);
  return MigrationSchema.parse(data);
}