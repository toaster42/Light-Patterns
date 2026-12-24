export const providers = {
  onetrust: {
    name: "OneTrust",
    group: "#onetrust-button-group",
    accept: "#onetrust-accept-btn-handler",
    reject: "#onetrust-reject-all-handler",
  },
  cookiebot: {
    name: "Cookiebot",
    group: "#CybotCookiebotDialogBodyButtonsWrapper",
    accept: "#CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll",
    reject: "#CybotCookiebotDialogBodyButtonDecline",
  },
  cookieyes: {
    name: "CookieYes",
    group: ".cky-notice-btn-wrapper",
    accept: ".cky-btn-accept",
    reject: ".cky-btn-reject",
  },
} as const;

export const taxonomy = {
  issue: "Unequal visual prominence",
  remedy: "Equal-weight choices",
};
export type Provider = keyof typeof providers;
export type Draft = {
  version: 1;
  provider: Provider;
  providerVersion: 1;
  host: string;
  path: string;
  locale: string;
  accept: string;
  reject: string;
  preset: "filled" | "outlined";
};
export type Rule = Draft & {
  id: string;
  revision: number;
  review: {
    status: "approved" | "retired";
    date: string;
    reviewer: string;
    region: string;
    digest: string;
  };
};

export function decide(
  draft: Draft | undefined,
  names: string[],
  colors: string[],
) {
  if (!draft) return "recognized";
  if (names[0] !== draft.accept || names[1] !== draft.reject)
    return "ambiguous";
  return colors[0] === colors[1] ? "balanced" : "eligible";
}

export function presentation(preset: Draft["preset"]) {
  const filled = preset === "filled";
  return {
    font: "600 14px/1.4 system-ui",
    "text-transform": "none",
    "letter-spacing": "normal",
    color: filled ? "#fff" : "#075952",
    background: filled ? "#075952" : "#fff",
    border: "2px solid #075952",
    "border-radius": "6px",
    "box-shadow": "none",
    "text-shadow": "none",
    padding: "8px 6px",
    "min-height": "44px",
    "min-width": "min(120px, 100%)",
    "max-width": "100%",
    "box-sizing": "border-box",
    "white-space": "normal",
    height: "auto",
    transition: "none",
    "overflow-wrap": "anywhere",
  };
}

export function selectRules(
  rules: Rule[],
  origin: string,
  path: string,
  provider: Provider,
  locale: string,
) {
  return rules.filter(
    (r) =>
      r.review.status === "approved" &&
      "https://" + r.host === origin &&
      r.path === path &&
      r.provider === provider &&
      r.locale.toLowerCase() === locale.toLowerCase(),
  );
}
