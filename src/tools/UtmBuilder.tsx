import { useMemo, useState } from "react";
import { Hint, Section, TextInput, useCopy } from "../ui/kit";

const FIELDS = [
  { key: "utm_source", label: "Source *", placeholder: "google, newsletter, twitter" },
  { key: "utm_medium", label: "Medium *", placeholder: "cpc, email, social" },
  { key: "utm_campaign", label: "Campaign *", placeholder: "spring_sale" },
  { key: "utm_term", label: "Term", placeholder: "running+shoes" },
  { key: "utm_content", label: "Content", placeholder: "logolink, textlink" },
] as const;

export default function UtmBuilder() {
  const [baseUrl, setBaseUrl] = useState(location.href.split("?")[0]);
  const [params, setParams] = useState<Record<string, string>>({});
  const [copied, copy] = useCopy();

  const built = useMemo(() => {
    try {
      const url = new URL(baseUrl);
      for (const f of FIELDS) {
        const v = params[f.key]?.trim();
        if (v) url.searchParams.set(f.key, v);
      }
      return url.href;
    } catch {
      return null;
    }
  }, [baseUrl, params]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <Section title="Base URL">
        <TextInput
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          className="font-code"
        />
      </Section>

      <Section title="Campaign parameters">
        <div className="flex flex-col gap-2">
          {FIELDS.map((f) => (
            <div key={f.key} className="flex items-center gap-2">
              <span className="w-24 shrink-0 text-[11px] text-mist-500">{f.label}</span>
              <TextInput
                placeholder={f.placeholder}
                value={params[f.key] ?? ""}
                onChange={(e) => setParams((p) => ({ ...p, [f.key]: e.target.value }))}
                className="flex-1 font-code"
              />
            </div>
          ))}
        </div>
      </Section>

      {built ? (
        <button
          onClick={() => copy("url", built)}
          className="break-all rounded-tool border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-left font-code text-[11px] wdp-accent-text hover:bg-white/[0.06]"
          title="Click to copy"
        >
          {copied === "url" ? "✓ Copied to clipboard" : built}
        </button>
      ) : (
        <p className="text-[11.5px] text-rose-300">Invalid base URL.</p>
      )}
      <Hint>Click the URL to copy. Built entirely locally — nothing is sent anywhere.</Hint>
    </div>
  );
}
