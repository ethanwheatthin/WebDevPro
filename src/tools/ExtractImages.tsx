import { useMemo, useState } from "react";
import { HOST_ID } from "../content/index";
import { downloadBlob, downloadText, fetchAsBlob, filenameFromUrl } from "../lib/download";
import { Btn, Empty, Hint, Select } from "../ui/kit";

type ImgKind = "img" | "background" | "svg" | "srcset";

interface FoundImage {
  key: string;
  url: string; // data: URL for inline SVGs
  kind: ImgKind;
  width: number;
  height: number;
  name: string;
  ext: string;
}

function extOf(url: string): string {
  if (url.startsWith("data:image/svg")) return "svg";
  const m = /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec(url);
  return m ? m[1].toLowerCase() : "";
}

function collectImages(): FoundImage[] {
  const host = document.getElementById(HOST_ID);
  const seen = new Map<string, FoundImage>();
  const add = (url: string, kind: ImgKind, w = 0, h = 0) => {
    if (!url || url.startsWith("about:") || seen.has(url)) return;
    seen.set(url, {
      key: url,
      url,
      kind,
      width: w,
      height: h,
      name: filenameFromUrl(url, kind === "svg" ? "inline.svg" : "image"),
      ext: extOf(url),
    });
  };

  // <img> + srcset + <picture> sources
  document.querySelectorAll("img").forEach((img) => {
    if (host?.contains(img)) return;
    add(img.currentSrc || img.src, "img", img.naturalWidth, img.naturalHeight);
    img.srcset.split(",").forEach((part) => {
      const u = part.trim().split(/\s+/)[0];
      if (u) add(new URL(u, location.href).href, "srcset");
    });
  });
  document.querySelectorAll("picture source").forEach((s) => {
    (s as HTMLSourceElement).srcset.split(",").forEach((part) => {
      const u = part.trim().split(/\s+/)[0];
      if (u) add(new URL(u, location.href).href, "srcset");
    });
  });

  // CSS background images
  const els = document.querySelectorAll("body *");
  const limit = Math.min(els.length, 5000);
  for (let i = 0; i < limit; i++) {
    const el = els[i];
    if (host && (el === host || host.contains(el))) continue;
    const bg = getComputedStyle(el).backgroundImage;
    if (!bg || bg === "none") continue;
    for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      try {
        add(new URL(m[1], location.href).href, "background");
      } catch {
        /* malformed url() */
      }
    }
  }

  // Inline SVGs → data URLs
  document.querySelectorAll("svg").forEach((svg, i) => {
    if (host?.contains(svg)) return;
    const r = svg.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return;
    const markup = new XMLSerializer().serializeToString(svg);
    const url = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(markup)));
    if (!seen.has(url))
      seen.set(url, {
        key: `svg-${i}`,
        url,
        kind: "svg",
        width: Math.round(r.width),
        height: Math.round(r.height),
        name: `inline-${i + 1}.svg`,
        ext: "svg",
      });
  });

  return Array.from(seen.values());
}

export default function ExtractImages() {
  const [scanToken, setScanToken] = useState(0);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const images = useMemo(collectImages, [scanToken]);

  const filtered = useMemo(
    () =>
      images.filter((im) => {
        if (filter === "all") return true;
        if (filter === "svg") return im.ext === "svg" || im.kind === "svg";
        if (filter === "jpg") return im.ext === "jpg" || im.ext === "jpeg";
        return im.ext === filter;
      }),
    [images, filter],
  );

  const toggle = (key: string) =>
    setSelected((s) => {
      const next = new Set(s);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const allSelected = filtered.length > 0 && filtered.every((i) => selected.has(i.key));

  const downloadOne = async (im: FoundImage) => {
    setBusy(im.key);
    try {
      if (im.url.startsWith("data:")) {
        const res = await fetch(im.url);
        downloadBlob(await res.blob(), im.name);
      } else {
        downloadBlob(await fetchAsBlob(im.url), im.name);
      }
    } catch {
      /* leave the grid usable if one image fails */
    } finally {
      setBusy(null);
    }
  };

  const downloadSelected = async () => {
    const list = filtered.filter((i) => selected.has(i.key));
    for (const im of list.length ? list : filtered) {
      await downloadOne(im);
      await new Promise((r) => setTimeout(r, 250)); // let Chrome breathe
    }
  };

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <Select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All types ({images.length})</option>
          <option value="png">PNG</option>
          <option value="jpg">JPG</option>
          <option value="webp">WebP</option>
          <option value="svg">SVG</option>
          <option value="gif">GIF</option>
        </Select>
        <Btn
          onClick={() =>
            setSelected(allSelected ? new Set() : new Set(filtered.map((i) => i.key)))
          }
        >
          {allSelected ? "Deselect all" : "Select all"}
        </Btn>
        <Btn variant="primary" onClick={downloadSelected} disabled={filtered.length === 0}>
          Download {selected.size > 0 ? `(${selected.size})` : "all"}
        </Btn>
        <Btn className="ml-auto" onClick={() => setScanToken((t) => t + 1)}>
          Rescan
        </Btn>
      </div>
      <Hint>
        Found {images.length} images across &lt;img&gt;, srcset, CSS backgrounds and
        inline SVG.
      </Hint>

      {filtered.length === 0 ? (
        <Empty>No images found for this filter.</Empty>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {filtered.map((im) => (
            <div
              key={im.key}
              className={`group overflow-hidden rounded-tool border text-left transition-colors ${
                selected.has(im.key)
                  ? "border-[var(--wdp-accent)]"
                  : "border-white/[0.08]"
              }`}
            >
              <button
                onClick={() => toggle(im.key)}
                title={`${im.name} — click to ${selected.has(im.key) ? "deselect" : "select"}`}
                className="block h-20 w-full bg-[conic-gradient(#1a2030_25%,#10141d_0_50%,#1a2030_0_75%,#10141d_0)] bg-[length:14px_14px]"
              >
                <img
                  src={im.url}
                  alt={im.name}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </button>
              <div className="flex items-center gap-1 bg-white/[0.03] px-1.5 py-1">
                <span className="min-w-0 flex-1 truncate font-code text-[9px] text-mist-500">
                  {im.width > 0 ? `${im.width}×${im.height} ` : ""}
                  {im.name}
                </span>
                <button
                  onClick={() => downloadOne(im)}
                  className="shrink-0 rounded px-1 text-[9px] text-mist-500 hover:text-mist-300"
                >
                  {busy === im.key ? "…" : "save"}
                </button>
                <button
                  onClick={() => window.open(im.url, "_blank")}
                  className="shrink-0 rounded px-1 text-[9px] text-mist-500 hover:text-mist-300"
                >
                  open
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Btn
        onClick={() =>
          downloadText(
            JSON.stringify(filtered.map(({ url, kind, width, height }) => ({ url, kind, width, height })), null, 2),
            "images.json",
            "application/json",
          )
        }
      >
        Export URL list (JSON)
      </Btn>
    </div>
  );
}
