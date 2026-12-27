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
          <span>Local simulations</span>
        </nav>
        <h1>Pattern playground</h1>
        <p>
          Balance cookie buttons, compare wording, cancel a fictional subscription,
          explore checkout extras or test whether an offer really expires.
          These examples stay on your device and never act on a live site.
        </p>
        <Playground rules={validateRules(live)} />
      </div>
    </main>
  );
}
