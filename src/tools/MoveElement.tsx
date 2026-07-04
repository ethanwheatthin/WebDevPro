import { useEffect, useRef, useState } from "react";
import { HOST_ID } from "../content/index";
import { Btn, Empty, Hint, Row, Section } from "../ui/kit";

interface MovedEntry {
  el: HTMLElement;
  original: { position: string; top: string; left: string; zIndex: string };
  label: string;
}

function isOurs(node: EventTarget | null): boolean {
  const host = document.getElementById(HOST_ID);
  return !!host && node instanceof Node && (node === host || host.contains(node));
}

export default function MoveElement() {
  const [picking, setPicking] = useState(true);
  const [moved, setMoved] = useState<MovedEntry[]>([]);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const movedRef = useRef(moved);
  movedRef.current = moved;
  const dragRef = useRef<{
    el: HTMLElement;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  useEffect(() => {
    if (!picking) return;

    const onDown = (e: MouseEvent) => {
      if (isOurs(e.target) || !(e.target instanceof HTMLElement)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const el = e.target;
      const rect = el.getBoundingClientRect();

      if (!movedRef.current.some((m) => m.el === el)) {
        const s = el.style;
        setMoved((list) => [
          ...list,
          {
            el,
            original: { position: s.position, top: s.top, left: s.left, zIndex: s.zIndex },
            label: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : ""),
          },
        ]);
      }
      el.style.position = "fixed";
      el.style.left = `${rect.left}px`;
      el.style.top = `${rect.top}px`;
      el.style.zIndex = "2147480000";
      el.style.width = `${rect.width}px`;
      dragRef.current = {
        el,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
      };
    };

    const onMove = (e: MouseEvent) => {
      const d = dragRef.current;
      if (!d) return;
      e.preventDefault();
      const x = e.clientX - d.offsetX;
      const y = e.clientY - d.offsetY;
      d.el.style.left = `${x}px`;
      d.el.style.top = `${y}px`;
      setPos({ x: Math.round(x), y: Math.round(y) });
    };

    const onUp = (e: MouseEvent) => {
      if (dragRef.current) {
        e.preventDefault();
        e.stopImmediatePropagation();
        dragRef.current = null;
      }
    };
    const swallowClick = (e: MouseEvent) => {
      if (isOurs(e.target)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };

    window.addEventListener("mousedown", onDown, true);
    window.addEventListener("mousemove", onMove, true);
    window.addEventListener("mouseup", onUp, true);
    window.addEventListener("click", swallowClick, true);
    return () => {
      dragRef.current = null;
      window.removeEventListener("mousedown", onDown, true);
      window.removeEventListener("mousemove", onMove, true);
      window.removeEventListener("mouseup", onUp, true);
      window.removeEventListener("click", swallowClick, true);
    };
  }, [picking]);

  const restore = (entry: MovedEntry) => {
    const { el, original } = entry;
    if (el.isConnected) {
      el.style.position = original.position;
      el.style.top = original.top;
      el.style.left = original.left;
      el.style.zIndex = original.zIndex;
      el.style.width = "";
    }
    setMoved((list) => list.filter((m) => m !== entry));
  };

  const restoreAll = () => {
    [...moved].forEach(restore);
    setMoved([]);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <Btn variant={picking ? "primary" : "ghost"} onClick={() => setPicking((v) => !v)}>
          {picking ? "Drag mode on — grab any element" : "Enable drag mode"}
        </Btn>
        <Btn variant="danger" onClick={restoreAll} disabled={moved.length === 0}>
          Reset all
        </Btn>
      </div>
      <Hint>
        Press and drag any element to reposition it (it becomes position:fixed).
        Purely visual and fully reversible.
      </Hint>

      {pos && (
        <Section title="Last position">
          <Row label="Left / Top" value={`${pos.x}px, ${pos.y}px`} />
        </Section>
      )}

      <Section title={`Moved elements (${moved.length})`}>
        {moved.length === 0 ? (
          <Empty>Nothing moved yet.</Empty>
        ) : (
          <div className="flex flex-col gap-1.5">
            {moved.map((m, i) => (
              <div key={i} className="flex items-center gap-2 rounded-tool border border-white/[0.06] px-2.5 py-1.5">
                <span className="min-w-0 flex-1 truncate font-code text-[11px] text-mist-400">
                  {m.label}
                </span>
                <Btn onClick={() => restore(m)}>Reset</Btn>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
