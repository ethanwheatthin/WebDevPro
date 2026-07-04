import { useMemo, useState } from "react";
import { HOST_ID } from "../content/index";

interface FontUsage {
  family: string;
  sizes: string[];
  weights: string[];
  count: number;
}

function collectFonts(): FontUsage[] {
  const host = document.getElementById(HOST_ID);
  const map = new Map<string, { sizes: Set<string>; weights: Set<string>; count: number }>();
  const els = document.querySelectorAll("body *");
  const limit = Math.min(els.length, 4000);

  for (let i = 0; i < limit; i++) {
    const el = els[i];
    if (host && (el === host || host.contains(el))) continue;
    if (!(el as HTMLElement).innerText?.trim()) continue;
    const cs = getComputedStyle(el);
    const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    if (!family) continue;
    const entry =
      map.get(family) ?? { sizes: new Set(), weights: new Set(), count: 0 };
    entry.sizes.add(cs.fontSize);
    entry.weights.add(cs.fontWeight);
    entry.count++;
    map.set(family, entry);
  }

  return Array.from(map, ([family, e]) => ({
    family,
    sizes: Array.from(e.sizes).sort(
      (a, b) => parseFloat(a) - parseFloat(b),
    ),
    weights: Array.from(e.weights).sort((a, b) => Number(a) - Number(b)),
    count: e.count,
  })).sort((a, b) => b.count - a.count);
}

export default function TypographyAudit() {
  const [scanToken, setScanToken] = useState(0);
  const fonts = useMemo(collectFonts, [scanToken]);

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] text-mist-500">
          {fonts.length} font famil{fonts.length === 1 ? "y" : "ies"} in use.
        </p>
        <button
          onClick={() => setScanToken((t) => t + 1)}
          className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-[11px] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300"
        >
          Rescan
        </button>
      </div>
      {fonts.map((f) => (
        <div
          key={f.family}
          className="rounded-tool border border-white/[0.08] bg-white/[0.03] p-3"
        >
          <div
            className="text-[17px] text-mist-300"
            style={{ fontFamily: `"${f.family}", sans-serif` }}
          >
            {f.family}
          </div>
          <div className="mt-1 text-[10.5px] text-mist-500">
            The quick brown fox jumps over the lazy dog
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10.5px]">
            <span className="text-mist-500">
              sizes:{" "}
              <span className="font-code text-mist-400">
                {f.sizes.join(", ")}
              </span>
            </span>
            <span className="text-mist-500">
              weights:{" "}
              <span className="font-code text-mist-400">
                {f.weights.join(", ")}
              </span>
            </span>
            <span className="text-mist-500">
              elements:{" "}
              <span className="font-code text-mist-400">{f.count}</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
