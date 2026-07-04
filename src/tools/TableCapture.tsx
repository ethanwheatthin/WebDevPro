import { useMemo, useState } from "react";
import { HOST_ID } from "../content/index";
import { downloadText, toCsv } from "../lib/download";
import { Btn, Empty, Hint } from "../ui/kit";

interface FoundTable {
  el: HTMLTableElement;
  rows: string[][];
  label: string;
}

function collectTables(): FoundTable[] {
  const host = document.getElementById(HOST_ID);
  return Array.from(document.querySelectorAll("table"))
    .filter((t) => !(host && host.contains(t)))
    .map((el, i) => {
      const rows = Array.from(el.querySelectorAll("tr")).map((tr) =>
        Array.from(tr.querySelectorAll("th, td")).map(
          (c) => (c as HTMLElement).innerText.trim().replace(/\s+/g, " "),
        ),
      );
      return {
        el,
        rows,
        label: `Table ${i + 1} — ${rows.length} rows × ${rows[0]?.length ?? 0} cols`,
      };
    })
    .filter((t) => t.rows.length > 0);
}

function toExcelXml(rows: string[][], name: string): string {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const xmlRows = rows
    .map(
      (r) =>
        `<Row>${r.map((c) => `<Cell><Data ss:Type="String">${esc(c)}</Data></Cell>`).join("")}</Row>`,
    )
    .join("\n");
  return `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n<Worksheet ss:Name="${esc(name)}"><Table>\n${xmlRows}\n</Table></Worksheet>\n</Workbook>`;
}

export default function TableCapture() {
  const [scanToken, setScanToken] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const tables = useMemo(collectTables, [scanToken]);

  const highlight = (t: FoundTable) => {
    t.el.style.outline = "3px solid var(--wdp-accent)";
    t.el.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => (t.el.style.outline = ""), 2000);
  };

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <Hint>{tables.length} tables found on this page.</Hint>
        <Btn onClick={() => setScanToken((t) => t + 1)}>Rescan</Btn>
      </div>

      {tables.length === 0 && <Empty>No &lt;table&gt; elements on this page.</Empty>}

      {tables.map((t, i) => (
        <div key={i} className="rounded-tool border border-white/[0.06]">
          <div className="flex items-center gap-2 px-3 py-2">
            <button
              onClick={() => highlight(t)}
              className="min-w-0 flex-1 truncate text-left text-[11.5px] text-mist-300 hover:text-white"
              title="Click to locate on page"
            >
              {t.label}
            </button>
            <Btn onClick={() => setExpanded(expanded === i ? null : i)}>
              {expanded === i ? "Hide" : "Preview"}
            </Btn>
            <Btn onClick={() => downloadText(toCsv(t.rows), `table-${i + 1}.csv`, "text/csv")}>
              CSV
            </Btn>
            <Btn
              onClick={() =>
                downloadText(
                  toExcelXml(t.rows, `Table ${i + 1}`),
                  `table-${i + 1}.xls`,
                  "application/vnd.ms-excel",
                )
              }
            >
              Excel
            </Btn>
          </div>
          {expanded === i && (
            <div className="wdp-scroll max-h-48 overflow-auto border-t border-white/[0.06]">
              <table className="w-full text-left text-[10px]">
                <tbody>
                  {t.rows.slice(0, 30).map((r, ri) => (
                    <tr key={ri} className={ri === 0 ? "bg-white/[0.04]" : "border-t border-white/[0.03]"}>
                      {r.map((c, ci) => (
                        <td key={ci} className="max-w-40 truncate px-2 py-1 text-mist-500">
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
