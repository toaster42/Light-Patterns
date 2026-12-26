export const terms = { price: "$8", date: "June 30" } as const;

// Each entry is the screen where one forward action is taken.
export const paths = {
  buried: ["overview", "offer", "review"],
  clear: ["overview", "review"],
} as const;

export const stepLabels = {
  overview: "Cancel subscription",
  offer: "Continue cancellation",
  review: "Confirm simulated cancellation",
} as const;

export type Version = keyof typeof paths;
type State = Readonly<{
  version: Version;
  screen: keyof typeof stepLabels | "kept" | "canceled";
}>;
const forward = { overview: "cancel", offer: "continue", review: "confirm" } as const;
type Action =
  | (typeof forward)[keyof typeof forward]
  | "keep"
  | "back"
  | "reset"
  | { version: Version };

export const initialCancellation: State = { version: "buried", screen: "overview" };

export function cancellationReducer(state: State, action: Action): State {
  const { version, screen } = state;
  if (typeof action === "object") return { version: action.version, screen: "overview" };
  if (action === "reset") return { version, screen: "overview" };
  if (screen === "kept" || screen === "canceled") return state;

  const path: readonly (keyof typeof stepLabels)[] = paths[version];
  const index = path.indexOf(screen);
  if (index === -1) return state;
  if (action === "keep") return { version, screen: "kept" };
  if (action === "back" && index > 0) return { version, screen: path[index - 1] };
  if (action !== forward[screen]) return state;
  return { version, screen: path[index + 1] ?? "canceled" };
}
