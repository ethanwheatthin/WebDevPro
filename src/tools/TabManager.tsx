import { useCallback, useEffect, useMemo, useState } from "react";
import { bg, type TabInfo } from "../lib/messaging";
import { Btn, Empty, Select, TextInput } from "../ui/kit";

type Sort = "window" | "title" | "domain";

function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export default function TabManager() {
  const [tabs, setTabs] = useState<TabInfo[]>([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<Sort>("window");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setTabs(await bg<TabInfo[]>({ type: "WDP_TABS_QUERY" }));
      setError(null);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = setInterval(load, 4000); // keep the list live
    return () => clearInterval(timer);
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let list = tabs.filter(
      (t) => !q || t.title.toLowerCase().includes(q) || t.url.toLowerCase().includes(q),
    );
    if (sort === "title") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "domain")
      list = [...list].sort((a, b) => domainOf(a.url).localeCompare(domainOf(b.url)));
    return list;
  }, [tabs, search, sort]);

  const act = async (msg: Record<string, unknown>) => {
    try {
      await bg(msg);
      await load();
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  };

  const dupes = useMemo(() => {
    const seen = new Map<string, number>();
    tabs.forEach((t) => seen.set(t.url, (seen.get(t.url) ?? 0) + 1));
    return tabs.filter((t) => (seen.get(t.url) ?? 0) > 1 && !t.active);
  }, [tabs]);

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <TextInput
          placeholder={`Search ${tabs.length} tabs…`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
          <option value="window">By window</option>
          <option value="title">By title</option>
          <option value="domain">By domain</option>
        </Select>
      </div>

      {dupes.length > 0 && (
        <Btn variant="danger" onClick={() => act({ type: "WDP_TAB_CLOSE", tabIds: dupes.map((d) => d.id) })}>
          Close {dupes.length} duplicate tab{dupes.length === 1 ? "" : "s"}
        </Btn>
      )}
      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {filtered.length === 0 ? (
        <Empty>No tabs match.</Empty>
      ) : (
        <div className="wdp-scroll max-h-[380px] overflow-auto rounded-tool border border-white/[0.06]">
          {filtered.map((t) => (
            <div
              key={t.id}
              className={`flex items-center gap-2 border-b border-white/[0.04] px-2.5 py-1.5 ${
                t.active ? "bg-white/[0.05]" : ""
              }`}
            >
              {t.favIconUrl ? (
                <img src={t.favIconUrl} alt="" className="h-4 w-4 shrink-0 rounded-sm" />
              ) : (
                <span className="h-4 w-4 shrink-0 rounded-sm bg-white/[0.08]" />
              )}
              <button
                onClick={() => act({ type: "WDP_TAB_ACTIVATE", tabId: t.id })}
                className="min-w-0 flex-1 text-left"
                title={t.url}
              >
                <p className="truncate text-[11.5px] text-mist-300">{t.title || "(untitled)"}</p>
                <p className="truncate font-code text-[9.5px] text-mist-500">{domainOf(t.url)}</p>
              </button>
              {t.audible && (
                <button
                  onClick={() => act({ type: "WDP_TAB_MUTE", tabId: t.id, muted: !t.mutedInfo?.muted })}
                  className="shrink-0 text-[11px]"
                  title={t.mutedInfo?.muted ? "Unmute" : "Mute"}
                >
                  {t.mutedInfo?.muted ? "🔇" : "🔊"}
                </button>
              )}
              <button
                onClick={() => act({ type: "WDP_TAB_DUPLICATE", tabId: t.id })}
                className="shrink-0 text-[10px] text-mist-500 hover:text-mist-300"
                title="Duplicate"
              >
                ⧉
              </button>
              <button
                onClick={() => act({ type: "WDP_TAB_CLOSE", tabIds: [t.id] })}
                className="shrink-0 text-[10px] text-mist-500 hover:text-rose-300"
                title="Close"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
