// Helpers for reading computed style / accessibility data off a live element.

export const STYLE_GROUPS: Record<string, string[]> = {
  Layout: [
    "display",
    "position",
    "top",
    "right",
    "bottom",
    "left",
    "z-index",
    "overflow",
  ],
  "Box model": [
    "width",
    "height",
    "margin",
    "padding",
    "border",
    "box-sizing",
  ],
  Typography: [
    "font-family",
    "font-size",
    "font-weight",
    "line-height",
    "letter-spacing",
    "text-align",
    "color",
  ],
  Appearance: [
    "background-color",
    "background-image",
    "border-radius",
    "box-shadow",
    "opacity",
  ],
};

export const FLEX_GRID_PROPS = [
  "flex-direction",
  "justify-content",
  "align-items",
  "flex-wrap",
  "gap",
  "grid-template-columns",
  "grid-template-rows",
];

export interface BoxModel {
  margin: [string, string, string, string];
  border: [string, string, string, string];
  padding: [string, string, string, string];
  content: string;
}

export function readBoxModel(el: Element): BoxModel {
  const cs = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  const px = (v: string) => (parseFloat(v) || 0).toString().replace(/\.\d+$/u, (m) => m.slice(0, 3));
  const sides = (prefix: string, suffix = ""): [string, string, string, string] => [
    px(cs.getPropertyValue(`${prefix}-top${suffix}`)),
    px(cs.getPropertyValue(`${prefix}-right${suffix}`)),
    px(cs.getPropertyValue(`${prefix}-bottom${suffix}`)),
    px(cs.getPropertyValue(`${prefix}-left${suffix}`)),
  ];
  return {
    margin: sides("margin"),
    border: sides("border", "-width"),
    padding: sides("padding"),
    content: `${Math.round(rect.width)} × ${Math.round(rect.height)}`,
  };
}

export interface A11yInfo {
  role: string;
  name: string;
  focusable: boolean;
  ariaAttrs: Array<[string, string]>;
}

export function readA11y(el: Element): A11yInfo {
  const anyEl = el as Element & { computedRole?: string };
  const role =
    anyEl.computedRole || el.getAttribute("role") || implicitRole(el) || "generic";

  const name =
    el.getAttribute("aria-label") ||
    el.getAttribute("alt") ||
    el.getAttribute("title") ||
    (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 80) ||
    "—";

  const focusable =
    el instanceof HTMLElement &&
    (el.tabIndex >= 0 ||
      ["a", "button", "input", "select", "textarea"].includes(
        el.tagName.toLowerCase(),
      ));

  const ariaAttrs = Array.from(el.attributes)
    .filter((a) => a.name.startsWith("aria-"))
    .map((a) => [a.name, a.value] as [string, string]);

  return { role, name, focusable, ariaAttrs };
}

function implicitRole(el: Element): string | null {
  const map: Record<string, string> = {
    a: "link",
    button: "button",
    nav: "navigation",
    main: "main",
    header: "banner",
    footer: "contentinfo",
    aside: "complementary",
    img: "img",
    input: "textbox",
    select: "combobox",
    textarea: "textbox",
    h1: "heading",
    h2: "heading",
    h3: "heading",
    h4: "heading",
    h5: "heading",
    h6: "heading",
    ul: "list",
    ol: "list",
    li: "listitem",
    table: "table",
    form: "form",
  };
  return map[el.tagName.toLowerCase()] ?? null;
}

export function describeElement(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : "";
  const cls =
    typeof el.className === "string" && el.className.trim()
      ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".")
      : "";
  return `${tag}${id}${cls}`;
}
