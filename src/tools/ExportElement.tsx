import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { getOverlayRoot } from "../content/index";
import { useElementPicker } from "../hooks/useElementPicker";
import { downloadText } from "../lib/download";
import { Btn, Hint, Section, useCopy } from "../ui/kit";

// Computed properties worth exporting — a curated set that reproduces the
// element's look without dumping all 300+ computed values.
const STYLE_PROPS = [
  "display", "position", "width", "height", "margin", "padding",
  "border", "border-radius", "box-sizing", "box-shadow", "outline",
  "background", "color", "opacity", "overflow",
  "font-family", "font-size", "font-weight", "font-style", "line-height",
  "letter-spacing", "text-align", "text-decoration", "text-transform",
  "white-space", "vertical-align",
  "flex", "flex-direction", "flex-wrap", "justify-content", "align-items", "gap",
  "grid-template-columns", "grid-template-rows",
  "transform", "transition", "cursor", "z-index",
];

function cleanCss(el: Element, selector: string): string {
  const cs = getComputedStyle(el);
  const defaults = getComputedStyle(document.body);
  const lines: string[] = [];
  for (const prop of STYLE_PROPS) {
    const v = cs.getPropertyValue(prop);
    if (!v || v === "none" || v === "normal" || v === "auto") continue;
    // Skip values identical to the body default (inherited noise).
    if (["color", "font-family", "font-size", "line-height"].includes(prop) &&
        v === defaults.getPropertyValue(prop) && el.tagName !== "BODY") {
      lines.push(`  ${prop}: ${v};`); // typography is usually wanted anyway
      continue;
    }
    lines.push(`  ${prop}: ${v};`);
  }
  return `${selector} {\n${lines.join("\n")}\n}`;
}

function selectorFor(el: Element): string {
  if (el.id) return `#${el.id}`;
  const cls = Array.from(el.classList).slice(0, 2).join(".");
  return el.tagName.toLowerCase() + (cls ? `.${cls}` : "");
}

export default function ExportElement() {
  const picker = useElementPicker(true);
  const [copied, copy] = useCopy();
  const el = picker.mode === "selected" ? picker.element : null;

  const exported = useMemo(() => {
    if (!el) return null;
    const html = el.outerHTML;
    const css = cleanCss(el, selectorFor(el));
    return { html, css, selector: selectorFor(el) };
  }, [el]);

  const openInCodePen = () => {
    if (!exported) return;
    const payload = JSON.stringify({
      title: `${exported.selector} — exported by WebDev Pro`,
      html: exported.html,
      css: exported.css,
    }).replace(/"/g, "&quot;");
    const form = document.createElement("form");
    form.action = "https://codepen.io/pen/define";
    form.method = "POST";
    form.target = "_blank";
    form.innerHTML = `<input type="hidden" name="data" value="${payload}">`;
    document.body.appendChild(form);
    form.submit();
    form.remove();
  };

  const overlayRoot = getOverlayRoot();
  const rect = picker.rect;
  const overlay = rect && (
    <div
      className="fixed border-2"
      style={{
        zIndex: 2147482000,
        pointerEvents: "none",
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        borderColor: picker.mode === "selected" ? "var(--wdp-select)" : "var(--wdp-accent)",
        background: picker.mode === "selected" ? "var(--wdp-select-soft)" : "var(--wdp-accent-soft)",
      }}
    />
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      {overlayRoot && overlay && createPortal(overlay, overlayRoot)}

      {!el && (
        <Hint>
          Hover the page and click an element to export it. Arrow keys walk the
          DOM after selecting.
        </Hint>
      )}

      {exported && (
        <>
          <div className="flex flex-wrap gap-2">
            <Btn variant="primary" onClick={openInCodePen}>Open in CodePen</Btn>
            <Btn onClick={() => downloadText(
              `<!doctype html>\n<html>\n<head>\n<style>\n${exported.css}\n</style>\n</head>\n<body>\n${exported.html}\n</body>\n</html>`,
              "element.html", "text/html")}>
              Download .html
            </Btn>
            <Btn onClick={() => downloadText(exported.css, "element.css", "text/css")}>
              Download .css
            </Btn>
            <Btn onClick={picker.reset}>Pick another</Btn>
          </div>

          <Section
            title="HTML"
            right={
              <Btn onClick={() => copy("html", exported.html)}>
                {copied === "html" ? "copied!" : "Copy"}
              </Btn>
            }
          >
            <pre className="wdp-scroll max-h-40 overflow-auto rounded-tool border border-white/[0.06] bg-white/[0.02] p-3 font-code text-[10px] leading-relaxed text-mist-400">
              {exported.html.length > 4000
                ? exported.html.slice(0, 4000) + "\n… (truncated preview)"
                : exported.html}
            </pre>
          </Section>

          <Section
            title="Clean CSS (computed)"
            right={
              <Btn onClick={() => copy("css", exported.css)}>
                {copied === "css" ? "copied!" : "Copy"}
              </Btn>
            }
          >
            <pre className="wdp-scroll max-h-48 overflow-auto rounded-tool border border-white/[0.06] bg-white/[0.02] p-3 font-code text-[10px] leading-relaxed text-mist-400">
              {exported.css}
            </pre>
          </Section>
        </>
      )}
    </div>
  );
}
