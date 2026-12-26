import Link from "@/components/CatalogLink";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { getAllPatterns, getPatternById } from "@/lib/catalog";

interface PageProps {
  params: Promise<{ service: string; task: string }>;
}

export function generateStaticParams() {
  return getAllPatterns().map(({ frontmatter }) => {
    const [service, task] = frontmatter.id.split("/");
    return { service, task };
  });
}

export default async function PatternDetailPage({ params }: PageProps) {
  const { service, task } = await params;
  const pattern = getPatternById(service, task);

  if (!pattern) notFound();

  const { frontmatter: p, content } = pattern;

  return (
    <main className="mx-auto max-w-3xl px-6 py-12" data-pagefind-body>
      <Link
        href="/"
        className="text-sm text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200"
      >
        ← Back to catalog
      </Link>

      <p data-pagefind-ignore className="mt-4 text-sm">
        You can read saved instructions offline. Accessing your account or following external links requires internet.
      </p>
      <header className="mt-6 border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-neutral-500">
          <span>{p.scope.service}</span>
          <span>·</span>
          <span>{p.scope.task}</span>
          <span className="rounded bg-neutral-100 px-2 py-0.5 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
            {p.execution_tier}
          </span>
          <span className="rounded bg-neutral-100 px-2 py-0.5 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
            {p.verification.status}
          </span>
        </div>

        <h1 className="mt-3 text-3xl font-bold tracking-tight">{p.title}</h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400">
          {p.summary}
        </p>
      </header>

      {/* Safety Warnings */}
      {(p.safety.irreversible || p.safety.warnings.length > 0) && (
        <section className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40">
          <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
            {p.safety.irreversible ? "⚠ Irreversible Action" : "Safety Notes"}
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900/90 dark:text-amber-200/90">
            {p.safety.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Markdown Instructions */}
      <article className="prose prose-neutral mt-8 max-w-none dark:prose-invert">
        <Markdown>{content}</Markdown>
      </article>

      {/* Data Details (Export / Import) */}
      {p.data_details && (
        <section className="mt-10 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
          <h2 className="text-lg font-semibold">Data Details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="font-medium text-neutral-500">Formats</dt>
              <dd>{p.data_details.formats.join(", ")}</dd>
            </div>
            {p.data_details.estimated_wait && (
              <div>
                <dt className="font-medium text-neutral-500">Estimated Wait</dt>
                <dd>{p.data_details.estimated_wait}</dd>
              </div>
            )}
            {p.data_details.included.length > 0 && (
              <div>
                <dt className="font-medium text-neutral-500">Included</dt>
                <dd>
                  <ul className="mt-1 list-disc pl-5">
                    {p.data_details.included.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
            {p.data_details.omitted.length > 0 && (
              <div>
                <dt className="font-medium text-neutral-500">Omitted</dt>
                <dd>
                  <ul className="mt-1 list-disc pl-5">
                    {p.data_details.omitted.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {/* Cancellation Details */}
      {p.cancellation_details && (
        <section className="mt-10 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
          <h2 className="text-lg font-semibold">Cancellation Details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="font-medium text-neutral-500">Action Type</dt>
              <dd className="capitalize">
                {p.cancellation_details.action_type.replace("_", " ")}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-neutral-500">Confirmation</dt>
              <dd>{p.cancellation_details.confirmation_method}</dd>
            </div>
            <div>
              <dt className="font-medium text-neutral-500">Billing</dt>
              <dd>{p.cancellation_details.billing_consequences}</dd>
            </div>
            <div>
              <dt className="font-medium text-neutral-500">Access</dt>
              <dd>{p.cancellation_details.access_consequences}</dd>
            </div>
          </dl>
        </section>
      )}

      {/* Verification & Official Docs */}
      <footer className="mt-10 border-t border-neutral-200 pt-6 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        <p>
          <strong>
            {p.verification.status === "untested" ? "Last reviewed:" : "Last verified:"}
          </strong>{" "}
          {p.verification.last_verified} (
          {p.verification.tested_by.replaceAll("_", " ")})
        </p>
        <p className="mt-1">{p.verification.what_was_tested}</p>

        {p.verification.known_limitations.length > 0 && (
          <div className="mt-4">
            <strong className="text-neutral-800 dark:text-neutral-200">
              Known limitations:
            </strong>
            <ul className="mt-1 list-disc pl-5">
              {p.verification.known_limitations.map((lim) => (
                <li key={lim}>{lim}</li>
              ))}
            </ul>
          </div>
        )}

        {p.official_docs.length > 0 && (
          <div className="mt-4">
            <strong className="text-neutral-800 dark:text-neutral-200">
              Official documentation:
            </strong>
            <ul className="mt-1 list-disc pl-5">
              {p.official_docs.map((url) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-neutral-900 dark:hover:text-neutral-100"
                  >
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </footer>
    </main>
  );
}
