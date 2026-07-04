import { useState } from "react";
import { Btn, Hint, Section, useCopy } from "../ui/kit";

const STYLE_ID = "wdp-pattern-bg";

interface Pattern {
  name: string;
  css: (color: string, size: number, opacity: number) => string;
}

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const PATTERNS: Pattern[] = [
  { name: "Dots", css: (c, s, o) => `background-image: radial-gradient(${rgba(c, o)} 1.5px, transparent 1.5px); background-size: ${s}px ${s}px;` },
  { name: "Grid", css: (c, s, o) => `background-image: linear-gradient(${rgba(c, o)} 1px, transparent 1px), linear-gradient(90deg, ${rgba(c, o)} 1px, transparent 1px); background-size: ${s}px ${s}px;` },
  { name: "Diagonal stripes", css: (c, s, o) => `background-image: repeating-linear-gradient(45deg, ${rgba(c, o)} 0 2px, transparent 2px ${s}px);` },
  { name: "Horizontal lines", css: (c, s, o) => `background-image: repeating-linear-gradient(0deg, ${rgba(c, o)} 0 1px, transparent 1px ${s}px);` },
  { name: "Vertical lines", css: (c, s, o) => `background-image: repeating-linear-gradient(90deg, ${rgba(c, o)} 0 1px, transparent 1px ${s}px);` },
  { name: "Checkerboard", css: (c, s, o) => `background-image: conic-gradient(${rgba(c, o)} 25%, transparent 0 50%, ${rgba(c, o)} 0 75%, transparent 0); background-size: ${s * 2}px ${s * 2}px;` },
  { name: "Crosshatch", css: (c, s, o) => `background-image: repeating-linear-gradient(45deg, ${rgba(c, o)} 0 1px, transparent 1px ${s}px), repeating-linear-gradient(-45deg, ${rgba(c, o)} 0 1px, transparent 1px ${s}px);` },
  { name: "Zigzag", css: (c, s, o) => `background-image: linear-gradient(135deg, ${rgba(c, o)} 25%, transparent 25%), linear-gradient(225deg, ${rgba(c, o)} 25%, transparent 25%), linear-gradient(45deg, ${rgba(c, o)} 25%, transparent 25%), linear-gradient(315deg, ${rgba(c, o)} 25%, transparent 25%); background-position: ${s / 2}px 0, ${s / 2}px 0, 0 0, 0 0; background-size: ${s}px ${s}px; background-repeat: repeat;` },
  { name: "Polka grid", css: (c, s, o) => `background-image: radial-gradient(${rgba(c, o)} 2px, transparent 2px), radial-gradient(${rgba(c, o)} 2px, transparent 2px); background-size: ${s * 2}px ${s * 2}px; background-position: 0 0, ${s}px ${s}px;` },
  { name: "Waves", css: (c, s, o) => `background-image: repeating-radial-gradient(circle at 0 0, transparent 0, transparent ${s - 2}px, ${rgba(c, o)} ${s - 2}px, ${rgba(c, o)} ${s}px);` },
  { name: "Triangles", css: (c, s, o) => `background-image: linear-gradient(45deg, ${rgba(c, o)} 50%, transparent 50%); background-size: ${s}px ${s}px;` },
  { name: "Honeycomb", css: (c, s, o) => `background-image: radial-gradient(circle farthest-side at 0% 50%, transparent 23.5%, ${rgba(c, o)} 24% 24.5%, transparent 25%), radial-gradient(circle farthest-side at 100% 50%, transparent 23.5%, ${rgba(c, o)} 24% 24.5%, transparent 25%); background-size: ${s * 2}px ${s * 1.15}px;` },
];

export default function PatternBackground() {
  const [applied, setApplied] = useState<string | null>(null);
  const [color, setColor] = useState("#22d3ee");
  const [size, setSize] = useState(20);
  const [opacity, setOpacity] = useState(0.25);
  const [copied, copy] = useCopy();

  const apply = (p: Pattern) => {
    document.getElementById(STYLE_ID)?.remove();
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `body { ${p.css(color, size, opacity)} }`;
    document.head.appendChild(style);
    setApplied(p.name);
  };

  const clear = () => {
    document.getElementById(STYLE_ID)?.remove();
    setApplied(null);
  };

  const current = PATTERNS.find((p) => p.name === applied);

  return (
    <div className="flex flex-col gap-4 p-4">
      <Section title="Customize">
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent"
          />
          <label className="flex flex-1 items-center gap-2 text-[10.5px] text-mist-500">
            size
            <input
              type="range" min={8} max={60} value={size}
              onChange={(e) => setSize(+e.target.value)}
              className="flex-1 accent-[var(--wdp-accent)]"
            />
          </label>
          <label className="flex flex-1 items-center gap-2 text-[10.5px] text-mist-500">
            opacity
            <input
              type="range" min={5} max={100} value={opacity * 100}
              onChange={(e) => setOpacity(+e.target.value / 100)}
              className="flex-1 accent-[var(--wdp-accent)]"
            />
          </label>
        </div>
      </Section>

      <div className="grid grid-cols-3 gap-2">
        {PATTERNS.map((p) => (
          <button
            key={p.name}
            onClick={() => apply(p)}
            className={`flex flex-col overflow-hidden rounded-tool border text-left transition-colors ${
              applied === p.name ? "border-[var(--wdp-accent)]" : "border-white/[0.08] hover:border-white/[0.2]"
            }`}
          >
            <span
              ref={(el) => {
                if (el)
                  el.style.cssText =
                    "display:block;height:56px;width:100%;background-color:#10141d;" +
                    p.css(color, Math.min(size, 16), Math.max(opacity, 0.35));
              }}
            />
            <span className="px-1.5 py-1 text-[9.5px] text-mist-500">{p.name}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Btn variant="danger" onClick={clear} disabled={!applied}>
          Remove pattern
        </Btn>
        {current && (
          <Btn className="ml-auto" onClick={() => copy("css", `body { ${current.css(color, size, opacity)} }`)}>
            {copied === "css" ? "copied!" : "Copy CSS"}
          </Btn>
        )}
      </div>
      <Hint>Pure-CSS patterns applied to the page body — no images involved.</Hint>
    </div>
  );
}
