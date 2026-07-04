import { useCallback, useEffect, useRef, useState } from "react";
import { DEVICE_PRESETS, DEFAULT_ACTIVE, type DevicePreset } from "../lib/devices";
import { PlusIcon, RefreshIcon, RotateIcon, XIcon } from "../ui/Icons";

interface ActiveDevice extends DevicePreset {
  key: string; // unique per card (same preset can be added twice)
  rotated: boolean;
  reloadToken: number;
}

let cardSeq = 0;
const makeCard = (preset: DevicePreset): ActiveDevice => ({
  ...preset,
  key: `${preset.id}-${cardSeq++}`,
  rotated: false,
  reloadToken: 0,
});

export default function ResponsiveViewer() {
  const [devices, setDevices] = useState<ActiveDevice[]>(() =>
    DEFAULT_ACTIVE.map(
      (id) => makeCard(DEVICE_PRESETS.find((p) => p.id === id)!),
    ),
  );
  const [addOpen, setAddOpen] = useState(false);
  const [syncScroll, setSyncScroll] = useState(true);
  const pageUrl = window.location.href;

  // key -> iframe element, used for scroll syncing across frames.
  const frames = useRef(new Map<string, HTMLIFrameElement>());
  const syncing = useRef(false);
  const syncRef = useRef(syncScroll);
  syncRef.current = syncScroll;

  const registerFrame = useCallback(
    (key: string) => (el: HTMLIFrameElement | null) => {
      if (el) frames.current.set(key, el);
      else frames.current.delete(key);
    },
    [],
  );

  // Same-origin scroll sync: mirror scroll *ratio* so different viewport
  // heights stay aligned. Cross-origin frames are silently skipped.
  const attachScrollSync = useCallback((sourceKey: string) => {
    const iframe = frames.current.get(sourceKey);
    const win = iframe?.contentWindow;
    if (!win) return;
    try {
      win.addEventListener(
        "scroll",
        () => {
          if (!syncRef.current || syncing.current) return;
          syncing.current = true;
          try {
            const doc = win.document.documentElement;
            const max = doc.scrollHeight - doc.clientHeight;
            const ratio = max > 0 ? win.scrollY / max : 0;
            frames.current.forEach((other, otherKey) => {
              if (otherKey === sourceKey) return;
              try {
                const ow = other.contentWindow;
                if (!ow) return;
                const od = ow.document.documentElement;
                const omax = od.scrollHeight - od.clientHeight;
                ow.scrollTo({ top: ratio * omax });
              } catch {
                /* cross-origin frame — skip */
              }
            });
          } finally {
            requestAnimationFrame(() => (syncing.current = false));
          }
        },
        { passive: true },
      );
    } catch {
      /* cross-origin frame — no sync */
    }
  }, []);

  const update = (key: string, fn: (d: ActiveDevice) => ActiveDevice) =>
    setDevices((ds) => ds.map((d) => (d.key === key ? fn(d) : d)));

  return (
    <div className="flex h-full flex-col">
      {/* Sub-header: active device tabs + Add dropdown */}
      <div className="relative flex flex-wrap items-center gap-1.5 border-b border-white/[0.06] px-3 py-2">
        {devices.map((d) => (
          <span
            key={d.key}
            className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] text-mist-400"
          >
            {d.name}
            <span className="font-code text-[10px] text-mist-500">
              {d.rotated ? `${d.height}×${d.width}` : `${d.width}×${d.height}`}
            </span>
            <button
              onClick={() =>
                setDevices((ds) => ds.filter((x) => x.key !== d.key))
              }
              className="text-mist-500 hover:text-mist-300"
            >
              <XIcon size={11} />
            </button>
          </span>
        ))}

        <button
          onClick={() => setAddOpen((o) => !o)}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] wdp-accent-text hover:bg-white/[0.05]"
        >
          <PlusIcon size={12} /> Add
        </button>

        <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-[11px] text-mist-500">
          <input
            type="checkbox"
            checked={syncScroll}
            onChange={(e) => setSyncScroll(e.target.checked)}
            className="accent-[var(--wdp-accent)]"
          />
          Sync scroll
        </label>

        {addOpen && (
          <div className="wdp-glass absolute left-3 top-full z-10 mt-1 flex w-56 flex-col rounded-tool p-1">
            {DEVICE_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setDevices((ds) => [...ds, makeCard(p)]);
                  setAddOpen(false);
                }}
                className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] text-mist-400 hover:bg-white/[0.06] hover:text-mist-300"
              >
                {p.name}
                <span className="font-code text-[10px] text-mist-500">
                  {p.width}×{p.height}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Canvas */}
      <div className="wdp-scroll flex flex-1 items-start gap-5 overflow-auto p-5">
        {devices.length === 0 && (
          <div className="m-auto text-[12px] text-mist-500">
            No devices — use <span className="wdp-accent-text">+ Add</span> to
            open a viewport.
          </div>
        )}
        {devices.map((d) => {
          const w = d.rotated ? d.height : d.width;
          const h = d.rotated ? d.width : d.height;
          const scale = Math.min(340 / w, 560 / h, 1);
          return (
            <div key={d.key} className="flex shrink-0 flex-col">
              {/* Device card header */}
              <div className="mb-2 flex items-center gap-2 text-[11px] text-mist-400">
                <span className="font-medium text-mist-300">{d.name}</span>
                <span className="font-code text-[10px] text-mist-500">
                  {w} × {h}
                </span>
                <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-code text-[9.5px] text-mist-500">
                  {Math.round(scale * 100)}%
                </span>
                <span className="ml-auto flex items-center gap-0.5">
                  <CardBtn
                    title="Rotate"
                    onClick={() =>
                      update(d.key, (x) => ({ ...x, rotated: !x.rotated }))
                    }
                  >
                    <RotateIcon size={12} />
                  </CardBtn>
                  <CardBtn
                    title="Reload"
                    onClick={() =>
                      update(d.key, (x) => ({
                        ...x,
                        reloadToken: x.reloadToken + 1,
                      }))
                    }
                  >
                    <RefreshIcon size={12} />
                  </CardBtn>
                  <CardBtn
                    title="Close"
                    onClick={() =>
                      setDevices((ds) => ds.filter((x) => x.key !== d.key))
                    }
                  >
                    <XIcon size={12} />
                  </CardBtn>
                </span>
              </div>

              {/* Scaled viewport */}
              <div
                className="overflow-hidden rounded-tool border border-white/[0.1] bg-white shadow-2xl"
                style={{ width: w * scale, height: h * scale }}
              >
                <iframe
                  key={d.reloadToken}
                  ref={registerFrame(d.key)}
                  src={pageUrl}
                  title={d.name}
                  width={w}
                  height={h}
                  onLoad={() => attachScrollSync(d.key)}
                  style={{
                    width: w,
                    height: h,
                    border: "0",
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CardBtn({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="flex h-6 w-6 items-center justify-center rounded-md text-mist-500 hover:bg-white/[0.06] hover:text-mist-300"
    >
      {children}
    </button>
  );
}
