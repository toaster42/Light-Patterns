import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { getAllMigrations, getAllPatterns } from "../../src/lib/catalog";

function files(root: string, prefix: string, include: RegExp) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && include.test(entry.name))
    .map((entry) => {
      const filename = relative(root, join(entry.parentPath, entry.name));
      return prefix + filename.split(sep).map(encodeURIComponent).join("/");
    });
}

export function catalogRoutes() {
  return [
    ...getAllPatterns().map(({ frontmatter }) => "/patterns/" + frontmatter.id),
    ...getAllMigrations().map(({ slug }) => "/migrations/" + slug),
  ];
}

export function inventory() {
  const urls = [
    "/",
    "/offline",
    "/playground",
    "/manifest.webmanifest",
    ...(existsSync("src/app/favicon.ico") ? ["/favicon.ico"] : []),
    ...catalogRoutes(),
    ...files(".next/static", "/_next/static/", /\.(?:js|css|woff2?|svg|png|ico)$/),
    ...files("public/pagefind", "/pagefind/", /\.(?:js|css|json|pf_\w+|pagefind)$/),
    ...(existsSync("public/icons") ? files("public/icons", "/icons/", /\.(?:png|svg|ico)$/) : []),
  ];
  if (new Set(urls).size !== urls.length || !urls.includes("/pagefind/pagefind-entry.json")) {
    throw new Error("Duplicate inventory URL or missing Pagefind entry");
  }
  return { version: readFileSync(".next/BUILD_ID", "utf8").trim(), urls: urls.sort() };
}
