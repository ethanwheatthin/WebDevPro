import { useEffect, useMemo, useState } from "react";
import { HOST_ID } from "../content/index";
import { Badge, Hint, Section } from "../ui/kit";

interface FontUsage {
  family: string;
  isWebFont: boolean;
  count: number;
  sampleEls: HTMLElement[];
}

function collectFonts(): FontUsage[] {
  const host = document.getElementById(HOST_ID);
  const loaded = new Set<string>();
  try {
    document.fonts.forEach((f) => loaded.add(f.family.replace(/^["']|["']$/g, "").toLowerCase()));
  } catch {
    /* FontFaceSet may be blocked */
  }

  const byFamily = new Map<string, FontUsage>();
  const els = document.querySelectorAll("body *");
  const limit = Math.min(els.length, 5000);
  for (let i = 0; i < limit; i++) {
    const el = els[i];
    if (host && (el === host || host.contains(el))) continue;
    if (!(el instanceof HTMLElement) || !el.innerText?.trim()) continue;
    const first = getComputedStyle(el)
      .fontFamily.split(",")[0]
      .trim()
      .replace(/^["']|["']$/g, "");
    if (!first) continue;
    const entry = byFamily.get(first) ?? {
      family: first,
      isWebFont: loaded.has(first.toLowerCase()),
      count: 0,
      sampleEls: [],
    };
    entry.count++;
    if (entry.sampleEls.length < 30) entry.sampleEls.push(el);
    byFamily.set(first, entry);
  }
  return Array.from(byFamily.values()).sort((a, b) => b.count - a.count);
}

const HIGHLIGHT_ATTR = "data-wdp-font-highlight";

export default function ListAllFonts() {
  const [scanToken, setScanToken] = useState(0);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const fonts = useMemo(collectFonts, [scanToken]);

  const clearHighlights = () => {
    document.querySelectorAll(`[${HIGHLIGHT_ATTR}]`).forEach((el) => {
      (el as HTMLElement).style.outline = "";
      el.removeAttribute(HIGHLIGHT_ATTR);
    });
  };

  const toggleHighlight = (f: FontUsage) => {
    clearHighlights();
    if (highlighted === f.family) {
      setHighlighted(null);
      return;
    }
    f.sampleEls.forEach((el) => {
      if (!el.isConnected) return;
      el.style.outline = "2px solid var(--wdp-accent)";
      el.setAttribute(HIGHLIGHT_ATTR, "1");
    });
    f.sampleEls[0]?.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlighted(f.family);
  };

  useEffect(() => clearHighlights, []);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <Hint>{fonts.length} font families in use on this page.</Hint>
        <button
          onClick={() => {
            clearHighlights();
            setHighlighted(null);
            setScanToken((t) => t + 1);
          }}
          className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-[11px] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300"
        >
          Rescan
        </button>
      </div>

      <Section title="Fonts">
        <div className="flex flex-col gap-1.5">
          {fonts.map((f) => (
            <button
              key={f.family}
              onClick={() => toggleHighlight(f)}
              className={`flex flex-col gap-1 rounded-tool border px-3 py-2 text-left transition-colors ${
                highlighted === f.family
                  ? "border-[var(--wdp-accent)] bg-white/[0.05]"
                  : "border-white/[0.06] hover:bg-white/[0.04]"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="flex-1 text-[12px] font-medium text-mist-300">
                  {f.family}
                </span>
                <Badge tone={f.isWebFont ? "accent" : "default"}>
                  {f.isWebFont ? "web font" : "system"}
                </Badge>
                <span className="font-code text-[10px] text-mist-500">
                  {f.count} els
                </span>
              </div>
              <span
                className="truncate text-[14px] text-mist-400"
                style={{ fontFamily: `"${f.family}"` }}
              >
                The quick brown fox jumps over the lazy dog
              </span>
            </button>
          ))}
        </div>
      </Section>
      {highlighted && (
        <Hint>Elements using “{highlighted}” are outlined on the page.</Hint>
      )}
    </div>
  );
}
