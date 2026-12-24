import Link from "next/link";
import { getAllMigrations, getAllPatterns } from "@/lib/catalog";

export default function HomePage() {
  const migrations = getAllMigrations();
  const patterns = getAllPatterns();

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <header className="mb-12">
        <h1 className="text-3xl font-bold tracking-tight">Light Patterns</h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400">
          Crowdsourced methods to export your data, cancel subscriptions, and
          move to a different service.
        </p>
        <Link className="mt-4 inline-block font-semibold underline underline-offset-4" href="/playground">Explore the pattern playground →</Link>
      </header>

      <section className="mb-12">
        <h2 className="mb-4 text-xl font-semibold">Migrations</h2>
        <div className="grid gap-4">
          {migrations.map((m) => (
            <Link
              key={m.slug}
              href={`/migrations/${m.slug}`}
              className="block rounded-lg border border-neutral-200 p-5 transition hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-medium">{m.title}</h3>
                <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs uppercase dark:bg-neutral-800">
                  {m.status}
                </span>
              </div>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                {m.summary}
              </p>
              <p className="mt-3 text-xs text-neutral-500">
                {m.steps.length} steps · Verified {m.last_verified}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Atomic Patterns</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {patterns.map(({ frontmatter: p }) => (
            <Link
              key={p.id}
              href={`/patterns/${p.id}`}
              className="block rounded-lg border border-neutral-200 p-5 transition hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                  {p.scope.service} · {p.scope.task}
                </span>
                <span className="rounded bg-neutral-100 px-2 py-0.5 text-xs dark:bg-neutral-800">
                  {p.execution_tier}
                </span>
              </div>
              <h3 className="mt-2 font-medium">{p.title}</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                {p.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
