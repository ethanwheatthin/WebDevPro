import { useMemo, useState } from "react";
import { Badge, CopyChip, Empty, Section } from "../ui/kit";

type Tab = "basic" | "og" | "twitter" | "jsonld";

interface MetaItem {
  label: string;
  value: string | null;
  required?: boolean;
  maxLen?: number;
}

function meta(name: string): string | null {
  return (
    document.querySelector<HTMLMetaElement>(
      `meta[name="${name}"], meta[property="${name}"]`,
    )?.content ?? null
  );
}

function collect() {
  const basic: MetaItem[] = [
    { label: "Title", value: document.title || null, required: true, maxLen: 60 },
    { label: "Description", value: meta("description"), required: true, maxLen: 160 },
    { label: "Canonical", value: document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? null, required: true },
    { label: "Robots", value: meta("robots") },
    { label: "Viewport", value: meta("viewport"), required: true },
    { label: "Charset", value: document.characterSet },
    { label: "Language", value: document.documentElement.lang || null, required: true },
    { label: "Keywords", value: meta("keywords") },
    { label: "Author", value: meta("author") },
    { label: "Generator", value: meta("generator") },
  ];
  const og: MetaItem[] = [
    { label: "og:title", value: meta("og:title"), required: true },
    { label: "og:description", value: meta("og:description"), required: true },
    { label: "og:image", value: meta("og:image"), required: true },
    { label: "og:url", value: meta("og:url"), required: true },
    { label: "og:type", value: meta("og:type") },
    { label: "og:site_name", value: meta("og:site_name") },
    { label: "og:locale", value: meta("og:locale") },
  ];
  const twitter: MetaItem[] = [
    { label: "twitter:card", value: meta("twitter:card"), required: true },
    { label: "twitter:title", value: meta("twitter:title") },
    { label: "twitter:description", value: meta("twitter:description") },
    { label: "twitter:image", value: meta("twitter:image") },
    { label: "twitter:site", value: meta("twitter:site") },
    { label: "twitter:creator", value: meta("twitter:creator") },
  ];
  const jsonld: { raw: string; type: string }[] = [];
  document
    .querySelectorAll('script[type="application/ld+json"]')
    .forEach((s) => {
      try {
        const parsed = JSON.parse(s.textContent ?? "");
        const type = Array.isArray(parsed)
          ? parsed.map((p) => p["@type"]).filter(Boolean).join(", ")
          : (parsed["@type"] ?? "unknown");
        jsonld.push({ raw: JSON.stringify(parsed, null, 2), type: String(type) });
      } catch {
        jsonld.push({ raw: s.textContent ?? "", type: "⚠ invalid JSON" });
      }
    });
  return { basic, og, twitter, jsonld };
}

function ItemRow({ item }: { item: MetaItem }) {
  const missing = item.required && !item.value;
  const tooLong = item.maxLen && item.value && item.value.length > item.maxLen;
  return (
    <div
      className={`flex flex-col gap-1 rounded-tool border px-3 py-2 ${
        missing ? "border-rose-500/40 bg-rose-500/[0.06]" : "border-white/[0.06]"
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="flex-1 font-code text-[11px] text-mist-400">{item.label}</span>
        {missing && <Badge tone="error">missing</Badge>}
        {tooLong && <Badge tone="warn">{item.value!.length}/{item.maxLen}</Badge>}
        {item.value && <CopyChip label="copy" text={item.value} />}
      </div>
      {item.value && (
        <p className="break-words text-[11.5px] leading-relaxed text-mist-300">
          {item.value}
        </p>
      )}
    </div>
  );
}

export default function SeoMetaInspector() {
  const [tab, setTab] = useState<Tab>("basic");
  const data = useMemo(collect, []);

  const tabs: { id: Tab; label: string; missing: number }[] = [
    { id: "basic", label: "Basic SEO", missing: data.basic.filter((i) => i.required && !i.value).length },
    { id: "og", label: "Open Graph", missing: data.og.filter((i) => i.required && !i.value).length },
    { id: "twitter", label: "Twitter", missing: data.twitter.filter((i) => i.required && !i.value).length },
    { id: "jsonld", label: `JSON-LD (${data.jsonld.length})`, missing: 0 },
  ];

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex gap-1 overflow-hidden rounded-lg border border-white/[0.08] p-0.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] transition-colors ${
              tab === t.id ? "wdp-active-tool" : "text-mist-500 hover:text-mist-300"
            }`}
          >
            {t.label}
            {t.missing > 0 && (
              <span className="rounded-full bg-rose-500/30 px-1.5 text-[9px] text-rose-200">
                {t.missing}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab !== "jsonld" && (
        <div className="flex flex-col gap-1.5">
          {data[tab].map((item) => (
            <ItemRow key={item.label} item={item} />
          ))}
        </div>
      )}

      {tab === "jsonld" && (
        <Section title="Structured data">
          {data.jsonld.length === 0 ? (
            <Empty>No JSON-LD structured data on this page.</Empty>
          ) : (
            <div className="flex flex-col gap-2">
              {data.jsonld.map((j, i) => (
                <div key={i} className="rounded-tool border border-white/[0.06]">
                  <div className="flex items-center gap-2 border-b border-white/[0.06] px-3 py-1.5">
                    <Badge tone="accent">{j.type}</Badge>
                    <span className="ml-auto">
                      <CopyChip label="copy JSON" text={j.raw} />
                    </span>
                  </div>
                  <pre className="wdp-scroll max-h-48 overflow-auto p-3 font-code text-[10px] leading-relaxed text-mist-400">
                    {j.raw}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </Section>
      )}
    </div>
  );
}
