import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getOverlayRoot, HOST_ID } from "../content/index";
import { Btn, Empty, Hint, Section, TextInput } from "../ui/kit";

interface ReplacedEntry {
  el: HTMLImageElement;
  originalSrc: string;
  originalSrcset: string;
}

function isOurs(node: EventTarget | null): boolean {
  const host = document.getElementById(HOST_ID);
  return !!host && node instanceof Node && (node === host || host.contains(node));
}

export default function ImageReplacer() {
  const [picking, setPicking] = useState(true);
  const [target, setTarget] = useState<HTMLImageElement | null>(null);
  const [newUrl, setNewUrl] = useState("");
  const [replaced, setReplaced] = useState<ReplacedEntry[]>([]);
  const [hoverRect, setHoverRect] = useState<DOMRect | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const replacedRef = useRef(replaced);
  replacedRef.current = replaced;

  useEffect(() => {
    if (!picking) {
      setHoverRect(null);
      return;
    }
    const onMove = (e: MouseEvent) => {
      const img = e.target instanceof Element ? e.target.closest("img") : null;
      setHoverRect(img && !isOurs(img) ? img.getBoundingClientRect() : null);
    };
    const onClick = (e: MouseEvent) => {
      if (isOurs(e.target)) return;
      const img = e.target instanceof Element ? e.target.closest("img") : null;
      if (!img) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setTarget(img as HTMLImageElement);
      setPicking(false);
      setHoverRect(null);
    };
    window.addEventListener("mousemove", onMove, true);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("mousemove", onMove, true);
      window.removeEventListener("click", onClick, true);
    };
  }, [picking]);

  const applyUrl = (url: string) => {
    if (!target || !url) return;
    if (!replacedRef.current.some((r) => r.el === target)) {
      setReplaced((list) => [
        ...list,
        { el: target, originalSrc: target.src, originalSrcset: target.srcset },
      ]);
    }
    target.srcset = "";
    target.src = url;
  };

  const onFile = (f: File | undefined) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => applyUrl(String(reader.result));
    reader.readAsDataURL(f);
  };

  const restore = (entry: ReplacedEntry) => {
    if (entry.el.isConnected) {
      entry.el.src = entry.originalSrc;
      entry.el.srcset = entry.originalSrcset;
    }
    setReplaced((list) => list.filter((r) => r !== entry));
  };

  const overlayRoot = getOverlayRoot();
  const overlay = hoverRect && (
    <div
      className="fixed border-2"
      style={{
        zIndex: 2147482000, pointerEvents: "none",
        left: hoverRect.left, top: hoverRect.top,
        width: hoverRect.width, height: hoverRect.height,
        borderColor: "var(--wdp-accent)", background: "var(--wdp-accent-soft)",
      }}
    />
  );

  return (
    <div className="flex flex-col gap-4 p-4">
      {overlayRoot && overlay && createPortal(overlay, overlayRoot)}

      <Btn variant={picking ? "primary" : "ghost"} onClick={() => setPicking((v) => !v)}>
        {picking ? "Click an image on the page…" : "Pick an image"}
      </Btn>

      {target && (
        <Section title="Selected image">
          <div className="flex flex-col gap-2">
            <img
              src={target.src}
              alt="current"
              className="max-h-32 w-full rounded-tool border border-white/[0.08] object-contain"
            />
            <TextInput
              placeholder="https://new-image-url…"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && applyUrl(newUrl)}
            />
            <div className="flex gap-2">
              <Btn variant="primary" onClick={() => applyUrl(newUrl)} disabled={!newUrl}>
                Replace with URL
              </Btn>
              <Btn onClick={() => fileRef.current?.click()}>Upload file…</Btn>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </div>
          </div>
        </Section>
      )}

      {!target && <Hint>Pick any image, then paste a URL or upload a local file.</Hint>}

      <Section title={`Replaced (${replaced.length})`}>
        {replaced.length === 0 ? (
          <Empty>No images replaced yet.</Empty>
        ) : (
          <div className="flex flex-col gap-1.5">
            {replaced.map((r, i) => (
              <div key={i} className="flex items-center gap-2 rounded-tool border border-white/[0.06] px-2.5 py-1.5">
                <img src={r.originalSrc} alt="" className="h-8 w-8 rounded object-cover" />
                <span className="min-w-0 flex-1 truncate font-code text-[10px] text-mist-500">
                  {r.originalSrc}
                </span>
                <Btn onClick={() => restore(r)}>Restore</Btn>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
