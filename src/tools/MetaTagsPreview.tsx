import { useMemo, useState } from "react";
import { Badge, Hint } from "../ui/kit";

type Platform = "facebook" | "twitter" | "linkedin" | "whatsapp";

function meta(name: string): string | null {
  return (
    document.querySelector<HTMLMetaElement>(
      `meta[property="${name}"], meta[name="${name}"]`,
    )?.content ?? null
  );
}

export default function MetaTagsPreview() {
  const [platform, setPlatform] = useState<Platform>("facebook");

  const data = useMemo(() => {
    const title = meta("og:title") ?? meta("twitter:title") ?? document.title;
    const description =
      meta("og:description") ?? meta("twitter:description") ?? meta("description") ?? "";
    const image = meta("og:image") ?? meta("twitter:image");
    const domain = location.hostname.replace(/^www\./, "");
    const missing: string[] = [];
    if (!meta("og:title")) missing.push("og:title");
    if (!meta("og:description")) missing.push("og:description");
    if (!meta("og:image")) missing.push("og:image");
    if (!meta("twitter:card")) missing.push("twitter:card");
    return { title, description, image, domain, missing };
  }, []);

  const img = data.image ? (
    <img src={data.image} alt="" className="h-40 w-full object-cover" />
  ) : (
    <div className="flex h-40 w-full items-center justify-center bg-white/[0.04] text-[11px] text-mist-500">
      no og:image
    </div>
  );

  const cards: Record<Platform, JSX.Element> = {
    facebook: (
      <div className="overflow-hidden rounded-md border border-white/[0.1] bg-[#242526]">
        {img}
        <div className="px-3 py-2">
          <p className="text-[10px] uppercase text-[#b0b3b8]">{data.domain}</p>
          <p className="text-[13px] font-semibold text-[#e4e6eb]">{data.title}</p>
          <p className="truncate text-[11.5px] text-[#b0b3b8]">{data.description}</p>
        </div>
      </div>
    ),
    twitter: (
      <div className="overflow-hidden rounded-2xl border border-white/[0.15] bg-black">
        {img}
        <div className="px-3 py-2">
          <p className="text-[13px] text-[#e7e9ea]">{data.title}</p>
          <p className="line-clamp-2 text-[11.5px] text-[#71767b]">{data.description}</p>
          <p className="mt-0.5 text-[11px] text-[#71767b]">🔗 {data.domain}</p>
        </div>
      </div>
    ),
    linkedin: (
      <div className="overflow-hidden rounded-md border border-white/[0.1] bg-[#1b1f23]">
        {img}
        <div className="px-3 py-2.5">
          <p className="text-[13px] font-semibold text-[#e9e5df]">{data.title}</p>
          <p className="mt-0.5 text-[10.5px] text-[#b0b0b0]">{data.domain}</p>
        </div>
      </div>
    ),
    whatsapp: (
      <div className="max-w-72 overflow-hidden rounded-lg bg-[#005c4b] p-1">
        <div className="overflow-hidden rounded-md bg-[#025144]">
          {img}
          <div className="px-2.5 py-1.5">
            <p className="text-[12px] font-medium text-[#e9edef]">{data.title}</p>
            <p className="line-clamp-2 text-[10.5px] text-[#8696a0]">{data.description}</p>
            <p className="mt-0.5 text-[10px] text-[#53bdeb]">{location.href.slice(0, 40)}…</p>
          </div>
        </div>
      </div>
    ),
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex gap-1 overflow-hidden rounded-lg border border-white/[0.08] p-0.5">
        {(["facebook", "twitter", "linkedin", "whatsapp"] as Platform[]).map((p) => (
          <button
            key={p}
            onClick={() => setPlatform(p)}
            className={`flex-1 rounded-md px-2 py-1.5 text-[11px] capitalize transition-colors ${
              platform === p ? "wdp-active-tool" : "text-mist-500 hover:text-mist-300"
            }`}
          >
            {p === "twitter" ? "X / Twitter" : p}
          </button>
        ))}
      </div>

      {cards[platform]}

      {data.missing.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-mist-500">Missing:</span>
          {data.missing.map((m) => (
            <Badge key={m} tone="error">{m}</Badge>
          ))}
        </div>
      ) : (
        <Hint>✓ All key social tags present.</Hint>
      )}
    </div>
  );
}
