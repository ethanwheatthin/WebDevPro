import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { getOverlayRoot, HOST_ID } from "../content/index";
import { Btn, Hint } from "../ui/kit";

type Theme = "dark" | "light" | "sepia";

const THEMES: Record<Theme, { bg: string; fg: string; muted: string }> = {
  dark: { bg: "#12151c", fg: "#d7dce6", muted: "#8b94a7" },
  light: { bg: "#fafaf8", fg: "#1f2328", muted: "#57606a" },
  sepia: { bg: "#f4ecd8", fg: "#433422", muted: "#8a7a5c" },
};

/** Score-based main-content extraction (simplified Readability heuristic). */
function extractContent(): { title: string; html: string; words: number } {
  const explicit = document.querySelector("article, [role='main'], main");
  let best: Element | null = explicit;

  if (!best) {
    let bestScore = 0;
    document.querySelectorAll("div, section, td").forEach((el) => {
      if (el.id === HOST_ID) return;
      const paragraphs = el.querySelectorAll(":scope > p");
      let score = 0;
      paragraphs.forEach((p) => {
        const len = (p as HTMLElement).innerText.trim().length;
        if (len > 80) score += Math.min(len / 100, 5);
      });
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    });
  }
  const source = (best ?? document.body) as HTMLElement;

  const clone = source.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll(
      "script, style, nav, footer, aside, iframe, form, button, input, select, " +
        "noscript, svg, [role='navigation'], [role='banner'], [class*='share'], " +
        "[class*='sidebar'], [class*='comment'], [id*='comment'], #" + HOST_ID,
    )
    .forEach((el) => el.remove());
  clone.querySelectorAll("*").forEach((el) => {
    el.removeAttribute("style");
    el.removeAttribute("class");
    if (el.tagName === "A") el.setAttribute("target", "_blank");
  });

  const words = clone.innerText.trim().split(/\s+/).length;
  return { title: document.title, html: clone.innerHTML, words };
}

export default function ReaderMode() {
  const [active, setActive] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [fontSize, setFontSize] = useState(18);
  const content = useMemo(extractContent, []);
  const minutes = Math.max(1, Math.round(content.words / 220));

  const t = THEMES[theme];
  const overlayRoot = getOverlayRoot();
  const reader = active && (
    <div
      className="wdp-scroll fixed inset-0 overflow-y-auto"
      style={{ zIndex: 2147481000, background: t.bg }}
    >
      <div className="mx-auto max-w-2xl px-6 py-14">
        <p style={{ color: t.muted }} className="mb-2 text-[13px]">
          {location.hostname} · {minutes} min read
        </p>
        <h1
          style={{ color: t.fg, fontSize: fontSize * 1.7, lineHeight: 1.25 }}
          className="mb-8 font-bold"
        >
          {content.title}
        </h1>
        <div
          style={{
            color: t.fg,
            fontSize,
            lineHeight: 1.75,
            fontFamily: "Georgia, 'Times New Roman', serif",
          }}
          className="[&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_h2]:mt-8 [&_h2]:text-[1.4em] [&_h2]:font-bold [&_h3]:mt-6 [&_h3]:text-[1.2em] [&_h3]:font-bold [&_img]:my-4 [&_img]:max-w-full [&_img]:rounded [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-black/20 [&_pre]:p-3 [&_pre]:text-[0.85em] [&_ul]:list-disc [&_ul]:pl-6"
          dangerouslySetInnerHTML={{ __html: content.html }}
        />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      {overlayRoot && reader && createPortal(reader, overlayRoot)}

      <Btn variant={active ? "danger" : "primary"} onClick={() => setActive((a) => !a)}>
        {active ? "Exit reader mode" : "Enter reader mode"}
      </Btn>
      <Hint>
        ~{content.words.toLocaleString()} words · {minutes} min read. Extraction
        strips navigation, ads and sidebars.
      </Hint>

      <div className="flex items-center gap-2">
        <span className="text-[11px] text-mist-500">Theme</span>
        {(Object.keys(THEMES) as Theme[]).map((th) => (
          <button
            key={th}
            onClick={() => setTheme(th)}
            className={`h-7 w-7 rounded-full border-2 ${theme === th ? "border-[var(--wdp-accent)]" : "border-white/15"}`}
            style={{ background: THEMES[th].bg }}
            title={th}
          />
        ))}
        <span className="ml-auto text-[11px] text-mist-500">Font</span>
        <Btn onClick={() => setFontSize((s) => Math.max(14, s - 2))}>A−</Btn>
        <Btn onClick={() => setFontSize((s) => Math.min(28, s + 2))}>A+</Btn>
      </div>
    </div>
  );
}
