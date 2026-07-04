import { useCallback, useState } from "react";
import { Btn, Hint, Section, useCopy, Empty } from "../ui/kit";
import { PipetteIcon } from "../ui/Icons";

// The EyeDropper API isn't in TS's DOM lib yet.
declare global {
  interface Window {
    EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> };
  }
}

interface Picked {
  hex: string;
  at: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl(r: number, g: number, b: number): string {
  (r /= 255), (g /= 255), (b /= 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export default function ColorPicker() {
  const [history, setHistory] = useState<Picked[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, copy] = useCopy();

  const supported = typeof window.EyeDropper === "function";
  const current = history[0] ?? null;

  const pick = useCallback(async () => {
    if (!window.EyeDropper) return;
    setError(null);
    try {
      const { sRGBHex } = await new window.EyeDropper().open();
      setHistory((h) => [{ hex: sRGBHex, at: Date.now() }, ...h].slice(0, 24));
    } catch {
      /* user cancelled the eyedropper */
    }
  }, []);

  const formats = (hex: string) => {
    const [r, g, b] = hexToRgb(hex);
    return [
      { label: "HEX", value: hex },
      { label: "RGB", value: `rgb(${r}, ${g}, ${b})` },
      { label: "HSL", value: rgbToHsl(r, g, b) },
      { label: "CSS", value: `--color: ${hex};` },
    ];
  };

  return (
    <div className="flex flex-col gap-5 p-4">
      <div className="flex items-center gap-3">
        <Btn variant="primary" onClick={pick} disabled={!supported}>
          <span className="inline-flex items-center gap-1.5">
            <PipetteIcon size={13} /> Pick a color
          </span>
        </Btn>
        <Hint>Click, then hover any pixel on the page.</Hint>
      </div>

      {!supported && (
        <Empty>
          The EyeDropper API isn't available in this browser.
          <br />
          It requires Chrome/Edge 95+ over http(s).
        </Empty>
      )}
      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {current && (
        <Section title="Sampled color">
          <div className="flex gap-3">
            <div
              className="h-20 w-20 shrink-0 rounded-tool border border-white/10"
              style={{ background: current.hex }}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {formats(current.hex).map((f) => (
                <button
                  key={f.label}
                  onClick={() => copy(f.label, f.value)}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2 py-1 text-left hover:bg-white/[0.08]"
                >
                  <span className="text-[10px] font-semibold uppercase text-mist-500">
                    {f.label}
                  </span>
                  <span className="truncate font-code text-[11px] text-mist-300">
                    {copied === f.label ? "copied!" : f.value}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </Section>
      )}

      {history.length > 1 && (
        <Section title="History">
          <div className="grid grid-cols-8 gap-1.5">
            {history.map((h, i) => (
              <button
                key={h.at + h.hex}
                title={`${h.hex} (click to copy)`}
                onClick={() => copy(`h${i}`, h.hex)}
                className="aspect-square rounded-lg border border-white/10 transition-transform hover:scale-110"
                style={{ background: h.hex }}
              />
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
