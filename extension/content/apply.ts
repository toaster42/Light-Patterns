import {
  providers,
  presentation,
  selectRules,
  decide,
  type Rule,
  type Provider,
} from "../../shared/pattern-engine/model";

declare const RULES: Rule[];
type Result = { state: string; provider?: Provider; preset?: string };
type Session = { clear: () => void; result: Result; valid: () => boolean };

function inspect() {
  const found = (Object.keys(providers) as Provider[]).filter((key) =>
    document.querySelector(providers[key].group),
  );
  if (found.length !== 1) return;
  const provider = found[0],
    def = providers[provider];
  const groups = document.querySelectorAll(def.group);
  if (groups.length !== 1) return;
  const pair: HTMLButtonElement[] = [];
  for (const selector of [def.accept, def.reject]) {
    // CookieYes reuses its classes in a separate preferences dialog.
    const matches = groups[0].querySelectorAll(selector);
    const b = matches[0];
    if (
      matches.length !== 1 ||
      !(b instanceof HTMLButtonElement) ||
      b.parentElement !== groups[0] ||
      b.children.length ||
      b.tabIndex < 0 ||
      b.matches(":disabled,[aria-labelledby],[role]") ||
      b.closest(
        '[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"]',
      ) ||
      !b.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
      !b.offsetWidth ||
      !b.offsetHeight ||
      getComputedStyle(b).pointerEvents === "none" ||
      !b.innerText.trim() ||
      (b.hasAttribute("aria-label") &&
        b.getAttribute("aria-label") !== b.innerText.trim())
    )
      return;
    pair.push(b);
  }
  if (pair[0] === pair[1]) return;
  return { provider, pair };
}

export function run(): Result {
  const scope = window as Window & { lightPatterns?: Session };
  if (scope.lightPatterns?.valid()) return scope.lightPatterns.result;
  scope.lightPatterns?.clear();
  const page = inspect();
  const candidates = RULES.filter(
    (r) =>
      location.origin === "https://" + r.host && location.pathname === r.path,
  );
  if (!page) return { state: candidates.length ? "ambiguous" : "unknown" };
  const { provider, pair } = page;
  const lang = document.documentElement.lang;
  const rules = selectRules(
    candidates,
    location.origin,
    location.pathname,
    provider,
    lang,
  );
  const rule = rules[0];
  const names = pair.map((b) => b.innerText.trim());
  const state = decide(
    rule,
    names,
    pair.map((b) => getComputedStyle(b).backgroundColor),
  );
  if (state !== "eligible") return { state, provider };
  const marker = "data-light-patterns";
  if (rules.length !== 1 || document.querySelector("[data-light-patterns]"))
    return { state: "ambiguous" };
  const start = location.href;
  const sheet = new CSSStyleSheet();
  const selector =
    providers[provider].group.repeat(4) + " > button[data-light-patterns]";
  const values = presentation(rule.preset);
  const css = Object.entries(values)
    .map(([property, value]) => property + ":" + value + "!important")
    .join(";");
  const sizing =
    provider === "cookieyes"
      ? "min-width:120px !important;max-width:none !important;overflow-wrap:normal !important"
      : "width:" +
        (provider === "onetrust" ? "130px" : "auto") +
        " !important;flex:1 1 0 !important";
  sheet.replaceSync(`${selector}{${css};${sizing}}
  ${selector}:focus-visible { outline:3px solid #182663 !important;outline-offset:3px !important }`);
  document.adoptedStyleSheets.push(sheet);
  pair.forEach((b) => b.setAttribute(marker, ""));
  function valid() {
    if (
      location.href !== start ||
      document.documentElement.lang !== lang ||
      !document.adoptedStyleSheets.includes(sheet)
    )
      return false;
    const current = inspect();
    if (
      !current ||
      pair.some(
        (b, i) =>
          current.pair[i] !== b ||
          b.innerText.trim() !== names[i] ||
          !b.hasAttribute(marker) ||
          b.scrollWidth > b.clientWidth + 1 ||
          b.scrollHeight > b.clientHeight + 1,
      )
    )
      return false;
    const [a, b] = pair.map((el) => getComputedStyle(el));
    if (
      a.backgroundColor !== b.backgroundColor ||
      a.color !== b.color ||
      a.font !== b.font ||
      a.border !== b.border ||
      a.padding !== b.padding ||
      a.minWidth !== b.minWidth ||
      a.backgroundColor !==
        (rule.preset === "filled" ? "rgb(7, 89, 82)" : "rgb(255, 255, 255)")
    )
      return false;
    return pair.every((button) => {
      const box = button.getBoundingClientRect();
      const parent = button.parentElement!.getBoundingClientRect();
      if (box.left < parent.left - 1 || box.right > parent.right + 1)
        return false;
      return [...button.parentElement!.children].every((other) => {
        if (other === button) return true;
        const r = other.getBoundingClientRect();
        return (
          !r.width ||
          !r.height ||
          r.right <= box.left ||
          box.right <= r.left ||
          r.bottom <= box.top ||
          box.bottom <= r.top
        );
      });
    });
  }
  function clear() {
    observer.disconnect();
    clearInterval(timer);
    window.removeEventListener("pagehide", clear);
    pair.forEach((b) => b.removeAttribute(marker));
    document
      .querySelectorAll("button[data-light-patterns='']")
      .forEach((b) => b.removeAttribute(marker));
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
      (s) => s !== sheet,
    );
    delete scope.lightPatterns;
  }
  function check() {
    if (!valid()) clear();
  }
  const observer = new MutationObserver(check);
  const timer = setInterval(check, 500);
  if (!valid()) {
    clear();
    return { state: "ambiguous", provider };
  }
  const result = { state: "applied", provider, preset: rule.preset };
  scope.lightPatterns = { clear, valid, result };
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    characterData: true,
  });
  window.addEventListener("pagehide", clear);
  return result;
}
