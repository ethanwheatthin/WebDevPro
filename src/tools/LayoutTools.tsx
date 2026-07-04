import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { getOverlayRoot, HOST_ID } from "../content/index";
import { Btn, Hint, Section } from "../ui/kit";

const COLORS = ["#22d3ee", "#f472b6", "#4ade80", "#fbbf24", "#a78bfa"];

interface GridGuide {
  rect: DOMRect;
  cols: number[];
  rows: number[];
  color: string;
}
interface FlexGuide {
  rect: DOMRect;
  direction: string;
  gap: string;
  color: string;
}

function collectGuides(): { grids: GridGuide[]; flexes: FlexGuide[] } {
  const host = document.getElementById(HOST_ID);
  const grids: GridGuide[] = [];
  const flexes: FlexGuide[] = [];
  const els = document.querySelectorAll("body *");
  const limit = Math.min(els.length, 4000);
  let colorIdx = 0;

  for (let i = 0; i < limit; i++) {
    const el = els[i];
    if (host && (el === host || host.contains(el))) continue;
    const cs = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 20) continue;

    if (cs.display === "grid" || cs.display === "inline-grid") {
      const parseTracks = (v: string) =>
        v && v !== "none" ? v.split(" ").map(parseFloat).filter((n) => !isNaN(n)) : [];
      grids.push({
        rect,
        cols: parseTracks(cs.gridTemplateColumns),
        rows: parseTracks(cs.gridTemplateRows),
        color: COLORS[colorIdx++ % COLORS.length],
      });
    } else if (cs.display === "flex" || cs.display === "inline-flex") {
      if (el.children.length < 2) continue;
      flexes.push({
        rect,
        direction: cs.flexDirection,
        gap: cs.gap !== "normal" ? cs.gap : "",
        color: COLORS[colorIdx++ % COLORS.length],
      });
    }
  }
  return { grids: grids.slice(0, 40), flexes: flexes.slice(0, 60) };
}

export default function LayoutTools() {
  const [showGrid, setShowGrid] = useState(false);
  const [showFlex, setShowFlex] = useState(false);
  const [guides, setGuides] = useState<{ grids: GridGuide[]; flexes: FlexGuide[] }>({
    grids: [],
    flexes: [],
  });

  useEffect(() => {
    if (!showGrid && !showFlex) return;
    const update = () => setGuides(collectGuides());
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [showGrid, showFlex]);

  const overlayRoot = getOverlayRoot();
  const overlay = (showGrid || showFlex) && (
    <div className="fixed inset-0" style={{ zIndex: 2147481500, pointerEvents: "none" }}>
      {showGrid &&
        guides.grids.map((g, i) => {
          const lines: JSX.Element[] = [];
          let x = g.rect.left;
          g.cols.slice(0, -1).forEach((w, j) => {
            x += w;
            lines.push(
              <div key={`c${j}`} className="absolute" style={{ left: x - g.rect.left, top: 0, bottom: 0, width: 1, background: g.color, opacity: 0.7 }} />,
            );
          });
          let y = g.rect.top;
          g.rows.slice(0, -1).forEach((h, j) => {
            y += h;
            lines.push(
              <div key={`r${j}`} className="absolute" style={{ top: y - g.rect.top, left: 0, right: 0, height: 1, background: g.color, opacity: 0.7 }} />,
            );
          });
          return (
            <div
              key={`g${i}`}
              className="absolute border"
              style={{
                left: g.rect.left, top: g.rect.top, width: g.rect.width, height: g.rect.height,
                borderColor: g.color, background: `${g.color}0d`,
              }}
            >
              {lines}
              <span className="absolute -top-4 left-0 rounded px-1 font-code text-[9px]" style={{ background: g.color, color: "#000" }}>
                grid {g.cols.length}×{g.rows.length}
              </span>
            </div>
          );
        })}
      {showFlex &&
        guides.flexes.map((f, i) => {
          const horizontal = f.direction.startsWith("row");
          return (
            <div
              key={`f${i}`}
              className="absolute border border-dashed"
              style={{
                left: f.rect.left, top: f.rect.top, width: f.rect.width, height: f.rect.height,
                borderColor: f.color, background: `${f.color}0a`,
              }}
            >
              <span
                className="absolute flex items-center justify-center font-code text-[10px]"
                style={{
                  color: f.color,
                  left: horizontal ? 4 : "50%",
                  top: horizontal ? "50%" : 4,
                }}
              >
                {horizontal ? "⟶" : "↓"} {f.gap && `gap ${f.gap}`}
              </span>
            </div>
          );
        })}
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      {overlayRoot && overlay && createPortal(overlay, overlayRoot)}

      <Section title="Overlays">
        <div className="flex gap-2">
          <Btn variant={showGrid ? "primary" : "ghost"} onClick={() => setShowGrid((v) => !v)} className="flex-1">
            Grid overlay {showGrid ? "on" : "off"}
          </Btn>
          <Btn variant={showFlex ? "primary" : "ghost"} onClick={() => setShowFlex((v) => !v)} className="flex-1">
            Flexbox overlay {showFlex ? "on" : "off"}
          </Btn>
        </div>
      </Section>

      {(showGrid || showFlex) && (
        <Hint>
          Found {guides.grids.length} grid and {guides.flexes.length} flex
          containers. Grid overlays draw track lines; flex overlays show the main
          axis and gap.
        </Hint>
      )}
      {!showGrid && !showFlex && (
        <Hint>
          Visualize CSS layout: grid track lines, flexbox axes and gaps, each
          container color-coded.
        </Hint>
      )}
    </div>
  );
}
