import type { Rule } from "../shared/types";

// Chrome serializes this function into the top frame's isolated world.
export function apply(rule: Rule, undo: boolean) {
  const scope = window as Window & { lightPatternsUndo?: () => void };
  if (undo) {
    scope.lightPatternsUndo?.();
    return "idle";
  }
  if (scope.lightPatternsUndo) return "applied";
  const start = location.href;
  const marker = "data-light-patterns";
  function unique(selector: string) {
    const nodes = document.querySelectorAll(selector);
    return nodes.length === 1 ? nodes[0] : null;
  }
  function match() {
    if (location.origin !== "https://" + rule.host || location.pathname !== rule.path ||
        location.href !== start || document.documentElement.lang !== rule.locale) return;
    const group = unique(rule.banner);
    if (!group) return;
    const buttons: HTMLButtonElement[] = [];
    for (const role of [rule.accept, rule.reject]) {
      const button = unique(role.selector);
      if (!(button instanceof HTMLButtonElement) || button.parentElement !== group ||
          button.children.length || button.textContent.trim() !== role.name ||
          button.innerText.trim() !== role.name || button.tabIndex < 0 ||
          button.matches(":disabled,[aria-labelledby],[aria-label],[role]") ||
          button.closest('[hidden],[inert],[aria-hidden="true"],[aria-disabled="true"]') ||
          !button.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
          !button.offsetWidth || !button.offsetHeight || getComputedStyle(button).pointerEvents === "none") return;
      buttons.push(button);
    }
    return buttons;
  }
  const buttons = match();
  if (!buttons || document.querySelector("[data-light-patterns]")) return "unmatched";

  const sheet = new CSSStyleSheet();
  // Outrank the banner provider's ID-heavy theme without modifying inline styles.
  const selector = rule.banner.repeat(4) + " > button[data-light-patterns]";
  sheet.replaceSync(`
    ${selector} {
      font: 600 14px/1.4 system-ui !important;
      text-transform: none !important; letter-spacing: normal !important;
      color: white !important; background: #075952 !important;
      border: 2px solid #075952 !important; border-radius: 6px !important;
      box-shadow: none !important; text-shadow: none !important;
      padding: 8px 6px !important; min-height: 44px !important;
      width: 130px !important; min-width: min(120px, 100%) !important; max-width: 100% !important;
      box-sizing: border-box !important; white-space: normal !important;
      height: auto !important; transition: none !important;
    }
    ${selector}:hover { background: #043e39 !important }
    ${selector}:focus-visible { outline: 3px solid #182663 !important; outline-offset: 3px !important }
  `);
  document.adoptedStyleSheets.push(sheet);
  buttons.forEach(b => b.setAttribute(marker, ""));
  const observer = new MutationObserver(check);
  function check() {
    const current = match();
    if (!current || buttons?.some((b, i) => b !== current[i] || !b.hasAttribute(marker))) clear();
  }
  function clear() {
    observer.disconnect();
    clearInterval(timer);
    window.removeEventListener("pagehide", clear);
    // The site may have cloned a marked button during a re-render.
    buttons?.forEach(b => b.removeAttribute(marker));
    document.querySelectorAll("button[data-light-patterns='']").forEach(b => b.removeAttribute(marker));
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(s => s !== sheet);
    delete scope.lightPatternsUndo;
  }
  scope.lightPatternsUndo = clear;
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  // History API changes and stylesheet-only visibility changes need no DOM mutation.
  const timer = setInterval(check, 500);
  window.addEventListener("pagehide", clear);
  return "applied";
}
