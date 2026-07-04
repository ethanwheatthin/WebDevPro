import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getOverlayRoot, HOST_ID } from "../content/index";
import { Btn, Hint, Section, Row } from "../ui/kit";

type Unit = "px" | "rem" | "%";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function fmt(px: number, unit: Unit, axis: "x" | "y"): string {
  if (unit === "px") return `${Math.round(px)}px`;
  if (unit === "rem") {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return `${(px / rem).toFixed(2)}rem`;
  }
  const base = axis === "x" ? window.innerWidth : window.innerHeight;
  return `${((px / base) * 100).toFixed(1)}%`;
}

export default function PageRuler() {
  const [measuring, setMeasuring] = useState(true);
  const [unit, setUnit] = useState<Unit>("px");
  const [box, setBox] = useState<Box | null>(null);
  const [hoverEl, setHoverEl] = useState<{ rect: DOMRect; tag: string } | null>(null);
  const [mouse, setMouse] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const measuringRef = useRef(measuring);
  measuringRef.current = measuring;

  useEffect(() => {
    if (!measuring) return;
    const host = document.getElementById(HOST_ID);

    const onMove = (e: MouseEvent) => {
      setMouse({ x: e.clientX, y: e.clientY });
      if (dragRef.current) {
        const s = dragRef.current;
        setBox({
          x: Math.min(s.x, e.clientX),
          y: Math.min(s.y, e.clientY),
          w: Math.abs(e.clientX - s.x),
          h: Math.abs(e.clientY - s.y),
        });
        return;
      }
      const t = e.target;
      if (t instanceof Element && !(host && (t === host || host.contains(t)))) {
        setHoverEl({ rect: t.getBoundingClientRect(), tag: t.tagName.toLowerCase() });
      }
    };
    const onDown = (e: MouseEvent) => {
      if (e.target instanceof Node && host?.contains(e.target)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      dragRef.current = { x: e.clientX, y: e.clientY };
      setBox({ x: e.clientX, y: e.clientY, w: 0, h: 0 });
    };
    const onUp = (e: MouseEvent) => {
      if (!dragRef.current) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      dragRef.current = null;
    };
    const swallowClick = (e: MouseEvent) => {
      if (e.target instanceof Node && host?.contains(e.target)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    window.addEventListener("mousemove", onMove, true);
    window.addEventListener("mousedown", onDown, true);
    window.addEventListener("mouseup", onUp, true);
    window.addEventListener("click", swallowClick, true);
    return () => {
      window.removeEventListener("mousemove", onMove, true);
      window.removeEventListener("mousedown", onDown, true);
      window.removeEventListener("mouseup", onUp, true);
      window.removeEventListener("click", swallowClick, true);
    };
  }, [measuring]);

  const overlayRoot = getOverlayRoot();
  const overlays = measuring && (
    <div className="fixed inset-0" style={{ zIndex: 2147482000, pointerEvents: "none" }}>
      {/* crosshair guides */}
      <div
        className="absolute left-0 right-0 h-px"
        style={{ top: mouse.y, background: "var(--wdp-guide)" }}
      />
      <div
        className="absolute bottom-0 top-0 w-px"
        style={{ left: mouse.x, background: "var(--wdp-guide)" }}
      />
      {/* hovered element outline */}
      {hoverEl && !box && (
        <div
          className="absolute border"
          style={{
            left: hoverEl.rect.left,
            top: hoverEl.rect.top,
            width: hoverEl.rect.width,
            height: hoverEl.rect.height,
            borderColor: "var(--wdp-accent)",
            background: "var(--wdp-accent-soft)",
          }}
        >
          <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-black/80 px-1.5 py-0.5 font-code text-[10px] text-white">
            {hoverEl.tag} · {fmt(hoverEl.rect.width, unit, "x")} ×{" "}
            {fmt(hoverEl.rect.height, unit, "y")}
          </span>
        </div>
      )}
      {/* measured box */}
      {box && (
        <div
          className="absolute border-2"
          style={{
            left: box.x,
            top: box.y,
            width: box.w,
            height: box.h,
            borderColor: "var(--wdp-select)",
            background: "var(--wdp-select-soft)",
          }}
        >
          <span className="absolute -top-6 left-0 whitespace-nowrap rounded bg-black/80 px-1.5 py-0.5 font-code text-[10px] text-white">
            {fmt(box.w, unit, "x")} × {fmt(box.h, unit, "y")} · ⌀{" "}
            {Math.round(Math.hypot(box.w, box.h))}px
          </span>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      {overlayRoot && overlays && createPortal(overlays, overlayRoot)}

      <div className="flex items-center gap-2">
        <Btn
          variant={measuring ? "primary" : "ghost"}
          onClick={() => {
            setMeasuring((m) => !m);
            setBox(null);
            setHoverEl(null);
          }}
        >
          {measuring ? "Measuring — click to stop" : "Start measuring"}
        </Btn>
        <div className="ml-auto flex overflow-hidden rounded-lg border border-white/[0.08]">
          {(["px", "rem", "%"] as Unit[]).map((u) => (
            <button
              key={u}
              onClick={() => setUnit(u)}
              className={`px-2.5 py-1 text-[11px] ${
                unit === u ? "wdp-active-tool" : "text-mist-500 hover:text-mist-300"
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      <Hint>
        Hover any element for instant dimensions, or click-drag anywhere to draw a
        measurement box. Crosshair guides follow the cursor.
      </Hint>

      {box && (
        <Section title="Measurement">
          <Row label="Width" value={fmt(box.w, unit, "x")} />
          <Row label="Height" value={fmt(box.h, unit, "y")} />
          <Row label="Diagonal" value={`${Math.round(Math.hypot(box.w, box.h))}px`} />
          <Row
            label="Position"
            value={`${Math.round(box.x)}, ${Math.round(box.y)} (viewport)`}
          />
        </Section>
      )}
      {hoverEl && !box && (
        <Section title="Hovered element">
          <Row label="Tag" value={hoverEl.tag} />
          <Row label="Size" value={`${Math.round(hoverEl.rect.width)} × ${Math.round(hoverEl.rect.height)}px`} />
        </Section>
      )}
    </div>
  );
}
