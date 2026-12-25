import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname } from "node:path";
import { catalogRoutes } from "./inventory";

// The Vercel adapter moves prerenders before npm's postbuild hook. Give
// Pagefind the canonical route names in both layouts and omit shell pages.
const target = ".next/catalog-pages";
rmSync(target, { recursive: true, force: true });
for (const route of catalogRoutes()) {
  const source = [
    `.next/output/functions${route}.prerender-fallback.html`,
    `.next/server/app${route}.html`,
  ].find((file) => existsSync(file));
  if (!source) throw new Error(`Missing prerender for ${route}`);
  const page = target + route + ".html";
  mkdirSync(dirname(page), { recursive: true });
  copyFileSync(source, page);
}
