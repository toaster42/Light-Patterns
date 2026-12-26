import { useEffect, useReducer, useRef } from "react";
import {
  cancellationReducer,
  initialCancellation,
  paths,
  stepLabels,
  terms,
} from "./cancellationFlow";
import styles from "./studio.module.css";

const titles = {
  overview: "Plan overview",
  offer: "Before you go",
  review: "Review cancellation",
  kept: "Subscription kept",
  canceled: "Subscription canceled",
};
const actions = { overview: "cancel", offer: "continue", review: "confirm" } as const;
const { price, date } = terms;
const messages = {
  overview: `Your fictional plan renews on ${date} for ${price} a month. Cancel before then to stop renewal.`,
  offer: `Still enjoying your member benefits? Keep your plan for ${price} a month to stay connected after ${date}.`,
  review: `Confirming stops the ${price} monthly renewal. Paid access ends on ${date}. You keep your account.`,
  kept: `In this simulation, your plan still renews on ${date} for ${price} a month.`,
  canceled: `In this simulation, renewal has stopped. Paid access ends on ${date}. You keep your account.`,
};

export default function Cancellation() {
  const [{ version, screen }, dispatch] = useReducer(cancellationReducer, initialCancellation);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(screen);
  useEffect(() => {
    if (screen !== previous.current) heading.current?.focus();
    previous.current = screen;
  }, [screen]);

  return (
    <section className={styles.layout} aria-label="Cancellation simulation">
      <section className={styles.editor} aria-label="Compare paths">
        <h2>Compare paths</h2>
        <p>Choose a path. Count each forward action through confirmation, excluding Back and Reset.</p>
        <div className={styles.routes}>
          {(["buried", "clear"] as const).map((key) => {
            const name = key === "buried" ? "Buried" : "Clear";
            return (
              <div key={key}>
                <button
                  aria-label={name}
                  aria-describedby={`cancellation-${key}-steps`}
                  aria-pressed={version === key}
                  onClick={() => dispatch({ version: key })}
                >
                  {name}
                  <span id={`cancellation-${key}-steps`}>{paths[key].length} steps</span>
                </button>
                <ol aria-label={`${name} path`}>
                  {paths[key].map((step) => (
                    <li key={step} aria-current={key === version && step === screen ? "step" : undefined}>
                      {stepLabels[step]}
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </section>
      <div className={styles.preview}>
        <div className={styles.line}>
          <strong>Simulation only</strong>
          <button className={styles.reset} onClick={() => dispatch("reset")}>Reset</button>
        </div>
        <article className={styles.plan}>
          <div role="status">
            <h2 ref={heading} tabIndex={-1}>{titles[screen]}</h2>
            <p>{messages[screen]}</p>
          </div>
          {screen !== "kept" && screen !== "canceled" && (
            <div className={version === "buried" && screen === "overview" ? styles.buried : styles.options}>
              <button onClick={() => dispatch("keep")}>Keep subscription</button>
              <button onClick={() => dispatch(actions[screen])}>{stepLabels[screen]}</button>
            </div>
          )}
          {(screen === "offer" || screen === "review") && (
            <button className={styles.reset} onClick={() => dispatch("back")}>Back</button>
          )}
          <small>No real account or payment is affected.</small>
        </article>
        <aside>
          <strong>One extra step</strong>
          <p>The buried path downplays cancellation and asks you to reconsider your benefits.
            The clear path gives both choices equal weight. Both keep the final review
            so you can check when access ends before you decide.</p>
        </aside>
      </div>
    </section>
  );
}
