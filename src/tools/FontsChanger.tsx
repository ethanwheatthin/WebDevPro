import { useEffect, useMemo, useState } from "react";
import { Btn, Hint, Section, Select, TextInput, useCopy } from "../ui/kit";

const STYLE_ID = "wdp-fonts-changer";
const LINK_ID = "wdp-fonts-changer-link";

// Popular Google Fonts — a curated subset so no API key is required.
const GOOGLE_FONTS = [
  "Inter", "Roboto", "Open Sans", "Lato", "Montserrat", "Poppins", "Raleway",
  "Nunito", "Playfair Display", "Merriweather", "Source Sans 3", "Oswald",
  "Rubik", "Work Sans", "Quicksand", "Fira Sans", "Karla", "Josefin Sans",
  "DM Sans", "Manrope", "Space Grotesk", "Plus Jakarta Sans", "Sora",
  "Outfit", "Lexend", "Bricolage Grotesque", "IBM Plex Sans", "IBM Plex Serif",
  "Crimson Pro", "Lora", "EB Garamond", "Libre Baskerville", "Bitter",
  "JetBrains Mono", "Fira Code", "Space Mono", "IBM Plex Mono",
  "Caveat", "Pacifico", "Dancing Script", "Bebas Neue", "Archivo",
];

type Target = "all" | "headings" | "body" | "code" | "custom";

const TARGET_SELECTORS: Record<Exclude<Target, "custom">, string> = {
  all: "html body, html body *:not(#webdev-pro-root)",
  headings: "h1, h2, h3, h4, h5, h6",
  body: "p, li, span, a, td, th, blockquote, label, dd, dt",
  code: "code, pre, kbd, samp",
};

export default function FontsChanger() {
  const [font, setFont] = useState("Inter");
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState<Target>("all");
  const [customSel, setCustomSel] = useState("");
  const [applied, setApplied] = useState<string | null>(null);
  const [copied, copy] = useCopy();

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? GOOGLE_FONTS.filter((f) => f.toLowerCase().includes(q)) : GOOGLE_FONTS;
  }, [search]);

  const apply = () => {
    const fam = font.trim();
    if (!fam) return;
    // Load the web font (safe to re-add; the id keeps it singleton).
    document.getElementById(LINK_ID)?.remove();
    const link = document.createElement("link");
    link.id = LINK_ID;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam).replace(/%20/g, "+")}:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap`;
    document.head.appendChild(link);

    const selector =
      target === "custom" ? customSel.trim() || "body" : TARGET_SELECTORS[target];
    let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      document.head.appendChild(style);
    }
    style.textContent = `${selector} { font-family: "${fam}", sans-serif !important; }`;
    setApplied(fam);
  };

  const reset = () => {
    document.getElementById(STYLE_ID)?.remove();
    document.getElementById(LINK_ID)?.remove();
    setApplied(null);
  };

  // Live preview of hovered list items uses the same loaded stylesheet, so we
  // preload the currently chosen font for the sample line.
  useEffect(() => {
    const id = "wdp-fonts-preview-link";
    document.getElementById(id)?.remove();
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font).replace(/%20/g, "+")}&display=swap`;
    document.head.appendChild(link);
    return () => link.remove();
  }, [font]);

  const importSnippet = `@import url('https://fonts.googleapis.com/css2?family=${font.replace(/ /g, "+")}&display=swap');`;

  return (
    <div className="flex flex-col gap-4 p-4">
      <Section title="Apply to">
        <div className="flex gap-2">
          <Select value={target} onChange={(e) => setTarget(e.target.value as Target)} className="flex-1">
            <option value="all">All text</option>
            <option value="headings">Headings only</option>
            <option value="body">Body text only</option>
            <option value="code">Code blocks</option>
            <option value="custom">Custom selector…</option>
          </Select>
          {target === "custom" && (
            <TextInput
              placeholder=".article, #main p"
              value={customSel}
              onChange={(e) => setCustomSel(e.target.value)}
              className="flex-1"
            />
          )}
        </div>
      </Section>

      <Section title="Google Fonts">
        <TextInput
          placeholder="Search fonts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="wdp-scroll mt-2 flex max-h-52 flex-col gap-1 overflow-y-auto pr-1">
          {list.map((f) => (
            <button
              key={f}
              onClick={() => setFont(f)}
              className={`rounded-lg px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                font === f
                  ? "wdp-active-tool"
                  : "text-mist-400 hover:bg-white/[0.05] hover:text-mist-300"
              }`}
            >
              {f}
            </button>
          ))}
          {list.length === 0 && (
            <p className="px-2 py-3 text-[11.5px] text-mist-500">
              No match — type a full font name and Apply to try it anyway.
            </p>
          )}
        </div>
      </Section>

      <div
        className="rounded-tool border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-[15px] text-mist-300"
        style={{ fontFamily: `"${font}", sans-serif` }}
      >
        The quick brown fox jumps over the lazy dog — 0123456789
      </div>

      <div className="flex gap-2">
        <Btn variant="primary" onClick={apply}>
          Apply “{font}”
        </Btn>
        <Btn onClick={reset} disabled={!applied}>
          Undo
        </Btn>
        <Btn className="ml-auto" onClick={() => copy("import", importSnippet)}>
          {copied === "import" ? "copied!" : "Copy @import"}
        </Btn>
      </div>

      {applied && (
        <Hint>
          “{applied}” is applied via an injected &lt;style&gt; tag. Undo removes it
          and restores the site's own fonts.
        </Hint>
      )}
    </div>
  );
}
