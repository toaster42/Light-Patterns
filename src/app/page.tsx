import CatalogLink from "@/components/CatalogLink";
import ReportDialog from "@/components/contributions/ReportDialog";
import Install from "@/components/install/Install";
import OfflineStatus from "@/components/offline/OfflineStatus";
import Search from "@/components/search/Search";
import { getAllMigrations, getAllPatterns } from "@/lib/catalog";

function Review({ status, date }: { status: string; date: string }) {
  return (
    <span className="catalog-review">
      <strong>{status}</strong>
      <span>Review date <time dateTime={date}>{date}</time></span>
    </span>
  );
}

export default function HomePage() {
  const migrations = getAllMigrations();
  const patterns = getAllPatterns();

  return (
    <main className="catalog">
      <div className="catalog-wrap">
        <header className="catalog-nav">
          <span className="catalog-brand">Light Patterns</span>
          <ReportDialog />
          <CatalogLink href="/playground">Pattern playground <span aria-hidden="true">↗</span></CatalogLink>
          <Install />
        </header>

        <div className="catalog-intro">
          <h1>Take your data with you.</h1>
          <p>Find community guides to export your data, cancel subscriptions and switch services.</p>
          <Search />
        </div>
        <OfflineStatus />

        <section className="catalog-section" aria-labelledby="migration-heading">
          <h2 id="migration-heading">Migrations</h2>
          {migrations.map((m) => (
            <CatalogLink key={m.slug} href={`/migrations/${m.slug}`} className="catalog-card catalog-migration">
              <div>
                <span className="catalog-kicker">{m.steps.length} steps</span>
                <h3>{m.title}</h3>
                <p>{m.summary}</p>
              </div>
              <Review status={m.status} date={m.last_verified} />
            </CatalogLink>
          ))}
        </section>
        <section className="catalog-section" aria-labelledby="guides-heading">
          <h2 id="guides-heading">Individual guides</h2>
          <div className="catalog-grid">
            {patterns.map(({ frontmatter: p }) => (
              <CatalogLink key={p.id} href={`/patterns/${p.id}`} className="catalog-card">
                <span className="catalog-kicker">
                  {p.scope.service.replaceAll("-", " ")} · {p.scope.task}
                </span>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <p className="catalog-method">Method · {p.execution_tier.replaceAll("_", " ")}</p>
                <Review status={p.verification.status} date={p.verification.last_verified} />
              </CatalogLink>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
