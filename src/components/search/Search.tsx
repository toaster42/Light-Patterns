import { getAllMigrations, getAllPatterns } from "@/lib/catalog";
import SearchField from "./SearchField";

export default function Search() {
  const patterns = getAllPatterns().map(({ frontmatter: guide }) => ({
    path: "/patterns/" + guide.id,
    title: guide.title,
    status: guide.verification.status,
    date: guide.verification.last_verified,
  }));
  const migrations = getAllMigrations().map((guide) => ({
    path: "/migrations/" + guide.slug,
    title: guide.title,
    status: guide.status,
    date: guide.last_verified,
  }));
  return <SearchField catalog={[...patterns, ...migrations]} />;
}
