import { useMemo, useState } from "react";
import { HOST_ID } from "../content/index";

interface Swatch {
  color: string;
  count: number;
}

function collectColors(): { text: Swatch[]; background: Swatch[] } {
  const host = document.getElementById(HOST_ID);
  const text = new Map<string, number>();
  const background = new Map<string, number>();
  const els = document.querySelectorAll("body *");
  const limit = Math.min(els.length, 4000);

  for (let i = 0; i < limit; i++) {
    const el = els[i];
    if (host && (el === host || host.contains(el))) continue;
    const cs = getComputedStyle(el);
    const c = cs.color;
    const bg = cs.backgroundColor;
    if (c) text.set(c, (text.get(c) ?? 0) + 1);
    if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent")
      background.set(bg, (background.get(bg) ?? 0) + 1);
  }

  const top = (m: Map<string, number>) =>
    Array.from(m, ([color, count]) => ({ color, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 24);
  return { text: top(text), background: top(background) };
}

function toHex(rgb: string): string {
  const m = rgb.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);
  if (!m) return rgb;
  return (
    "#" +
    [m[1], m[2], m[3]]
      .map((v) => Math.round(parseFloat(v)).toString(16).padStart(2, "0"))
      .join("")
  );
}

export default function ColorPalette() {
  const [scanToken, setScanToken] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);
  const palette = useMemo(collectColors, [scanToken]);

  const copy = (color: string) => {
    const hex = toHex(color);
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopied(color);
    setTimeout(() => setCopied(null), 1200);
  };

  const grid = (title: string, swatches: Swatch[]) => (
    <div>
      <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-500">
        {title}
      </h3>
      <div className="grid grid-cols-4 gap-2">
        {swatches.map((s) => (
          <button
            key={s.color}
            onClick={() => copy(s.color)}
            title={`${s.color} — used ${s.count}× (click to copy hex)`}
            className="group flex flex-col overflow-hidden rounded-tool border border-white/[0.08] text-left"
          >
            <span
              className="h-10 w-full"
              style={{ background: s.color }}
            />
            <span className="bg-white/[0.03] px-1.5 py-1 font-code text-[9px] text-mist-500 group-hover:text-mist-300">
              {copied === s.color ? "copied!" : toHex(s.color)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-5 p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] text-mist-500">
          Colors in use on this page. Click a swatch to copy.
        </p>
        <button
          onClick={() => setScanToken((t) => t + 1)}
          className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-[11px] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300"
        >
          Rescan
        </button>
      </div>
      {grid("Backgrounds", palette.background)}
      {grid("Text", palette.text)}
    </div>
  );
}
