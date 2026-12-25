import Link from "@/components/CatalogLink";
import live from "../../../extension/rules/live.json";
import { validateRules } from "../../../shared/pattern-engine/schema";
import Playground from "./Playground";
import styles from "./studio.module.css";

export const metadata = { title: "Pattern playground · Light Patterns" };

export default function Page() {
  return (
    <main className={styles.studio}>
      <div className={styles.wrap}>
        <nav>
          <Link href="/">← Light Patterns</Link>
          <span>Consent patterns / 01</span>
        </nav>
        <h1>Pattern playground</h1>
        <p>
          Compare cookie choices and draft a rule locally. This simulation never
          visits the site or submits consent.
        </p>
        <Playground rules={validateRules(live)} />
      </div>
    </main>
  );
}
