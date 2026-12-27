export const baseCents = 4000;
export const extras = [
  { id: "warranty", label: "Warranty", cents: 600, billing: "once" },
  { id: "insurance", label: "Shipping insurance", cents: 250, billing: "once" },
  { id: "donation", label: "Donation", cents: 150, billing: "once" },
  { id: "membership", label: "Support membership", cents: 500, billing: "monthly" },
] as const;

export type ExtraId = (typeof extras)[number]["id"];
type Version = "preselected" | "opt-in";
type State = Readonly<{ version: Version; selected: ReadonlySet<ExtraId> }>;
type Action = { toggle: ExtraId } | { version: Version } | "reset";

function defaults(version: Version): State {
  const selected = new Set(version === "preselected" ? extras.map(({ id }) => id) : []);
  return { version, selected };
}

export const initialCheckout = defaults("preselected");

export function checkoutReducer(state: State, action: Action): State {
  if (action === "reset") return defaults(state.version);
  if ("version" in action)
    return action.version === state.version ? state : defaults(action.version);

  const selected = new Set(state.selected);
  if (!selected.delete(action.toggle)) selected.add(action.toggle);
  return { ...state, selected };
}

export function totals(state: State) {
  let extraCents = 0;
  let monthlyCents = 0;
  for (const extra of extras) {
    if (!state.selected.has(extra.id)) continue;
    extraCents += extra.cents;
    if (extra.billing === "monthly") monthlyCents += extra.cents;
  }
  return { dueCents: baseCents + extraCents, extraCents, monthlyCents };
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function formatUsd(cents: number) {
  return usd.format(cents / 100);
}
