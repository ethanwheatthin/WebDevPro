import { useCallback, useState } from "react";
import { HOST_ID } from "../content/index";
import { downloadText } from "../lib/download";
import { Btn, Hint, useCopy } from "../ui/kit";

interface Options {
  includeImages: boolean;
  stripChrome: boolean; // drop nav/footer/aside
}

const SKIP_TAGS = new Set([
  "SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "IFRAME", "BUTTON",
  "INPUT", "SELECT", "TEXTAREA", "FORM",
]);
const CHROME_TAGS = new Set(["NAV", "FOOTER", "ASIDE", "HEADER"]);

function convert(node: Node, opts: Options, depth = 0): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent ?? "").replace(/\s+/g, " ");
  }
  if (!(node instanceof Element) || depth > 40) return "";
  if (node.id === HOST_ID || SKIP_TAGS.has(node.tagName)) return "";
  if (opts.stripChrome && CHROME_TAGS.has(node.tagName)) return "";
  const style = node instanceof HTMLElement ? node.style.display : "";
  if (style === "none") return "";

  const kids = () =>
    Array.from(node.childNodes)
      .map((n) => convert(n, opts, depth + 1))
      .join("");

  switch (node.tagName) {
    case "H1": return `\n\n# ${kids().trim()}\n\n`;
    case "H2": return `\n\n## ${kids().trim()}\n\n`;
    case "H3": return `\n\n### ${kids().trim()}\n\n`;
    case "H4": return `\n\n#### ${kids().trim()}\n\n`;
    case "H5": return `\n\n##### ${kids().trim()}\n\n`;
    case "H6": return `\n\n###### ${kids().trim()}\n\n`;
    case "P": return `\n\n${kids().trim()}\n\n`;
    case "BR": return "  \n";
    case "HR": return "\n\n---\n\n";
    case "STRONG":
    case "B": {
      const t = kids().trim();
      return t ? `**${t}**` : "";
    }
    case "EM":
    case "I": {
      const t = kids().trim();
      return t ? `*${t}*` : "";
    }
    case "CODE":
      if (node.parentElement?.tagName === "PRE") return kids();
      return `\`${kids().trim()}\``;
    case "PRE":
      return `\n\n\`\`\`\n${(node as HTMLElement).innerText.trimEnd()}\n\`\`\`\n\n`;
    case "BLOCKQUOTE":
      return (
        "\n\n" +
        kids()
          .trim()
          .split("\n")
          .map((l) => `> ${l}`)
          .join("\n") +
        "\n\n"
      );
    case "A": {
      const href = node.getAttribute("href");
      const t = kids().trim();
      if (!t) return "";
      if (!href || href.startsWith("#") || href.startsWith("javascript:")) return t;
      try {
        return `[${t}](${new URL(href, location.href).href})`;
      } catch {
        return t;
      }
    }
    case "IMG": {
      if (!opts.includeImages) return "";
      const img = node as HTMLImageElement;
      const src = img.currentSrc || img.src;
      return src ? `![${img.alt ?? ""}](${src})` : "";
    }
    case "UL":
    case "OL": {
      const ordered = node.tagName === "OL";
      const items = Array.from(node.children)
        .filter((c) => c.tagName === "LI")
        .map((li, i) => {
          const inner = Array.from(li.childNodes)
            .map((n) => convert(n, opts, depth + 1))
            .join("")
            .trim()
            .replace(/\n{2,}/g, "\n" + "  ");
          return `${ordered ? `${i + 1}.` : "-"} ${inner}`;
        });
      return `\n\n${items.join("\n")}\n\n`;
    }
    case "TABLE": {
      const rows = Array.from(node.querySelectorAll("tr")).map((tr) =>
        Array.from(tr.querySelectorAll("th, td")).map((c) =>
          (c as HTMLElement).innerText.trim().replace(/\|/g, "\\|"),
        ),
      );
      if (rows.length === 0) return "";
      const width = Math.max(...rows.map((r) => r.length));
      const line = (r: string[]) =>
        `| ${Array.from({ length: width }, (_, i) => r[i] ?? "").join(" | ")} |`;
      return `\n\n${line(rows[0])}\n| ${Array(width).fill("---").join(" | ")} |\n${rows
        .slice(1)
        .map(line)
        .join("\n")}\n\n`;
    }
    default:
      return kids();
  }
}

export default function WebpageToMarkdown() {
  const [md, setMd] = useState("");
  const [opts, setOpts] = useState<Options>({ includeImages: true, stripChrome: true });
  const [copied, copy] = useCopy();

  const run = useCallback(() => {
    const source =
      document.querySelector("article, [role='main'], main") ?? document.body;
    const title = document.title ? `# ${document.title}\n\n` : "";
    const body = convert(source, opts)
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    setMd(`${title}> Source: ${location.href}\n\n${body}\n`);
  }, [opts]);

  const checkbox = (key: keyof Options, label: string) => (
    <label className="flex cursor-pointer items-center gap-2 text-[11.5px] text-mist-400">
      <input
        type="checkbox"
        checked={opts[key]}
        onChange={(e) => setOpts((o) => ({ ...o, [key]: e.target.checked }))}
        className="accent-[var(--wdp-accent)]"
      />
      {label}
    </label>
  );

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center gap-4">
        {checkbox("includeImages", "Include images")}
        {checkbox("stripChrome", "Strip nav / footer")}
      </div>
      <div className="flex gap-2">
        <Btn variant="primary" onClick={run}>Convert page</Btn>
        <Btn onClick={() => copy("md", md)} disabled={!md}>
          {copied === "md" ? "copied!" : "Copy"}
        </Btn>
        <Btn
          onClick={() =>
            downloadText(md, (document.title || "page").replace(/[^\w-]+/g, "-") + ".md", "text/markdown")
          }
          disabled={!md}
        >
          Download .md
        </Btn>
      </div>
      {!md && (
        <Hint>
          Converts the page's main content into clean Markdown — headings, lists,
          links, tables and code blocks included.
        </Hint>
      )}
      {md && (
        <pre className="wdp-scroll min-h-0 flex-1 overflow-auto whitespace-pre-wrap rounded-tool border border-white/[0.06] bg-white/[0.02] p-3 font-code text-[10.5px] leading-relaxed text-mist-400">
          {md}
        </pre>
      )}
    </div>
  );
}
