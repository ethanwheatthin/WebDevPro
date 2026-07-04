import { useState } from "react";
import { downloadText, toCsv } from "../lib/download";
import { Btn, Empty, Hint, Section, Select, TextInput } from "../ui/kit";

interface Field {
  name: string;
  attr: string; // "text", "href", "src", or any attribute name
}

const HIGHLIGHT_ATTR = "data-wdp-scrape-hit";

function clearHighlights() {
  document.querySelectorAll(`[${HIGHLIGHT_ATTR}]`).forEach((el) => {
    (el as HTMLElement).style.outline = "";
    el.removeAttribute(HIGHLIGHT_ATTR);
  });
}

function extract(el: Element, attr: string): string {
  if (attr === "text") return (el as HTMLElement).innerText?.trim() ?? "";
  if (attr === "html") return el.innerHTML.trim();
  const raw = el.getAttribute(attr) ?? "";
  if ((attr === "href" || attr === "src") && raw) {
    try {
      return new URL(raw, location.href).href;
    } catch {
      return raw;
    }
  }
  return raw;
}

export default function WebScraper() {
  const [selector, setSelector] = useState("");
  const [fields, setFields] = useState<Field[]>([{ name: "text", attr: "text" }]);
  const [rows, setRows] = useState<string[][] | null>(null);
  const [matchCount, setMatchCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const test = () => {
    clearHighlights();
    setError(null);
    setRows(null);
    try {
      const els = document.querySelectorAll(selector);
      setMatchCount(els.length);
      Array.from(els)
        .slice(0, 500)
        .forEach((el) => {
          (el as HTMLElement).style.outline = "2px solid var(--wdp-accent)";
          el.setAttribute(HIGHLIGHT_ATTR, "1");
        });
    } catch {
      setError("Invalid CSS selector.");
      setMatchCount(null);
    }
  };

  const scrape = () => {
    setError(null);
    try {
      const els = Array.from(document.querySelectorAll(selector));
      setMatchCount(els.length);
      setRows(els.map((el) => fields.map((f) => extract(el, f.attr))));
    } catch {
      setError("Invalid CSS selector.");
    }
  };

  const setField = (i: number, patch: Partial<Field>) =>
    setFields((fs) => fs.map((f, j) => (j === i ? { ...f, ...patch } : f)));

  const header = fields.map((f) => f.name || f.attr);

  const exportJson = () => {
    if (!rows) return;
    const objs = rows.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
    downloadText(JSON.stringify(objs, null, 2), "scraped.json", "application/json");
  };
  const exportCsv = () => {
    if (!rows) return;
    downloadText(toCsv([header, ...rows]), "scraped.csv", "text/csv");
  };
  const exportExcel = () => {
    if (!rows) return;
    // SpreadsheetML — a plain-XML format Excel opens natively, no library needed.
    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const xmlRows = [header, ...rows]
      .map(
        (r) =>
          `<Row>${r.map((c) => `<Cell><Data ss:Type="String">${esc(c)}</Data></Cell>`).join("")}</Row>`,
      )
      .join("\n");
    const xml = `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n<Worksheet ss:Name="Scraped"><Table>\n${xmlRows}\n</Table></Worksheet>\n</Workbook>`;
    downloadText(xml, "scraped.xls", "application/vnd.ms-excel");
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <Section title="CSS selector">
        <div className="flex gap-2">
          <TextInput
            placeholder=".product-card h2, a.result-link…"
            value={selector}
            onChange={(e) => setSelector(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && test()}
            className="flex-1 font-code"
          />
          <Btn onClick={test} disabled={!selector}>Test</Btn>
        </div>
        {matchCount !== null && (
          <p className="mt-1.5 text-[11px] text-mist-500">
            {matchCount} elements matched{matchCount > 0 ? " (highlighted on page)" : ""}.
          </p>
        )}
        {error && <p className="mt-1.5 text-[11px] text-rose-300">{error}</p>}
      </Section>

      <Section
        title="Fields"
        right={
          <Btn onClick={() => setFields((f) => [...f, { name: "", attr: "text" }])}>
            + Add field
          </Btn>
        }
      >
        <div className="flex flex-col gap-1.5">
          {fields.map((f, i) => (
            <div key={i} className="flex items-center gap-2">
              <TextInput
                placeholder="column name"
                value={f.name}
                onChange={(e) => setField(i, { name: e.target.value })}
                className="flex-1"
              />
              <Select
                value={["text", "html", "href", "src"].includes(f.attr) ? f.attr : "custom"}
                onChange={(e) =>
                  setField(i, { attr: e.target.value === "custom" ? "" : e.target.value })
                }
              >
                <option value="text">text</option>
                <option value="html">innerHTML</option>
                <option value="href">href</option>
                <option value="src">src</option>
                <option value="custom">attribute…</option>
              </Select>
              {!["text", "html", "href", "src"].includes(f.attr) && (
                <TextInput
                  placeholder="attr"
                  value={f.attr}
                  onChange={(e) => setField(i, { attr: e.target.value })}
                  className="w-20"
                />
              )}
              {fields.length > 1 && (
                <button
                  onClick={() => setFields((fs) => fs.filter((_, j) => j !== i))}
                  className="text-mist-500 hover:text-rose-300"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      </Section>

      <div className="flex gap-2">
        <Btn variant="primary" onClick={scrape} disabled={!selector}>Scrape</Btn>
        <Btn onClick={exportJson} disabled={!rows?.length}>JSON</Btn>
        <Btn onClick={exportCsv} disabled={!rows?.length}>CSV</Btn>
        <Btn onClick={exportExcel} disabled={!rows?.length}>Excel</Btn>
        <Btn className="ml-auto" onClick={() => { clearHighlights(); setMatchCount(null); }}>
          Clear highlights
        </Btn>
      </div>

      {rows && rows.length > 0 && (
        <div className="wdp-scroll max-h-56 overflow-auto rounded-tool border border-white/[0.06]">
          <table className="w-full text-left text-[10.5px]">
            <thead>
              <tr className="sticky top-0 bg-ink-850">
                {header.map((h, i) => (
                  <th key={i} className="px-2 py-1.5 font-semibold text-mist-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 100).map((r, i) => (
                <tr key={i} className="border-t border-white/[0.04]">
                  {r.map((c, j) => (
                    <td key={j} className="max-w-48 truncate px-2 py-1 text-mist-500">{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows && rows.length === 0 && <Empty>Selector matched nothing to scrape.</Empty>}
      {!rows && <Hint>Test highlights matches; Scrape builds the export table.</Hint>}
    </div>
  );
}
