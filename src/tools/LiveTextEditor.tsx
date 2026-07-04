import { useEffect, useRef, useState } from "react";
import { HOST_ID } from "../content/index";
import { Btn, Empty, Hint, Section } from "../ui/kit";

interface EditedEntry {
  el: HTMLElement;
  original: string;
  label: string;
}

function isOurs(node: EventTarget | null): boolean {
  const host = document.getElementById(HOST_ID);
  return !!host && node instanceof Node && (node === host || host.contains(node));
}

export default function LiveTextEditor() {
  const [enabled, setEnabled] = useState(true);
  const [edits, setEdits] = useState<EditedEntry[]>([]);
  const currentRef = useRef<HTMLElement | null>(null);
  const editsRef = useRef(edits);
  editsRef.current = edits;

  // Click any text element to make it editable; click elsewhere to commit.
  useEffect(() => {
    if (!enabled) return;

    const stopEditing = () => {
      const cur = currentRef.current;
      if (!cur) return;
      cur.contentEditable = "false";
      cur.style.outline = "";
      currentRef.current = null;
    };

    const onClick = (e: MouseEvent) => {
      if (isOurs(e.target)) return;
      const el = e.target instanceof HTMLElement ? e.target : null;
      if (!el || el === currentRef.current) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      stopEditing();
      if (!el.innerText?.trim()) return;

      // Remember the original once per element.
      if (!editsRef.current.some((en) => en.el === el)) {
        setEdits((list) => [
          ...list,
          {
            el,
            original: el.innerHTML,
            label:
              el.tagName.toLowerCase() +
              " — " +
              el.innerText.trim().slice(0, 40).replace(/\s+/g, " "),
          },
        ]);
      }
      el.contentEditable = "true";
      el.style.outline = "2px dashed var(--wdp-accent)";
      el.focus();
      currentRef.current = el;
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && currentRef.current) {
        e.preventDefault();
        e.stopImmediatePropagation();
        stopEditing();
      }
    };

    window.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey, true);
    return () => {
      stopEditing();
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [enabled]);

  const restore = (entry: EditedEntry) => {
    if (entry.el.isConnected) entry.el.innerHTML = entry.original;
    entry.el.contentEditable = "false";
    entry.el.style.outline = "";
    setEdits((list) => list.filter((e) => e !== entry));
  };

  const restoreAll = () => {
    edits.forEach((e) => {
      if (e.el.isConnected) e.el.innerHTML = e.original;
      e.el.contentEditable = "false";
      e.el.style.outline = "";
    });
    setEdits([]);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <Btn variant={enabled ? "primary" : "ghost"} onClick={() => setEnabled((v) => !v)}>
          {enabled ? "Editing enabled — click any text" : "Enable editing"}
        </Btn>
        <Btn variant="danger" onClick={restoreAll} disabled={edits.length === 0}>
          Restore all
        </Btn>
      </div>
      <Hint>
        Click text on the page to edit it in place. Esc commits the edit. Changes
        are local to this tab and fully reversible.
      </Hint>

      <Section title={`Edited elements (${edits.length})`}>
        {edits.length === 0 ? (
          <Empty>Nothing edited yet.</Empty>
        ) : (
          <div className="flex flex-col gap-1.5">
            {edits.map((e, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-tool border border-white/[0.06] px-2.5 py-1.5"
              >
                <span className="min-w-0 flex-1 truncate text-[11.5px] text-mist-400">
                  {e.label}
                </span>
                <Btn onClick={() => restore(e)}>Restore</Btn>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
