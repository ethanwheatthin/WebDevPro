import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getOverlayRoot, HOST_ID } from "../content/index";
import { Btn, Empty, Hint, Section, Select } from "../ui/kit";

interface RemovedEntry {
  el: HTMLElement;
  label: string;
  mode: "hide" | "remove";
  placeholder?: Comment;
}

function isOurs(node: EventTarget | null): boolean {
  const host = document.getElementById(HOST_ID);
  return !!host && node instanceof Node && (node === host || host.contains(node));
}

export default function DeleteElement() {
  const [picking, setPicking] = useState(true);
  const [mode, setMode] = useState<"hide" | "remove">("hide");
  const [removed, setRemoved] = useState<RemovedEntry[]>([]);
  const [hoverRect, setHoverRect] = useState<DOMRect | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    if (!picking) {
      setHoverRect(null);
      return;
    }

    const onMove = (e: MouseEvent) => {
      if (isOurs(e.target) || !(e.target instanceof Element)) {
        setHoverRect(null);
        return;
      }
      setHoverRect(e.target.getBoundingClientRect());
    };

    const onClick = (e: MouseEvent) => {
      if (isOurs(e.target) || !(e.target instanceof HTMLElement)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const el = e.target;
      const label =
        el.tagName.toLowerCase() +
        (el.id ? `#${el.id}` : "") +
        (el.classList.length ? `.${el.classList[0]}` : "");

      if (modeRef.current === "hide") {
        el.style.setProperty("display", "none", "important");
        setRemoved((list) => [...list, { el, label, mode: "hide" }]);
      } else {
        const placeholder = document.createComment("wdp-removed");
        el.replaceWith(placeholder);
        setRemoved((list) => [...list, { el, label, mode: "remove", placeholder }]);
      }
      setHoverRect(null);
    };

    const swallow = (e: MouseEvent) => {
      if (isOurs(e.target)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    window.addEventListener("mousemove", onMove, true);
    window.addEventListener("mousedown", swallow, true);
    window.addEventListener("mouseup", swallow, true);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("mousemove", onMove, true);
      window.removeEventListener("mousedown", swallow, true);
      window.removeEventListener("mouseup", swallow, true);
      window.removeEventListener("click", onClick, true);
    };
  }, [picking]);

  const restore = (entry: RemovedEntry) => {
    if (entry.mode === "hide") {
      entry.el.style.removeProperty("display");
    } else if (entry.placeholder?.isConnected) {
      entry.placeholder.replaceWith(entry.el);
    }
    setRemoved((list) => list.filter((r) => r !== entry));
  };

  const restoreAll = () => {
    [...removed].reverse().forEach(restore);
    setRemoved([]);
  };

  const overlayRoot = getOverlayRoot();
  const overlay = picking && hoverRect && (
    <div
      className="fixed border-2"
      style={{
        zIndex: 2147482000,
        pointerEvents: "none",
        left: hoverRect.left,
        top: hoverRect.top,
        width: hoverRect.width,
        height: hoverRect.height,
        borderColor: "#f43f5e",
        background: "rgba(244, 63, 94, 0.12)",
      }}
    />
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      {overlayRoot && overlay && createPortal(overlay, overlayRoot)}

      <div className="flex items-center gap-2">
        <Btn variant={picking ? "primary" : "ghost"} onClick={() => setPicking((v) => !v)}>
          {picking ? "Click an element to remove" : "Start picking"}
        </Btn>
        <Select value={mode} onChange={(e) => setMode(e.target.value as "hide" | "remove")}>
          <option value="hide">Hide (display:none)</option>
          <option value="remove">Remove from DOM</option>
        </Select>
      </div>
      <Hint>Hovered elements highlight in red. Everything can be restored below.</Hint>

      <Section
        title={`Removed (${removed.length})`}
        right={
          removed.length > 0 ? (
            <Btn variant="danger" onClick={restoreAll}>
              Restore all
            </Btn>
          ) : undefined
        }
      >
        {removed.length === 0 ? (
          <Empty>Nothing removed yet.</Empty>
        ) : (
          <div className="flex flex-col gap-1.5">
            {removed.map((r, i) => (
              <div key={i} className="flex items-center gap-2 rounded-tool border border-white/[0.06] px-2.5 py-1.5">
                <span className="min-w-0 flex-1 truncate font-code text-[11px] text-mist-400">
                  {r.label}
                </span>
                <span className="text-[9.5px] uppercase text-mist-500">{r.mode}</span>
                <Btn onClick={() => restore(r)}>Restore</Btn>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
