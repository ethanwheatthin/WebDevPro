import { useRef, useState } from "react";
import { bgFetch } from "../lib/messaging";
import { Btn, Empty, Hint, Select } from "../ui/kit";

interface LinkResult {
  url: string;
  status: number | null; // null = network error / timeout
  timeMs: number;
  el: HTMLAnchorElement;
}

type Filter = "all" | "broken" | "redirects" | "ok";

export default function BrokenLinkChecker() {
  const [results, setResults] = useState<LinkResult[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const cancelRef = useRef(false);

  const scan = async () => {
    cancelRef.current = false;
    const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>("a[href]"));
    const byUrl = new Map<string, HTMLAnchorElement>();
    for (const a of anchors) {
      const href = a.href;
      if (!/^https?:/.test(href)) continue;
      if (!byUrl.has(href)) byUrl.set(href, a);
    }
    const urls = Array.from(byUrl.keys()).slice(0, 300);
    setResults([]);
    setProgress({ done: 0, total: urls.length });

    const out: LinkResult[] = [];
    const CONCURRENCY = 6;
    let index = 0;
    const worker = async () => {
      while (index < urls.length && !cancelRef.current) {
        const url = urls[index++];
        let status: number | null = null;
        let timeMs = 0;
        try {
          // HEAD first; some servers reject it, so retry with GET.
          let res = await bgFetch(url, { method: "HEAD" }, { bodyType: "none", timeoutMs: 12_000 });
          if (res.status === 405 || res.status === 501) {
            res = await bgFetch(url, { method: "GET" }, { bodyType: "none", timeoutMs: 12_000 });
          }
          status = res.status;
          timeMs = res.timeMs;
        } catch {
          status = null;
        }
        out.push({ url, status, timeMs, el: byUrl.get(url)! });
        setResults([...out]);
        setProgress({ done: out.length, total: urls.length });
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    setProgress(null);
  };

  const highlight = (r: LinkResult) => {
    if (!r.el.isConnected) return;
    r.el.style.outline = "3px solid #f43f5e";
    r.el.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => (r.el.style.outline = ""), 2500);
  };

  const isBroken = (r: LinkResult) => r.status === null || r.status >= 400;
  const filtered = results.filter((r) => {
    if (filter === "broken") return isBroken(r);
    if (filter === "redirects") return r.status !== null && r.status >= 300 && r.status < 400;
    if (filter === "ok") return r.status !== null && r.status < 300;
    return true;
  });
  const brokenCount = results.filter(isBroken).length;

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <Btn variant="primary" onClick={scan} disabled={progress !== null}>
          {progress ? `Checking ${progress.done}/${progress.total}…` : "Scan links"}
        </Btn>
        {progress && (
          <Btn variant="danger" onClick={() => (cancelRef.current = true)}>
            Stop
          </Btn>
        )}
        <Select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} className="ml-auto">
          <option value="all">All ({results.length})</option>
          <option value="broken">Broken ({brokenCount})</option>
          <option value="redirects">Redirects</option>
          <option value="ok">OK</option>
        </Select>
      </div>

      {progress && (
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${(progress.done / Math.max(progress.total, 1)) * 100}%`,
              background: "var(--wdp-accent)",
            }}
          />
        </div>
      )}

      {results.length === 0 && !progress && (
        <Empty>Checks every http(s) link on the page (up to 300 unique URLs).</Empty>
      )}

      {filtered.length > 0 && (
        <div className="wdp-scroll max-h-96 overflow-auto rounded-tool border border-white/[0.06]">
          {filtered
            .slice()
            .sort((a, b) => (isBroken(b) ? 1 : 0) - (isBroken(a) ? 1 : 0))
            .map((r, i) => (
              <button
                key={i}
                onClick={() => highlight(r)}
                title="Click to locate the link on the page"
                className="flex w-full items-center gap-2 border-b border-white/[0.04] px-2.5 py-1.5 text-left hover:bg-white/[0.04]"
              >
                <span
                  className={`w-10 shrink-0 rounded px-1 text-center font-code text-[10px] font-bold ${
                    isBroken(r)
                      ? "bg-rose-500/20 text-rose-300"
                      : r.status! >= 300
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-emerald-500/15 text-emerald-300"
                  }`}
                >
                  {r.status ?? "ERR"}
                </span>
                <span className="min-w-0 flex-1 truncate font-code text-[10.5px] text-mist-400">
                  {r.url}
                </span>
                <span className="shrink-0 font-code text-[9.5px] text-mist-500">
                  {r.timeMs > 0 ? `${r.timeMs}ms` : ""}
                </span>
              </button>
            ))}
        </div>
      )}
      {results.length > 0 && !progress && (
        <Hint>
          {brokenCount === 0
            ? "✓ No broken links found."
            : `${brokenCount} broken link${brokenCount === 1 ? "" : "s"} — click a row to locate it on the page.`}
        </Hint>
      )}
    </div>
  );
}
