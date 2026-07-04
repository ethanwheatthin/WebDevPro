// Support for the editable CSS Inspector: discovering which properties are
// actually *authored* for an element (by matching it against the page's
// stylesheets), plus control metadata for rendering editors.

const authoredCache = new WeakMap<Element, string[]>();
const RULE_BUDGET = 20000;

const FALLBACK_PROPS = [
  "box-sizing",
  "color",
  "display",
  "font-family",
  "font-size",
  "line-height",
];

/**
 * Scan same-origin stylesheets for rules matching `el` and collect the
 * property names they set (plus inline styles). Cached per element.
 */
export function getAuthoredProps(el: Element): string[] {
  const cached = authoredCache.get(el);
  if (cached) return cached;

  const props = new Set<string>();
  let budget = RULE_BUDGET;

  const visit = (rules: CSSRuleList) => {
    for (let i = 0; i < rules.length && budget > 0; i++) {
      budget--;
      const rule = rules[i];
      if (rule instanceof CSSStyleRule) {
        let matches = false;
        try {
          matches = el.matches(rule.selectorText);
        } catch {
          /* exotic selector — skip */
        }
        if (matches) {
          for (let j = 0; j < rule.style.length; j++) props.add(rule.style[j]);
        }
      } else if (rule instanceof CSSMediaRule) {
        try {
          if (matchMedia(rule.conditionText).matches) visit(rule.cssRules);
        } catch {
          /* ignore */
        }
      } else if ("cssRules" in rule) {
        try {
          visit((rule as CSSGroupingRule).cssRules);
        } catch {
          /* ignore */
        }
      }
    }
  };

  for (const sheet of Array.from(document.styleSheets)) {
    if (budget <= 0) break;
    try {
      visit(sheet.cssRules);
    } catch {
      /* cross-origin stylesheet */
    }
  }

  if (el instanceof HTMLElement) {
    for (let j = 0; j < el.style.length; j++) props.add(el.style[j]);
  }

  let list = collapseLonghands(
    Array.from(props).filter((p) => !p.startsWith("--") && !p.startsWith("-")),
  ).sort();
  if (list.length === 0) list = [...FALLBACK_PROPS];
  if (list.length > 24) list = list.slice(0, 24);

  authoredCache.set(el, list);
  return list;
}

/** Fold four-sided longhands (margin-top…) back into their shorthand. */
function collapseLonghands(props: string[]): string[] {
  const set = new Set(props);
  for (const base of ["margin", "padding"]) {
    const sides = ["top", "right", "bottom", "left"].map((s) => `${base}-${s}`);
    if (sides.some((s) => set.has(s))) {
      sides.forEach((s) => set.delete(s));
      set.add(base);
    }
  }
  const borderish = Array.from(set).filter((p) => /^border-.*(width|style|color)$/.test(p));
  if (borderish.length >= 3) {
    borderish.forEach((p) => set.delete(p));
    set.add("border");
  }
  return Array.from(set);
}

/** Full selector for the selector box: tag + id + every class. */
export function buildFullSelector(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : "";
  const cls =
    typeof el.className === "string" && el.className.trim()
      ? "." + el.className.trim().split(/\s+/).join(".")
      : "";
  return `${tag}${id}${cls}`;
}

export function shortLabel(el: Element, max = 44): string {
  const s = buildFullSelector(el);
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

// ---------------------------------------------------------------- controls

export const ENUM_OPTIONS: Record<string, string[]> = {
  display: ["block", "inline", "inline-block", "flex", "inline-flex", "grid", "inline-grid", "none", "contents"],
  position: ["static", "relative", "absolute", "fixed", "sticky"],
  "box-sizing": ["content-box", "border-box"],
  "justify-content": ["flex-start", "flex-end", "center", "space-between", "space-around", "space-evenly"],
  "align-items": ["stretch", "flex-start", "flex-end", "center", "baseline"],
  "align-content": ["stretch", "flex-start", "flex-end", "center", "space-between", "space-around"],
  "flex-direction": ["row", "row-reverse", "column", "column-reverse"],
  "flex-wrap": ["nowrap", "wrap", "wrap-reverse"],
  "text-align": ["left", "center", "right", "justify"],
  "text-transform": ["none", "uppercase", "lowercase", "capitalize"],
  "font-weight": ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  "font-style": ["normal", "italic", "oblique"],
  overflow: ["visible", "hidden", "scroll", "auto"],
  "overflow-x": ["visible", "hidden", "scroll", "auto"],
  "overflow-y": ["visible", "hidden", "scroll", "auto"],
  "white-space": ["normal", "nowrap", "pre", "pre-wrap", "pre-line"],
  visibility: ["visible", "hidden", "collapse"],
  cursor: ["auto", "default", "pointer", "text", "move", "grab", "not-allowed"],
  float: ["none", "left", "right"],
};

export const SLIDER_PROPS = new Set([
  "font-size",
  "line-height",
  "letter-spacing",
  "word-spacing",
  "text-indent",
  "border-radius",
  "border-width",
  "outline-width",
  "gap",
  "row-gap",
  "column-gap",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
]);

export const COLOR_PROPS = new Set([
  "color",
  "background-color",
  "border-color",
  "border-top-color",
  "border-right-color",
  "border-bottom-color",
  "border-left-color",
  "outline-color",
  "text-decoration-color",
  "caret-color",
  "accent-color",
  "fill",
  "stroke",
]);

export const UNITS = ["px", "%", "em", "rem", "vw", "vh"];

export function parsePx(value: string): { num: number; unit: string } | null {
  const m = value.trim().match(/^(-?[\d.]+)(px|%|em|rem|vw|vh)$/);
  return m ? { num: parseFloat(m[1]), unit: m[2] } : null;
}

export function isColorValue(value: string): boolean {
  return /^(#|rgb|hsl|oklch|lab\()/.test(value.trim());
}

export function toHexColor(value: string): string {
  const m = value.match(/rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (!m) return value.startsWith("#") ? value : "#000000";
  return (
    "#" +
    [m[1], m[2], m[3]]
      .map((v) => Math.round(parseFloat(v)).toString(16).padStart(2, "0"))
      .join("")
  );
}

// Property lists behind the category tabs.
export const TAB_PROPS: Record<string, string[]> = {
  layout: ["display", "position", "top", "right", "bottom", "left", "z-index", "overflow", "box-sizing", "width", "height"],
  typography: ["font-family", "font-size", "font-weight", "font-style", "line-height", "letter-spacing", "text-align", "text-transform", "color"],
  appearance: ["background-color", "background-image", "border", "border-radius", "box-shadow", "opacity", "outline"],
  spacing: ["margin", "padding", "gap", "row-gap", "column-gap"],
  flexgrid: ["display", "flex-direction", "justify-content", "align-items", "align-content", "flex-wrap", "gap", "grid-template-columns", "grid-template-rows"],
};
