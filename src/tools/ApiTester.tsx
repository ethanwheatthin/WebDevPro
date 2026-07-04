import { useEffect, useState } from "react";
import { bgFetch, type BgFetchResult } from "../lib/messaging";
import { Btn, Section, Select, Spinner, TextArea, TextInput, useCopy } from "../ui/kit";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

interface HeaderRow {
  key: string;
  value: string;
}

interface HistoryEntry {
  method: string;
  url: string;
}

function tryPretty(body: string): string {
  try {
    return JSON.stringify(JSON.parse(body), null, 2);
  } catch {
    return body;
  }
}

export default function ApiTester() {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("");
  const [headers, setHeaders] = useState<HeaderRow[]>([{ key: "", value: "" }]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<BgFetchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHeaders, setShowHeaders] = useState(false);
  const [copied, copy] = useCopy();

  useEffect(() => {
    chrome.storage?.session?.get("wdp-api-history").then((r) => {
      if (Array.isArray(r?.["wdp-api-history"])) setHistory(r["wdp-api-history"]);
    }).catch(() => {});
  }, []);

  const send = async () => {
    if (!url) return;
    setBusy(true);
    setError(null);
    setRes(null);
    try {
      const h: Record<string, string> = {};
      headers.forEach((r) => r.key.trim() && (h[r.key.trim()] = r.value));
      const hasBody = !["GET", "HEAD", "OPTIONS"].includes(method) && body.trim();
      if (hasBody && !Object.keys(h).some((k) => k.toLowerCase() === "content-type")) {
        h["Content-Type"] = "application/json";
      }
      const result = await bgFetch(
        url,
        { method, headers: h, body: hasBody ? body : undefined },
        { timeoutMs: 30_000 },
      );
      setRes(result);
      const entry = { method, url };
      const next = [entry, ...history.filter((e) => e.url !== url || e.method !== method)].slice(0, 20);
      setHistory(next);
      chrome.storage?.session?.set({ "wdp-api-history": next }).catch(() => {});
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  const setHeader = (i: number, patch: Partial<HeaderRow>) =>
    setHeaders((hs) => {
      const next = hs.map((h, j) => (j === i ? { ...h, ...patch } : h));
      if (next[next.length - 1].key) next.push({ key: "", value: "" });
      return next;
    });

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex gap-2">
        <Select value={method} onChange={(e) => setMethod(e.target.value)}>
          {METHODS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </Select>
        <TextInput
          placeholder="https://api.example.com/endpoint"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          className="flex-1 font-code"
        />
        <Btn variant="primary" onClick={send} disabled={busy || !url}>
          {busy ? <Spinner /> : "Send"}
        </Btn>
      </div>

      <Section
        title="Headers"
        right={
          <button
            onClick={() => setShowHeaders((s) => !s)}
            className="text-[10px] text-mist-500 hover:text-mist-300"
          >
            {showHeaders ? "hide" : "show"}
          </button>
        }
      >
        {showHeaders && (
          <div className="flex flex-col gap-1.5">
            {headers.map((h, i) => (
              <div key={i} className="flex gap-1.5">
                <TextInput
                  placeholder="Header"
                  value={h.key}
                  onChange={(e) => setHeader(i, { key: e.target.value })}
                  className="flex-1 font-code"
                />
                <TextInput
                  placeholder="Value"
                  value={h.value}
                  onChange={(e) => setHeader(i, { value: e.target.value })}
                  className="flex-[2] font-code"
                />
              </div>
            ))}
          </div>
        )}
      </Section>

      {!["GET", "HEAD", "OPTIONS"].includes(method) && (
        <TextArea
          placeholder='{"body": "json"}'
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      )}

      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {res && (
        <Section
          title={`Response — ${res.status} ${res.statusText} · ${res.timeMs}ms`}
          right={
            <Btn onClick={() => copy("body", res.body)}>
              {copied === "body" ? "copied!" : "Copy body"}
            </Btn>
          }
        >
          <details className="mb-1.5">
            <summary className="cursor-pointer text-[10.5px] text-mist-500">
              {Object.keys(res.headers).length} response headers
            </summary>
            <div className="mt-1 rounded-tool border border-white/[0.06] p-2 font-code text-[10px] text-mist-500">
              {Object.entries(res.headers).map(([k, v]) => (
                <p key={k} className="break-all">
                  <span className="text-mist-400">{k}:</span> {v}
                </p>
              ))}
            </div>
          </details>
          <pre className="wdp-scroll max-h-64 overflow-auto rounded-tool border border-white/[0.06] bg-white/[0.02] p-3 font-code text-[10.5px] leading-relaxed text-mist-300">
            {tryPretty(res.body) || "(empty body)"}
          </pre>
        </Section>
      )}

      {history.length > 0 && !res && (
        <Section title="History">
          <div className="flex flex-col gap-1">
            {history.map((h, i) => (
              <button
                key={i}
                onClick={() => {
                  setMethod(h.method);
                  setUrl(h.url);
                }}
                className="flex items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-white/[0.05]"
              >
                <span className="w-14 shrink-0 font-code text-[10px] font-bold wdp-accent-text">
                  {h.method}
                </span>
                <span className="truncate font-code text-[10.5px] text-mist-500">{h.url}</span>
              </button>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
