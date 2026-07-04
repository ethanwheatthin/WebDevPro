import { useMemo, useState, type ReactNode } from "react";
import { HOST_ID } from "../content/index";
import { downloadBlob, downloadText, fetchAsBlob, filenameFromUrl } from "../lib/download";
import { Btn, Empty, TextInput, useCopy } from "../ui/kit";
import { CopyIcon, DownloadIcon, ExternalIcon, RefreshIcon } from "../ui/Icons";

type ImgKind = "img" | "background" | "svg" | "srcset" | "link" | "meta";
type Category = "image" | "favicon" | "og";
type SizeBucket = "small" | "medium" | "large" | "unknown";

interface FoundImage {
  key: string;
  url: string; // data: URL for inline SVGs
  kind: ImgKind;
  category: Category;
  alt: string;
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
  const add = (url: string, kind: ImgKind, category: Category, alt = "", w = 0, h = 0) => {
    if (!url || url.startsWith("about:") || seen.has(url)) return;
    seen.set(url, {
      key: url,
      url,
      kind,
      category,
      alt,
      width: w,
      height: h,
      name: filenameFromUrl(url, kind === "svg" ? "inline.svg" : "image"),
      ext: extOf(url),
    });
  };
  const abs = (u: string) => {
    try {
      return new URL(u, location.href).href;
    } catch {
      return "";
    }
  };

  // Favicons and OG/social images first so they keep their category even if
  // the same URL also appears in an <img>.
  document.querySelectorAll<HTMLLinkElement>("link[rel~='icon'], link[rel='apple-touch-icon'], link[rel='apple-touch-icon-precomposed'], link[rel='mask-icon'], link[rel='shortcut']").forEach((l) => {
    if (l.href) add(l.href, "link", "favicon");
  });
  if (![...seen.values()].some((i) => i.category === "favicon")) {
    add(abs("/favicon.ico"), "link", "favicon");
  }
  document
    .querySelectorAll<HTMLMetaElement>(
      "meta[property='og:image'], meta[property='og:image:secure_url'], meta[name='twitter:image'], meta[name='twitter:image:src'], meta[itemprop='image']",
    )
    .forEach((m) => {
      if (m.content) add(abs(m.content), "meta", "og");
    });

  // <img> + srcset + <picture> sources
  document.querySelectorAll("img").forEach((img) => {
    if (host?.contains(img)) return;
    add(img.currentSrc || img.src, "img", "image", img.alt, img.naturalWidth, img.naturalHeight);
    img.srcset.split(",").forEach((part) => {
      const u = part.trim().split(/\s+/)[0];
      if (u) add(abs(u), "srcset", "image", img.alt);
    });
  });
  document.querySelectorAll("picture source").forEach((s) => {
    (s as HTMLSourceElement).srcset.split(",").forEach((part) => {
      const u = part.trim().split(/\s+/)[0];
      if (u) add(abs(u), "srcset", "image");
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
      const u = abs(m[1]);
      if (u) add(u, "background", "image");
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
        category: "image",
        alt: svg.getAttribute("aria-label") ?? "",
        width: Math.round(r.width),
        height: Math.round(r.height),
        name: `inline-${i + 1}.svg`,
        ext: "svg",
      });
  });

  return Array.from(seen.values());
}

function bucketOf(w: number, h: number): SizeBucket {
  const d = Math.max(w, h);
  if (d <= 0) return "unknown";
  if (d < 128) return "small";
  if (d < 1024) return "medium";
  return "large";
}

const CATEGORY_LABEL: Record<Category, string> = {
  image: "Image",
  favicon: "Favicon",
  og: "OG",
};

const BADGE_TONE: Record<Category, string> = {
  image: "wdp-active-tool",
  favicon: "bg-amber-500/20 text-amber-300",
  og: "bg-violet-500/20 text-violet-300",
};

function Chip({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
        active
          ? "wdp-active-tool"
          : "bg-white/[0.05] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300"
      }`}
    >
      {children}
      {count !== undefined && (
        <span
          className={`rounded-full px-1.5 text-[9.5px] leading-4 ${
            active ? "bg-black/25" : "bg-white/[0.07] text-mist-500"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export default function ExtractImages() {
  const [scanToken, setScanToken] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [size, setSize] = useState<SizeBucket | "all">("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  // Dimensions measured as previews load — srcset/background/link images have
  // no natural size at collection time.
  const [dims, setDims] = useState<Record<string, { w: number; h: number }>>({});
  const images = useMemo(collectImages, [scanToken]);
  const [copied, copy] = useCopy();

  const sized = useMemo(
    () =>
      images.map((im) => {
        const d = dims[im.key];
        const width = im.width || d?.w || 0;
        const height = im.height || d?.h || 0;
        return { ...im, width, height, bucket: bucketOf(width, height) };
      }),
    [images, dims],
  );

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sized;
    return sized.filter(
      (im) =>
        im.url.toLowerCase().includes(q) ||
        im.alt.toLowerCase().includes(q) ||
        im.name.toLowerCase().includes(q),
    );
  }, [sized, query]);

  const catCounts = useMemo(() => {
    const c: Record<Category, number> = { image: 0, favicon: 0, og: 0 };
    searched.forEach((im) => c[im.category]++);
    return c;
  }, [searched]);

  const inCategory = useMemo(
    () => searched.filter((im) => category === "all" || im.category === category),
    [searched, category],
  );

  const sizeCounts = useMemo(() => {
    const c: Record<SizeBucket, number> = { small: 0, medium: 0, large: 0, unknown: 0 };
    inCategory.forEach((im) => c[im.bucket]++);
    return c;
  }, [inCategory]);

  const filtered = useMemo(
    () => inCategory.filter((im) => size === "all" || im.bucket === size),
    [inCategory, size],
  );

  const toggle = (key: string) =>
    setSelected((s) => {
      const next = new Set(s);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const allSelected = filtered.length > 0 && filtered.every((i) => selected.has(i.key));

  const onPreviewLoad = (key: string, img: HTMLImageElement) => {
    if (!img.naturalWidth) return;
    setDims((d) =>
      d[key] ? d : { ...d, [key]: { w: img.naturalWidth, h: img.naturalHeight } },
    );
  };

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
        <TextInput
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by URL or alt text…"
        />
        <Btn onClick={() => setScanToken((t) => t + 1)} title="Rescan the page">
          <RefreshIcon size={13} />
        </Btn>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Chip active={category === "all"} onClick={() => setCategory("all")} count={searched.length}>
          All
        </Chip>
        {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
          <Chip key={c} active={category === c} onClick={() => setCategory(c)} count={catCounts[c]}>
            {CATEGORY_LABEL[c]}
          </Chip>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Chip active={size === "all"} onClick={() => setSize("all")} count={inCategory.length}>
          All sizes
        </Chip>
        <Chip active={size === "small"} onClick={() => setSize("small")} count={sizeCounts.small}>
          Small
        </Chip>
        <Chip active={size === "medium"} onClick={() => setSize("medium")} count={sizeCounts.medium}>
          Medium
        </Chip>
        <Chip active={size === "large"} onClick={() => setSize("large")} count={sizeCounts.large}>
          Large
        </Chip>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-500">
          {filtered.length} image{filtered.length === 1 ? "" : "s"}
        </span>
        <button
          onClick={() =>
            setSelected(allSelected ? new Set() : new Set(filtered.map((i) => i.key)))
          }
          className="ml-auto text-[11px] font-medium text-mist-400 hover:text-mist-300"
        >
          {allSelected ? "Deselect all" : "Select all"}
        </button>
        <Btn
          variant="primary"
          onClick={downloadSelected}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-1.5"
        >
          <DownloadIcon size={12} />
          Download {selected.size > 0 ? `(${selected.size})` : "all"}
        </Btn>
      </div>

      {filtered.length === 0 ? (
        <Empty>No images match this filter.</Empty>
      ) : (
        <div className="grid grid-cols-2 gap-2">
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
                className="relative block h-28 w-full bg-[conic-gradient(#1a2030_25%,#10141d_0_50%,#1a2030_0_75%,#10141d_0)] bg-[length:14px_14px]"
              >
                <img
                  src={im.url}
                  alt={im.alt || im.name}
                  loading="lazy"
                  onLoad={(e) => onPreviewLoad(im.key, e.currentTarget)}
                  className="h-full w-full object-contain"
                />
                <span
                  className={`absolute left-1 top-1 rounded px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide ${BADGE_TONE[im.category]}`}
                >
                  {CATEGORY_LABEL[im.category]}
                </span>
                {im.width > 0 && (
                  <span className="absolute right-1 top-1 rounded bg-black/50 px-1.5 py-0.5 font-code text-[8.5px] text-mist-300">
                    {im.width}×{im.height}
                  </span>
                )}
              </button>
              <div className="flex items-center gap-1 bg-white/[0.03] px-1.5 py-1">
                <span
                  className="min-w-0 flex-1 truncate font-code text-[9px] text-mist-500"
                  title={im.alt || im.name}
                >
                  {im.name}
                </span>
                <button
                  onClick={() => copy(im.key, im.url)}
                  title="Copy URL"
                  className="shrink-0 rounded p-0.5 text-mist-500 hover:text-mist-300"
                >
                  {copied === im.key ? (
                    <span className="text-[8.5px]">✓</span>
                  ) : (
                    <CopyIcon size={11} />
                  )}
                </button>
                <button
                  onClick={() => window.open(im.url, "_blank")}
                  title="Open in new tab"
                  className="shrink-0 rounded p-0.5 text-mist-500 hover:text-mist-300"
                >
                  <ExternalIcon size={11} />
                </button>
                <button
                  onClick={() => downloadOne(im)}
                  title="Download"
                  className="shrink-0 rounded p-0.5 text-mist-500 hover:text-mist-300"
                >
                  {busy === im.key ? (
                    <span className="text-[8.5px]">…</span>
                  ) : (
                    <DownloadIcon size={11} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Btn
        onClick={() =>
          downloadText(
            JSON.stringify(
              filtered.map(({ url, kind, category, width, height }) => ({
                url,
                kind,
                category,
                width,
                height,
              })),
              null,
              2,
            ),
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
