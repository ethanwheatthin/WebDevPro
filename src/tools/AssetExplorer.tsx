import { useMemo, useState } from "react";

interface AssetInfo {
  src: string;
  name: string;
  width: number;
  height: number;
}

function collectImages(): AssetInfo[] {
  const seen = new Set<string>();
  const out: AssetInfo[] = [];
  document.querySelectorAll("img").forEach((img) => {
    const src = img.currentSrc || img.src;
    if (!src || seen.has(src)) return;
    seen.add(src);
    out.push({
      src,
      name: src.split("/").pop()?.split("?")[0] || src,
      width: img.naturalWidth,
      height: img.naturalHeight,
    });
  });
  return out;
}

export default function AssetExplorer() {
  const [scanToken, setScanToken] = useState(0);
  const assets = useMemo(collectImages, [scanToken]);

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] text-mist-500">
          {assets.length} image{assets.length === 1 ? "" : "s"} on this page.
        </p>
        <button
          onClick={() => setScanToken((t) => t + 1)}
          className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-[11px] text-mist-400 hover:bg-white/[0.08] hover:text-mist-300"
        >
          Rescan
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {assets.map((a) => (
          <a
            key={a.src}
            href={a.src}
            target="_blank"
            rel="noreferrer"
            title={`${a.name} — open in new tab`}
            className="group overflow-hidden rounded-tool border border-white/[0.08] bg-white/[0.03]"
          >
            <span
              className="block h-24 w-full bg-ink-950"
              style={{
                backgroundImage: `url("${a.src}")`,
                backgroundSize: "contain",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            />
            <span className="block truncate px-2 py-1.5 font-code text-[9.5px] text-mist-500 group-hover:text-mist-300">
              {a.name}
              <span className="ml-1 text-mist-500/70">
                {a.width}×{a.height}
              </span>
            </span>
          </a>
        ))}
      </div>
      {assets.length === 0 && (
        <p className="py-8 text-center text-[12px] text-mist-500">
          No images found on this page.
        </p>
      )}
    </div>
  );
}
