import { useMemo, useState } from "react";
import { Btn, Empty, Hint, Section } from "../ui/kit";

interface Metric {
  label: string;
  value: string;
}

const onStripe = () => location.hostname === "dashboard.stripe.com";

/**
 * Scrapes visible metric widgets from the authenticated Stripe dashboard DOM.
 * Stripe's markup changes often, so this matches generic patterns: currency
 * amounts near labels inside dashboard cards.
 */
function scrapeMetrics(): Metric[] {
  if (!onStripe()) return [];
  const metrics: Metric[] = [];
  const seen = new Set<string>();
  const amountRe = /^[€£$¥]\s?[\d,]+(\.\d{2})?( [A-Z]{3})?$/;

  document
    .querySelectorAll<HTMLElement>(
      "[data-testid], [class*='ContextualInfo'], [class*='metric'], [class*='Metric'], dl, figure",
    )
    .forEach((card) => {
      const text = card.innerText?.trim();
      if (!text || text.length > 300) return;
      const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
      for (let i = 0; i < lines.length - 1; i++) {
        const label = lines[i];
        const value = lines[i + 1];
        if (
          label.length < 60 &&
          !amountRe.test(label) &&
          (amountRe.test(value) || /^[\d,.]+%?$/.test(value)) &&
          !seen.has(label)
        ) {
          seen.add(label);
          metrics.push({ label, value });
        }
      }
    });
  return metrics.slice(0, 12);
}

export default function StripeAnalytics() {
  const [scanToken, setScanToken] = useState(0);
  const metrics = useMemo(scrapeMetrics, [scanToken]);

  if (!onStripe()) {
    return (
      <div className="flex flex-col gap-4 p-4">
        <Empty>
          This tool only works on <span className="font-code">dashboard.stripe.com</span>.
        </Empty>
        <Btn
          variant="primary"
          onClick={() => window.open("https://dashboard.stripe.com", "_blank")}
        >
          Open Stripe Dashboard
        </Btn>
        <Hint>
          When you're on your Stripe dashboard, this panel surfaces MRR, revenue
          and churn figures scraped from the page — nothing leaves the tab.
        </Hint>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <Hint>Metrics read from the dashboard DOM — 100% local.</Hint>
        <Btn onClick={() => setScanToken((t) => t + 1)}>Refresh</Btn>
      </div>

      {metrics.length === 0 ? (
        <Empty>
          No metric widgets detected on this view. Open the Home or Billing
          overview page and hit Refresh.
        </Empty>
      ) : (
        <Section title="Detected metrics">
          <div className="grid grid-cols-2 gap-1.5">
            {metrics.map((m) => (
              <div key={m.label} className="rounded-tool border border-white/[0.06] px-3 py-2">
                <p className="truncate text-[10px] text-mist-500" title={m.label}>
                  {m.label}
                </p>
                <p className="font-code text-[14px] wdp-accent-text">{m.value}</p>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
