import { useEffect, useMemo, useState } from "react";
import { Btn, Hint, TextInput, useCopy } from "../ui/kit";

// Curated popular Google Fonts by category — browsable without an API key.
const LIBRARY: { name: string; category: string; variants: string }[] = [
  { name: "Inter", category: "sans-serif", variants: "100–900" },
  { name: "Roboto", category: "sans-serif", variants: "100–900" },
  { name: "Open Sans", category: "sans-serif", variants: "300–800" },
  { name: "Lato", category: "sans-serif", variants: "100–900" },
  { name: "Montserrat", category: "sans-serif", variants: "100–900" },
  { name: "Poppins", category: "sans-serif", variants: "100–900" },
  { name: "Raleway", category: "sans-serif", variants: "100–900" },
  { name: "Nunito", category: "sans-serif", variants: "200–900" },
  { name: "Work Sans", category: "sans-serif", variants: "100–900" },
  { name: "Rubik", category: "sans-serif", variants: "300–900" },
  { name: "Manrope", category: "sans-serif", variants: "200–800" },
  { name: "DM Sans", category: "sans-serif", variants: "100–900" },
  { name: "Space Grotesk", category: "sans-serif", variants: "300–700" },
  { name: "Plus Jakarta Sans", category: "sans-serif", variants: "200–800" },
  { name: "Outfit", category: "sans-serif", variants: "100–900" },
  { name: "Lexend", category: "sans-serif", variants: "100–900" },
  { name: "Sora", category: "sans-serif", variants: "100–800" },
  { name: "Archivo", category: "sans-serif", variants: "100–900" },
  { name: "Figtree", category: "sans-serif", variants: "300–900" },
  { name: "Playfair Display", category: "serif", variants: "400–900" },
  { name: "Merriweather", category: "serif", variants: "300–900" },
  { name: "Lora", category: "serif", variants: "400–700" },
  { name: "EB Garamond", category: "serif", variants: "400–800" },
  { name: "Crimson Pro", category: "serif", variants: "200–900" },
  { name: "Libre Baskerville", category: "serif", variants: "400–700" },
  { name: "Bitter", category: "serif", variants: "100–900" },
  { name: "Fraunces", category: "serif", variants: "100–900" },
  { name: "JetBrains Mono", category: "monospace", variants: "100–800" },
  { name: "Fira Code", category: "monospace", variants: "300–700" },
  { name: "Space Mono", category: "monospace", variants: "400–700" },
  { name: "IBM Plex Mono", category: "monospace", variants: "100–700" },
  { name: "Caveat", category: "handwriting", variants: "400–700" },
  { name: "Dancing Script", category: "handwriting", variants: "400–700" },
  { name: "Pacifico", category: "handwriting", variants: "400" },
  { name: "Shadows Into Light", category: "handwriting", variants: "400" },
  { name: "Bebas Neue", category: "display", variants: "400" },
  { name: "Abril Fatface", category: "display", variants: "400" },
  { name: "Righteous", category: "display", variants: "400" },
  { name: "Lobster", category: "display", variants: "400" },
];

const CATEGORIES = ["all", "sans-serif", "serif", "monospace", "display", "handwriting"];
const PREVIEW_LINK_ID = "wdp-gfonts-preview";
const APPLY_STYLE_ID = "wdp-gfonts-apply";

export default function GoogleFontsBrowser() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [preview, setPreview] = useState("The quick brown fox jumps over the lazy dog");
  const [applied, setApplied] = useState<string | null>(null);
  const [copied, copy] = useCopy();

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LIBRARY.filter(
      (f) =>
        (category === "all" || f.category === category) &&
        (!q || f.name.toLowerCase().includes(q)),
    );
  }, [search, category]);

  // Load all visible fonts in one stylesheet (page <head>, cheap to swap).
  useEffect(() => {
    document.getElementById(PREVIEW_LINK_ID)?.remove();
    if (visible.length === 0) return;
    const families = visible
      .map((f) => `family=${f.name.replace(/ /g, "+")}`)
      .join("&");
    const link = document.createElement("link");
    link.id = PREVIEW_LINK_ID;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
    document.head.appendChild(link);
    return () => link.remove();
  }, [visible]);

  const applyToPage = (name: string) => {
    let style = document.getElementById(APPLY_STYLE_ID) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = APPLY_STYLE_ID;
      document.head.appendChild(style);
    }
    style.textContent = `html body, html body *:not(#webdev-pro-root) { font-family: "${name}", sans-serif !important; }`;
    setApplied(name);
  };

  const undo = () => {
    document.getElementById(APPLY_STYLE_ID)?.remove();
    setApplied(null);
  };

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <TextInput
        placeholder="Search Google Fonts…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="flex flex-wrap gap-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-md px-2 py-1 text-[10px] ${
              category === c ? "wdp-active-tool" : "bg-white/[0.04] text-mist-500 hover:text-mist-300"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <TextInput
        placeholder="Preview text…"
        value={preview}
        onChange={(e) => setPreview(e.target.value)}
      />
      {applied && (
        <Btn variant="danger" onClick={undo}>
          Undo — restore site fonts (currently “{applied}”)
        </Btn>
      )}

      <div className="wdp-scroll min-h-0 flex-1 overflow-y-auto pr-1">
        <div className="flex flex-col gap-2">
          {visible.map((f) => (
            <div key={f.name} className="rounded-tool border border-white/[0.06] px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="flex-1 text-[11px] font-medium text-mist-400">
                  {f.name}
                  <span className="ml-2 text-[9px] text-mist-500">
                    {f.category} · {f.variants}
                  </span>
                </span>
                <Btn onClick={() => copy(f.name, `@import url('https://fonts.googleapis.com/css2?family=${f.name.replace(/ /g, "+")}&display=swap');`)}>
                  {copied === f.name ? "copied!" : "@import"}
                </Btn>
                <Btn variant="primary" onClick={() => applyToPage(f.name)}>
                  Apply
                </Btn>
              </div>
              <p
                className="mt-1.5 truncate text-[17px] text-mist-300"
                style={{ fontFamily: `"${f.name}"` }}
              >
                {preview || "The quick brown fox"}
              </p>
            </div>
          ))}
        </div>
      </div>
      <Hint>Curated library of {LIBRARY.length} popular families — no API key needed.</Hint>
    </div>
  );
}
