import Link from "@/components/CatalogLink";
import { notFound } from "next/navigation";
import {
  getAllMigrations,
  getMigrationBySlug,
  getPatternById,
} from "@/lib/catalog";
import {
  MigrationRunner,
  type ResolvedStep,
} from "@/components/runner/MigrationRunner";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllMigrations().map((m) => ({ slug: m.slug }));
}

export default async function MigrationDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const migration = getMigrationBySlug(slug);

  if (!migration) notFound();

  const resolvedSteps: ResolvedStep[] = migration.steps.map((step) => {
    if (step.kind !== "pattern") return { step };
    const [service, task] = step.pattern_ref.split("/");
    const pattern = getPatternById(service, task);
    return {
      step,
      patternTitle: pattern?.frontmatter.title,
      patternSummary: pattern?.frontmatter.summary,
      executionTier: pattern?.frontmatter.execution_tier,
    };
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-12" data-pagefind-body>
      <Link
        href="/"
        className="text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
      >
        ← Back to catalog
      </Link>

      <header className="mt-6 mb-10 border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-neutral-500">
          <span>{migration.source_service}</span>
          <span>→</span>
          <span>{migration.destination_service}</span>
          <span className="rounded bg-neutral-100 px-2 py-0.5 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
            {migration.status}
          </span>
        </div>

        <h1 className="mt-3 text-3xl font-bold tracking-tight">
          {migration.title}
        </h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400">
          {migration.summary}
        </p>
        <p className="mt-3 text-xs text-neutral-500">
          Last verified: {migration.last_verified}
        </p>
      </header>

      <p data-pagefind-ignore className="mb-4 text-sm">
        Account actions require internet. Checklist progress lasts only until you leave or reload this page.
      </p>
      <MigrationRunner steps={resolvedSteps} />
    </main>
  );
}
