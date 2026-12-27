import { useReducer } from "react";
import {
  baseCents,
  checkoutReducer,
  extras,
  formatUsd,
  initialCheckout,
  totals,
} from "./checkoutModel";
import styles from "./studio.module.css";

export default function Checkout() {
  const [cart, dispatch] = useReducer(checkoutReducer, initialCheckout);
  const { dueCents, extraCents, monthlyCents } = totals(cart);
  const preselected = cart.version === "preselected";

  return (
    <section className={styles.layout} aria-label="Checkout simulation">
      <div className={styles.editor}>
        <h2>Who chose the extras?</h2>
        <p>Try the same cart with two starting points. Switching versions restores that version’s defaults.</p>
        <div className={styles.samples} role="group" aria-label="Checkout version">
          {(["preselected", "opt-in"] as const).map((version, index) => (
            <button
              key={version}
              aria-pressed={cart.version === version}
              onClick={() => dispatch({ version })}
            >
              <span aria-hidden="true">0{index + 1}</span>
              {version === "preselected" ? "Preselected extras" : "Explicit opt-in"}
            </button>
          ))}
        </div>
        <h3>Starting selections</h3>
        <p>{preselected ? "All four extras start checked." : "All four extras start unchecked."}</p>
        <p>Try selecting just the membership in each version. What changes about the price? What changes about consent?</p>
      </div>
      <div className={styles.preview}>
        <div className={styles.line}>
          <strong>Simulation only. No order or payment will be made.</strong>
          <button className={styles.reset} onClick={() => dispatch("reset")}>Reset</button>
        </div>
        <article className={styles.receipt}>
          <div className={styles.line}>
            <h2>
              <svg aria-hidden="true" width="42" height="42" viewBox="0 0 42 42" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 28v-7a16 16 0 0 1 32 0v7M9 23v-2a12 12 0 0 1 24 0v2"/>
                <rect x="4" y="21" width="10" height="16" rx="4" fill="#f9e6a2"/>
                <rect x="28" y="21" width="10" height="16" rx="4" fill="#f9e6a2"/>
              </svg>
              Headphones
            </h2>
            <span>Advertised price <strong>{formatUsd(baseCents)}</strong></span>
          </div>
          <fieldset>
            <legend>Optional extras</legend>
            {extras.map(({ id, label, cents, billing }) => (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={cart.selected.has(id)}
                  onChange={() => dispatch({ toggle: id })}
                />
                <span>{label}</span>
                <span>{formatUsd(cents)} {billing === "once" ? "one-time" : "today,"}</span>
                {billing === "monthly" && (
                  <small>then {formatUsd(cents)} per month starting next month</small>
                )}
              </label>
            ))}
          </fieldset>
          <div role="status" aria-atomic="true">
            <dl>
              <div><dt>Due today</dt> <dd>{formatUsd(dueCents)}</dd></div>
              <div><dt>Above advertised price</dt> <dd>{formatUsd(extraCents)}</dd></div>
              <div><dt>Monthly starting next month</dt> <dd>{formatUsd(monthlyCents)}</dd></div>
            </dl>
          </div>
        </article>
      </div>
    </section>
  );
}
