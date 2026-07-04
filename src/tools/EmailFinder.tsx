import { useMemo, useState } from "react";
import { HOST_ID } from "../content/index";
import { Btn, Empty, Hint, useCopy } from "../ui/kit";

interface FoundEmail {
  email: string;
  source: "text" | "mailto";
  context: string;
}

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

function findEmails(): FoundEmail[] {
  const host = document.getElementById(HOST_ID);
  const found = new Map<string, FoundEmail>();

  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    if (host?.contains(a)) return;
    const email = decodeURIComponent(
      (a.getAttribute("href") ?? "").replace(/^mailto:/, "").split("?")[0],
    ).toLowerCase();
    if (email && EMAIL_RE.test(email + " "))
      found.set(email, {
        email,
        source: "mailto",
        context: (a as HTMLElement).innerText.trim().slice(0, 60) || "mailto link",
      });
  });

  const clone = document.body.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(`#${HOST_ID}, script, style`).forEach((el) => el.remove());
  const text = clone.innerText;
  for (const m of text.matchAll(EMAIL_RE)) {
    const email = m[0].toLowerCase().replace(/\.$/, "");
    // Skip common false positives from bundled assets.
    if (/\.(png|jpg|jpeg|gif|svg|webp|js|css)$/.test(email)) continue;
    if (!found.has(email)) {
      const idx = m.index ?? 0;
      found.set(email, {
        email,
        source: "text",
        context: text.slice(Math.max(0, idx - 40), idx + email.length + 20).replace(/\s+/g, " ").trim(),
      });
    }
  }
  return Array.from(found.values());
}

export default function EmailFinder() {
  const [scanToken, setScanToken] = useState(0);
  const emails = useMemo(findEmails, [scanToken]);
  const [copied, copy] = useCopy();

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <Hint>
          {emails.length} unique email{emails.length === 1 ? "" : "s"} found on this page.
        </Hint>
        <Btn className="ml-auto" onClick={() => setScanToken((t) => t + 1)}>
          Rescan
        </Btn>
        <Btn
          variant="primary"
          disabled={emails.length === 0}
          onClick={() => copy("all", emails.map((e) => e.email).join("\n"))}
        >
          {copied === "all" ? "copied!" : "Copy all"}
        </Btn>
      </div>

      {emails.length === 0 ? (
        <Empty>No email addresses found in page text or mailto: links.</Empty>
      ) : (
        <div className="flex flex-col gap-1.5">
          {emails.map((e) => (
            <button
              key={e.email}
              onClick={() => copy(e.email)}
              className="flex flex-col gap-0.5 rounded-tool border border-white/[0.06] px-3 py-2 text-left hover:bg-white/[0.05]"
            >
              <div className="flex items-center gap-2">
                <span className="flex-1 font-code text-[11.5px] wdp-accent-text">
                  {copied === e.email ? "copied!" : e.email}
                </span>
                <span className="text-[9px] uppercase text-mist-500">{e.source}</span>
              </div>
              <span className="truncate text-[10px] text-mist-500">…{e.context}…</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
