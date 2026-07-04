import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getOverlayRoot, HOST_ID } from "../content/index";
import { bg } from "../lib/messaging";
import { downloadDataUrl } from "../lib/download";
import { Btn, Hint, Select, Spinner } from "../ui/kit";

type Mode = "visible" | "full" | "region";
type Format = "png" | "jpeg" | "webp";

const captureVisible = () => bg<string>({ type: "WDP_CAPTURE" });

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Hide our own overlay while the tab is photographed. */
async function withUiHidden<T>(fn: () => Promise<T>): Promise<T> {
  const host = document.getElementById(HOST_ID);
  const prev = host?.style.visibility ?? "";
  if (host) host.style.visibility = "hidden";
  await sleep(60); // let the hide paint
  try {
    return await fn();
  } finally {
    if (host) host.style.visibility = prev;
  }
}

export default function Screenshot() {
  const [busy, setBusy] = useState<Mode | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [format, setFormat] = useState<Format>("png");
  const [error, setError] = useState<string | null>(null);
  const [selecting, setSelecting] = useState(false);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const [rect, setRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  const finish = useCallback(
    (canvas: HTMLCanvasElement) => {
      const mime = `image/${format}`;
      setResult(canvas.toDataURL(mime, format === "png" ? undefined : 0.92));
    },
    [format],
  );

  const shootVisible = async () => {
    setBusy("visible");
    setError(null);
    try {
      const dataUrl = await withUiHidden(captureVisible);
      const img = await loadImage(dataUrl);
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      c.getContext("2d")!.drawImage(img, 0, 0);
      finish(c);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setBusy(null);
    }
  };

  const shootFull = async () => {
    setBusy("full");
    setError(null);
    const scrollEl = document.scrollingElement ?? document.documentElement;
    const origScroll = scrollEl.scrollTop;
    try {
      await withUiHidden(async () => {
        const viewH = window.innerHeight;
        const totalH = Math.min(scrollEl.scrollHeight, viewH * 20); // cap 20 screens
        const dpr = window.devicePixelRatio || 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(window.innerWidth * dpr);
        canvas.height = Math.round(totalH * dpr);
        const ctx = canvas.getContext("2d")!;

        let y = 0;
        while (y < totalH) {
          scrollEl.scrollTop = y;
          await sleep(350); // paint + captureVisibleTab rate limit
          const actualY = scrollEl.scrollTop; // page may clamp at the bottom
          const img = await loadImage(await captureVisible());
          ctx.drawImage(img, 0, Math.round(actualY * dpr));
          if (actualY + viewH >= totalH - 1) break;
          y = actualY + viewH;
          await sleep(350);
        }
        finish(canvas);
      });
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      scrollEl.scrollTop = origScroll;
      setBusy(null);
    }
  };

  const shootRegion = async (r: { x: number; y: number; w: number; h: number }) => {
    setBusy("region");
    setError(null);
    try {
      const dataUrl = await withUiHidden(captureVisible);
      const img = await loadImage(dataUrl);
      const sx = img.width / window.innerWidth; // device pixel ratio
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(r.w * sx));
      c.height = Math.max(1, Math.round(r.h * sx));
      c.getContext("2d")!.drawImage(
        img,
        Math.round(r.x * sx),
        Math.round(r.y * sx),
        c.width,
        c.height,
        0,
        0,
        c.width,
        c.height,
      );
      finish(c);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setBusy(null);
    }
  };

  const overlayRoot = getOverlayRoot();
  const selector = selecting && (
    <div
      className="fixed inset-0"
      style={{ zIndex: 2147483000, cursor: "crosshair", background: "rgba(0,0,0,0.25)" }}
      onPointerDown={(e) => {
        dragRef.current = { x: e.clientX, y: e.clientY };
        setRect({ x: e.clientX, y: e.clientY, w: 0, h: 0 });
      }}
      onPointerMove={(e) => {
        if (!dragRef.current) return;
        const s = dragRef.current;
        setRect({
          x: Math.min(s.x, e.clientX),
          y: Math.min(s.y, e.clientY),
          w: Math.abs(e.clientX - s.x),
          h: Math.abs(e.clientY - s.y),
        });
      }}
      onPointerUp={() => {
        const r = rect;
        dragRef.current = null;
        setSelecting(false);
        setRect(null);
        if (r && r.w > 4 && r.h > 4) void shootRegion(r);
      }}
    >
      {rect && (
        <div
          className="absolute border-2"
          style={{
            left: rect.x,
            top: rect.y,
            width: rect.w,
            height: rect.h,
            borderColor: "var(--wdp-accent)",
            background: "var(--wdp-accent-soft)",
          }}
        >
          <span className="absolute -top-6 left-0 rounded bg-black/80 px-1.5 py-0.5 font-code text-[10px] text-white">
            {rect.w} × {rect.h}
          </span>
        </div>
      )}
    </div>
  );

  const copyToClipboard = async () => {
    if (!result) return;
    const blob = await (await fetch(result)).blob();
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {overlayRoot && selector && createPortal(selector, overlayRoot)}

      <div className="grid grid-cols-3 gap-2">
        <Btn variant="primary" onClick={shootVisible} disabled={busy !== null}>
          {busy === "visible" ? <Spinner /> : "Visible area"}
        </Btn>
        <Btn variant="primary" onClick={shootFull} disabled={busy !== null}>
          {busy === "full" ? <Spinner /> : "Full page"}
        </Btn>
        <Btn variant="primary" onClick={() => setSelecting(true)} disabled={busy !== null}>
          {busy === "region" ? <Spinner /> : "Select region"}
        </Btn>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[11px] text-mist-500">Format</span>
        <Select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
          <option value="png">PNG</option>
          <option value="jpeg">JPEG</option>
          <option value="webp">WebP</option>
        </Select>
      </div>

      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}
      {busy === "full" && (
        <Hint>Scrolling and stitching the page — hang tight…</Hint>
      )}

      {result && (
        <div className="flex flex-col gap-2">
          <div className="wdp-scroll max-h-72 overflow-auto rounded-tool border border-white/[0.08]">
            <img src={result} alt="Captured screenshot" className="w-full" />
          </div>
          <div className="flex gap-2">
            <Btn
              variant="primary"
              onClick={() =>
                downloadDataUrl(result, `screenshot-${Date.now()}.${format === "jpeg" ? "jpg" : format}`)
              }
            >
              Download
            </Btn>
            <Btn onClick={copyToClipboard}>Copy to clipboard</Btn>
            <Btn onClick={() => setResult(null)}>Clear</Btn>
          </div>
        </div>
      )}

      {!result && !busy && (
        <Hint>
          Captures never leave your machine. Full-page mode scrolls the page and
          stitches viewport shots together.
        </Hint>
      )}
    </div>
  );
}
