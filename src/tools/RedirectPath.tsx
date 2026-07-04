import { useState } from "react";
import { bgFetch, type BgFetchResult } from "../lib/messaging";
import { Btn, Empty, Hint, Row, Section, Spinner, TextInput } from "../ui/kit";

interface Step {
  url: string;
  status: number;
  note?: string;
}

export default function RedirectPath() {
  const [url, setUrl] = useState(location.href);
  const [busy, setBusy] = useState(false);
  const [steps, setSteps] = useState<Step[] | null>(null);
  const [finalRes, setFinalRes] = useState<BgFetchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const trace = async () => {
    setBusy(true);
    setError(null);
    setSteps(null);
    setFinalRes(null);
    try {
      const res = await bgFetch(url, { method: "GET" }, { bodyType: "none", timeoutMs: 20_000 });
      const chain: Step[] = [];
      if (res.redirected && res.url !== url) {
        chain.push({ url, status: 301, note: "redirected (intermediate hops are opaque to extensions)" });
        chain.push({ url: res.url, status: res.status });
      } else {
        chain.push({ url: res.url, status: res.status });
      }
      setSteps(chain);
      setFinalRes(res);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  const interestingHeaders = [
    "content-type", "server", "cache-control", "location",
    "x-powered-by", "strict-transport-security", "content-security-policy",
  ];

  return (
    <div className="flex flex-col gap-4 p-4">
      <Section title="URL to trace">
        <div className="flex gap-2">
          <TextInput
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && trace()}
            className="flex-1 font-code"
          />
          <Btn variant="primary" onClick={trace} disabled={busy || !url}>
            {busy ? <Spinner /> : "Trace"}
          </Btn>
        </div>
      </Section>

      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {steps && (
        <Section title="Redirect chain">
          <div className="flex flex-col">
            {steps.map((s, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                    style={{ background: "var(--wdp-accent-soft)", color: "var(--wdp-accent)" }}
                  >
                    {i + 1}
                  </span>
                  {i < steps.length - 1 && <span className="my-0.5 h-6 w-px bg-white/15" />}
                </div>
                <div className="min-w-0 pb-3">
                  <p className="break-all font-code text-[11px] text-mist-300">{s.url}</p>
                  <p className="text-[10.5px] text-mist-500">
                    HTTP {s.status}
                    {s.note ? ` — ${s.note}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {steps.length === 1 && <Hint>No redirects — the URL resolves directly.</Hint>}
        </Section>
      )}

      {finalRes && (
        <Section title={`Final response (${finalRes.timeMs}ms)`}>
          <div className="rounded-tool border border-white/[0.06] px-3 py-1">
            <Row label="Status" value={`${finalRes.status} ${finalRes.statusText}`} />
            {interestingHeaders
              .filter((h) => finalRes.headers[h])
              .map((h) => (
                <Row key={h} label={h} value={finalRes.headers[h].slice(0, 120)} />
              ))}
          </div>
        </Section>
      )}

      {!steps && !busy && !error && (
        <Empty>Follows the redirect chain and shows the final response headers.</Empty>
      )}
    </div>
  );
}
