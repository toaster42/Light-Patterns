import { useReducer } from "react";
import { initialUrgency, urgencyReducer, urgencySnapshot } from "./urgencyModel";
import styles from "./studio.module.css";

function remaining(minutes: number) {
  return minutes ? `${minutes} minutes left` : "expired";
}

export default function Urgency() {
  const [state, dispatch] = useReducer(urgencyReducer, initialUrgency);
  const { clock, misleading, fixed } = urgencySnapshot(state);

  return (
    <section aria-label="Urgency simulation" className={styles.urgency}>
      <div className={styles.editor}>
        <h2>Does the offer really expire?</h2>
        <p>
          In this simulation, time moves only when you advance it, five minutes at
          a time. Try advancing once, simulating a refresh, then advancing again.
        </p>
        <div className={styles.clockControls}>
          <strong>Simulated time {clock}</strong>
          <button className={styles.rewrite} onClick={() => dispatch("advance")}>Advance time</button>
          <button className={styles.rewrite} onClick={() => dispatch("refresh")}>Simulate refresh</button>
          <button className={styles.reset} onClick={() => dispatch("reset")}>Reset</button>
        </div>
        <div role="status" aria-atomic="true" className="sr-only">
          {clock}. Misleading offer, {remaining(misleading.minutes)}. Fixed offer, {remaining(fixed.minutes)}.
        </div>
      </div>
      <div className={`${styles.preview} ${styles.comparison}`}>
        {[
          {
            title: "Misleading offer",
            offer: misleading,
            explanation: "Each simulated refresh restarts the ten-minute countdown, even after expiry. This creates a false reason to rush.",
          },
          {
            title: "Fixed offer",
            offer: fixed,
            explanation: "The deadline stays put when you refresh. You can use it to decide how much time you have.",
          },
        ].map(({ title, offer, explanation }) => (
          <section key={title} aria-label={title}>
            <div className={styles.line}>
              <h3>{title}</h3>
              <strong>{offer.available ? "Available" : "Expired"}</strong>
            </div>
            <div className={styles.minutes}>
              <span>{offer.minutes}</span> minutes left
            </div>
            <div className={styles.track} aria-hidden="true">
              <div style={{ width: `${offer.minutes * 10}%` }} />
            </div>
            <strong>10% off</strong> · Ends at {offer.deadline}
            <p>{explanation}</p>
          </section>
        ))}
      </div>
      <div className={styles.editor}>
        <h2>What supports the claim?</h2>
        <p>Both claims below are invented. Compare them with the records in this fictional shop.</p>
        <div className={styles.comparison}>
          <div>
            <h3>“Only 2 left”</h3>
            <p>
              The inventory record shows <strong>4 in stock on May 8 at noon</strong>.
              A dated count helps you judge availability and see how fresh the information is.
            </p>
          </div>
          <div>
            <h3>“17 people are viewing this”</h3>
            <p>
              Even a real viewer count tells you neither how much stock remains nor when an offer ends.
              The dispatch schedule estimates <strong>shipping in 2 business days</strong>,
              which helps you plan.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
