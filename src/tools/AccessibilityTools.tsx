import { useEffect, useMemo, useState } from "react";
import { HOST_ID } from "../content/index";
import { Badge, Empty, Hint, Section } from "../ui/kit";

type Severity = "error" | "warning" | "info";

interface Issue {
  severity: Severity;
  message: string;
  wcag: string;
  el: Element;
  label: string;
}

function describe(el: Element): string {
  const id = el.id ? `#${el.id}` : "";
  const cls =
    el.classList.length > 0 ? `.${Array.from(el.classList).slice(0, 2).join(".")}` : "";
  return `${el.tagName.toLowerCase()}${id}${cls}`;
}

/* --- contrast helpers ------------------------------------------------ */

function parseRgb(c: string): [number, number, number, number] | null {
  const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
  return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null;
}

function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrastRatio(fg: string, bg: string): number | null {
  const a = parseRgb(fg);
  const b = parseRgb(bg);
  if (!a || !b || a[3] < 1) return null; // skip translucent text — unreliable
  const l1 = luminance([a[0], a[1], a[2]]);
  const l2 = luminance([b[0], b[1], b[2]]);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function effectiveBackground(el: Element): string | null {
  let node: Element | null = el;
  while (node) {
    const bg = getComputedStyle(node).backgroundColor;
    const p = parseRgb(bg);
    if (p && p[3] > 0.9) return bg;
    node = node.parentElement;
  }
  return null;
}

/* --- audit ----------------------------------------------------------- */

function runAudit(): Issue[] {
  const host = document.getElementById(HOST_ID);
  const issues: Issue[] = [];
  const push = (severity: Severity, message: string, wcag: string, el: Element) =>
    issues.push({ severity, message, wcag, el, label: describe(el) });

  const skip = (el: Element) => host && (el === host || host.contains(el));

  document.querySelectorAll("img").forEach((img) => {
    if (skip(img)) return;
    if (!img.hasAttribute("alt"))
      push("error", "Image missing alt attribute", "WCAG 1.1.1", img);
  });

  document.querySelectorAll("a").forEach((a) => {
    if (skip(a)) return;
    const text = a.innerText?.trim() || a.getAttribute("aria-label") || a.title;
    if (!text && !a.querySelector("img[alt]"))
      push("error", "Link has no accessible text", "WCAG 2.4.4", a);
  });

  document.querySelectorAll("button").forEach((b) => {
    if (skip(b)) return;
    const text = b.innerText?.trim() || b.getAttribute("aria-label") || b.title;
    if (!text) push("error", "Button has no accessible name", "WCAG 4.1.2", b);
  });

  document.querySelectorAll("input, select, textarea").forEach((input) => {
    if (skip(input)) return;
    const i = input as HTMLInputElement;
    if (i.type === "hidden" || i.type === "submit" || i.type === "button") return;
    const hasLabel =
      (i.id && document.querySelector(`label[for="${CSS.escape(i.id)}"]`)) ||
      i.closest("label") ||
      i.getAttribute("aria-label") ||
      i.getAttribute("aria-labelledby") ||
      i.getAttribute("placeholder");
    if (!hasLabel) push("error", "Form control has no label", "WCAG 3.3.2", input);
  });

  // Heading order
  const headings = Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).filter(
    (h) => !skip(h),
  );
  if (!headings.some((h) => h.tagName === "H1"))
    push("warning", "Page has no <h1>", "WCAG 1.3.1", document.body);
  let prev = 0;
  for (const h of headings) {
    const level = +h.tagName[1];
    if (prev > 0 && level - prev > 1)
      push("warning", `Heading level jumps from h${prev} to h${level}`, "WCAG 1.3.1", h);
    prev = level;
  }

  // Contrast (sampled)
  const textEls = document.querySelectorAll("p, span, a, li, h1, h2, h3, h4, h5, h6, td, label, button");
  const limit = Math.min(textEls.length, 1500);
  const flagged = new Set<string>();
  for (let i = 0; i < limit; i++) {
    const el = textEls[i] as HTMLElement;
    if (skip(el) || !el.innerText?.trim()) continue;
    const cs = getComputedStyle(el);
    const bg = effectiveBackground(el);
    if (!bg) continue;
    const ratio = contrastRatio(cs.color, bg);
    if (ratio === null) continue;
    const size = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight) >= 700;
    const isLarge = size >= 24 || (size >= 18.66 && bold);
    const min = isLarge ? 3 : 4.5;
    if (ratio < min) {
      const key = `${cs.color}|${bg}`;
      if (flagged.has(key)) continue; // one report per color pair
      flagged.add(key);
      push(
        "warning",
        `Low contrast ${ratio.toFixed(2)}:1 (needs ${min}:1)`,
        "WCAG 1.4.3",
        el,
      );
    }
  }

  // Document-level info
  if (!document.documentElement.lang)
    push("warning", "<html> is missing a lang attribute", "WCAG 3.1.1", document.documentElement);
  if (!document.querySelector('a[href^="#"], [role="main"], main'))
    push("info", "No skip link or <main> landmark found", "WCAG 2.4.1", document.body);

  return issues;
}

const ORDER: Severity[] = ["error", "warning", "info"];

export default function AccessibilityTools() {
  const [scanToken, setScanToken] = useState(0);
  const [highlighted, setHighlighted] = useState<Element | null>(null);
  const issues = useMemo(runAudit, [scanToken]);

  const score = Math.max(
    0,
    100 -
      issues.filter((i) => i.severity === "error").length * 8 -
      issues.filter((i) => i.severity === "warning").length * 3 -
      issues.filter((i) => i.severity === "info").length,
  );

  const highlight = (issue: Issue) => {
    if (highlighted instanceof HTMLElement) highlighted.style.outline = "";
    const el = issue.el;
    if (el instanceof HTMLElement && el.isConnected) {
      el.style.outline = "3px solid #f43f5e";
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlighted(el);
    }
  };

  useEffect(
    () => () => {
      if (highlighted instanceof HTMLElement) highlighted.style.outline = "";
    },
    [highlighted],
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-4">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 text-lg font-bold"
          style={{
            borderColor:
              score >= 90 ? "var(--wdp-ok)" : score >= 60 ? "#fbbf24" : "#f43f5e",
            color:
              score >= 90 ? "var(--wdp-ok)" : score >= 60 ? "#fbbf24" : "#f43f5e",
          }}
        >
          {score}
        </div>
        <div className="flex-1">
          <p className="text-[12px] text-mist-300">Accessibility score</p>
          <Hint>
            {issues.length === 0
              ? "No issues found in the automated checks."
              : `${issues.length} findings — automated checks catch only a subset of WCAG.`}
          </Hint>
        </div>
        <button
          onClick={() => setScanToken((t) => t + 1)}
          className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-[11px] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300"
        >
          Rescan
        </button>
      </div>

      {ORDER.map((sev) => {
        const list = issues.filter((i) => i.severity === sev);
        if (list.length === 0) return null;
        return (
          <Section key={sev} title={`${sev}s (${list.length})`}>
            <div className="flex flex-col gap-1.5">
              {list.map((issue, i) => (
                <button
                  key={i}
                  onClick={() => highlight(issue)}
                  className="flex flex-col gap-0.5 rounded-tool border border-white/[0.06] px-3 py-2 text-left transition-colors hover:bg-white/[0.05]"
                >
                  <div className="flex items-center gap-2">
                    <Badge tone={sev === "error" ? "error" : sev === "warning" ? "warn" : "default"}>
                      {issue.wcag}
                    </Badge>
                    <span className="min-w-0 flex-1 truncate font-code text-[10px] text-mist-500">
                      {issue.label}
                    </span>
                  </div>
                  <span className="text-[11.5px] text-mist-300">{issue.message}</span>
                </button>
              ))}
            </div>
          </Section>
        );
      })}

      {issues.length === 0 && <Empty>✓ All automated checks passed.</Empty>}
    </div>
  );
}
