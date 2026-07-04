import { useState } from "react";
import { bgFetch } from "../lib/messaging";
import { Btn, Empty, Hint, Section, Select, Spinner } from "../ui/kit";

interface Report {
  score: number;
  metrics: { label: string; value: string; score: number | null }[];
  opportunities: { title: string; savings: string }[];
}

function parseReport(json: any): Report {
  const lh = json.lighthouseResult;
  const audits = lh.audits;
  const metric = (id: string, label: string) => ({
    label,
    value: audits[id]?.displayValue ?? "—",
    score: audits[id]?.score ?? null,
  });
  const opportunities = Object.values<any>(audits)
    .filter(
      (a) =>
        a?.details?.type === "opportunity" &&
        typeof a.details.overallSavingsMs === "number" &&
        a.details.overallSavingsMs > 100,
    )
    .sort((a, b) => b.details.overallSavingsMs - a.details.overallSavingsMs)
    .slice(0, 8)
    .map((a) => ({
      title: a.title as string,
      savings: `${Math.round(a.details.overallSavingsMs)} ms`,
    }));
  return {
    score: Math.round((lh.categories.performance?.score ?? 0) * 100),
    metrics: [
      metric("first-contentful-paint", "First Contentful Paint"),
      metric("largest-contentful-paint", "Largest Contentful Paint"),
      metric("total-blocking-time", "Total Blocking Time"),
      metric("cumulative-layout-shift", "Cumulative Layout Shift"),
      metric("speed-index", "Speed Index"),
      metric("interactive", "Time to Interactive"),
    ],
    opportunities,
  };
}

const scoreColor = (s: number | null) =>
  s === null ? "#8b94a7" : s >= 0.9 ? "#34d399" : s >= 0.5 ? "#fbbf24" : "#f43f5e";

export default function PageSpeedInsights() {
  const [strategy, setStrategy] = useState<"mobile" | "desktop">("mobile");
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    setError(null);
    setReport(null);
    try {
      const api = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(location.href)}&strategy=${strategy}&category=performance`;
      const res = await bgFetch(api, undefined, { timeoutMs: 90_000 });
      if (res.status !== 200) throw new Error(`API returned HTTP ${res.status}`);
      setReport(parseReport(JSON.parse(res.body)));
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-2">
        <Select value={strategy} onChange={(e) => setStrategy(e.target.value as any)}>
          <option value="mobile">Mobile</option>
          <option value="desktop">Desktop</option>
        </Select>
        <Btn variant="primary" onClick={run} disabled={busy}>
          {busy ? <Spinner /> : "Run PageSpeed test"}
        </Btn>
      </div>
      {busy && <Hint>Google is loading and profiling the page — 20–40 seconds is normal.</Hint>}
      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {report && (
        <>
          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 text-lg font-bold"
              style={{
                borderColor: scoreColor(report.score / 100),
                color: scoreColor(report.score / 100),
              }}
            >
              {report.score}
            </div>
            <div>
              <p className="text-[12px] text-mist-300">Performance score</p>
              <Hint>{strategy === "mobile" ? "Mobile" : "Desktop"} · Lighthouse via PageSpeed API</Hint>
            </div>
          </div>

          <Section title="Core Web Vitals & metrics">
            <div className="grid grid-cols-2 gap-1.5">
              {report.metrics.map((m) => (
                <div key={m.label} className="rounded-tool border border-white/[0.06] px-3 py-2">
                  <p className="text-[10px] text-mist-500">{m.label}</p>
                  <p className="font-code text-[13px]" style={{ color: scoreColor(m.score) }}>
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Opportunities">
            {report.opportunities.length === 0 ? (
              <Empty>No significant opportunities found. 🎉</Empty>
            ) : (
              <div className="flex flex-col gap-1.5">
                {report.opportunities.map((o) => (
                  <div key={o.title} className="flex items-center gap-2 rounded-tool border border-white/[0.06] px-3 py-2">
                    <span className="flex-1 text-[11.5px] text-mist-300">{o.title}</span>
                    <span className="font-code text-[10.5px] text-amber-300">−{o.savings}</span>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </>
      )}

      {!report && !busy && !error && (
        <Empty>
          Runs Google PageSpeed Insights for
          <span className="font-code text-[10px]">{location.href.slice(0, 60)}…</span>
        </Empty>
      )}
    </div>
  );
}
