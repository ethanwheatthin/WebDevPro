import { useCallback, useEffect, useState } from "react";
import { Btn, Empty, Hint } from "../ui/kit";

interface Note {
  id: string;
  text: string;
  color: string;
  x: number;
  y: number;
}

const COLORS = ["#fef08a", "#bfdbfe", "#bbf7d0", "#fbcfe8"];
const NOTE_CLASS = "wdp-sticky-note";
const storageKey = () => `wdp-notes:${location.origin}${location.pathname}`;

async function loadNotes(): Promise<Note[]> {
  try {
    const r = await chrome.storage.local.get(storageKey());
    return Array.isArray(r[storageKey()]) ? r[storageKey()] : [];
  } catch {
    return [];
  }
}

function saveNotes(notes: Note[]) {
  chrome.storage.local.set({ [storageKey()]: notes }).catch(() => {});
}

/**
 * Notes are injected into the page itself (not the ShadowRoot) so they sit in
 * context, but they're fully managed and removed by this component.
 */
function renderNote(note: Note, onChange: (n: Note) => void, onDelete: (id: string) => void) {
  const el = document.createElement("div");
  el.className = NOTE_CLASS;
  el.dataset.noteId = note.id;
  el.style.cssText = `
    position: absolute; left: ${note.x}px; top: ${note.y}px; z-index: 2147480000;
    width: 200px; min-height: 90px; padding: 26px 12px 12px; background: ${note.color};
    color: #1f2328; font: 13px/1.5 -apple-system, sans-serif;
    border-radius: 6px; box-shadow: 0 6px 20px rgba(0,0,0,0.3); cursor: grab;
  `;

  const grip = document.createElement("div");
  grip.style.cssText =
    "position:absolute; inset:0 0 auto 0; height:22px; border-radius:6px 6px 0 0; background:rgba(0,0,0,0.08); cursor:grab;";
  el.appendChild(grip);

  const close = document.createElement("button");
  close.textContent = "✕";
  close.style.cssText =
    "position:absolute; top:2px; right:6px; border:0; background:none; color:#1f2328; opacity:.5; cursor:pointer; font-size:12px;";
  close.onclick = () => onDelete(note.id);
  el.appendChild(close);

  const body = document.createElement("div");
  body.contentEditable = "true";
  body.textContent = note.text;
  body.style.cssText = "outline:none; min-height:48px; white-space:pre-wrap; cursor:text;";
  body.oninput = () => onChange({ ...note, text: body.textContent ?? "" });
  el.appendChild(body);

  let drag: { dx: number; dy: number } | null = null;
  grip.onpointerdown = (e) => {
    drag = { dx: e.pageX - el.offsetLeft, dy: e.pageY - el.offsetTop };
    grip.setPointerCapture(e.pointerId);
  };
  grip.onpointermove = (e) => {
    if (!drag) return;
    el.style.left = `${e.pageX - drag.dx}px`;
    el.style.top = `${e.pageY - drag.dy}px`;
  };
  grip.onpointerup = () => {
    if (!drag) return;
    drag = null;
    onChange({ ...note, x: el.offsetLeft, y: el.offsetTop });
  };

  document.body.appendChild(el);
}

function clearRendered() {
  document.querySelectorAll(`.${NOTE_CLASS}`).forEach((el) => el.remove());
}

export default function StickyNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [visible, setVisible] = useState(true);
  const [color, setColor] = useState(COLORS[0]);

  const sync = useCallback((next: Note[], rerender = true) => {
    setNotes(next);
    saveNotes(next);
    if (rerender) {
      clearRendered();
      next.forEach((n) =>
        renderNote(
          n,
          (updated) =>
            void setNotes((cur) => {
              const merged = cur.map((x) => (x.id === updated.id ? updated : x));
              saveNotes(merged);
              return merged;
            }),
          (id) => sync(notes.filter((x) => x.id !== id)),
        ),
      );
    }
  }, [notes]);

  useEffect(() => {
    void loadNotes().then((n) => sync(n));
    return clearRendered;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const add = () => {
    const note: Note = {
      id: String(Date.now()),
      text: "",
      color,
      x: window.scrollX + 120,
      y: window.scrollY + 120,
    };
    sync([...notes, note]);
  };

  const toggleVisible = () => {
    const next = !visible;
    setVisible(next);
    document.querySelectorAll<HTMLElement>(`.${NOTE_CLASS}`).forEach(
      (el) => (el.style.display = next ? "" : "none"),
    );
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <Btn variant="primary" onClick={add}>+ Add note</Btn>
        <div className="flex gap-1.5">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`h-6 w-6 rounded-full border-2 ${color === c ? "border-white/70" : "border-transparent"}`}
              style={{ background: c }}
            />
          ))}
        </div>
        <Btn className="ml-auto" onClick={toggleVisible}>
          {visible ? "Hide all" : "Show all"}
        </Btn>
      </div>

      <Hint>
        Notes are pinned to this URL and persist across visits (stored locally in
        the extension).
      </Hint>

      {notes.length === 0 ? (
        <Empty>No notes on this page yet.</Empty>
      ) : (
        <div className="flex flex-col gap-1.5">
          {notes.map((n) => (
            <div key={n.id} className="flex items-center gap-2 rounded-tool border border-white/[0.06] px-2.5 py-1.5">
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: n.color }} />
              <span className="min-w-0 flex-1 truncate text-[11.5px] text-mist-400">
                {n.text.trim() || "(empty note)"}
              </span>
              <Btn variant="danger" onClick={() => sync(notes.filter((x) => x.id !== n.id))}>
                Delete
              </Btn>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
