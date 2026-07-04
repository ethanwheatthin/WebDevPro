import { useEffect, useState } from "react";
import { downloadText } from "../lib/download";
import { Btn, Hint, TextArea, useCopy } from "../ui/kit";

function JsonNode({ data, name, depth }: { data: unknown; name?: string; depth: number }) {
  const [open, setOpen] = useState(depth < 2);
  const label = name !== undefined && (
    <span className="text-sky-300">"{name}"</span>
  );

  if (data === null) return <div style={{ paddingLeft: depth * 12 }}>{label}{label && ": "}<span className="text-mist-500">null</span></div>;
  if (typeof data === "string")
    return <div style={{ paddingLeft: depth * 12 }} className="break-all">{label}{label && ": "}<span className="text-emerald-300">"{data.length > 200 ? data.slice(0, 200) + "…" : data}"</span></div>;
  if (typeof data === "number" || typeof data === "boolean")
    return <div style={{ paddingLeft: depth * 12 }}>{label}{label && ": "}<span className="text-amber-300">{String(data)}</span></div>;

  const isArray = Array.isArray(data);
  const entries = isArray
    ? (data as unknown[]).map((v, i) => [String(i), v] as const)
    : Object.entries(data as Record<string, unknown>);

  return (
    <div style={{ paddingLeft: depth * 12 }}>
      <button onClick={() => setOpen((o) => !o)} className="hover:text-white">
        <span className="text-mist-500">{open ? "▾" : "▸"}</span> {label}
        {label && ": "}
        <span className="text-mist-400">{isArray ? `[${entries.length}]` : `{${entries.length}}`}</span>
      </button>
      {open &&
        entries.map(([k, v]) => (
          <JsonNode key={k} data={v} name={isArray ? undefined : k} depth={1} />
        ))}
    </div>
  );
}

export default function JsonFormatter() {
  const [input, setInput] = useState("");
  const [parsed, setParsed] = useState<unknown>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"text" | "tree">("text");
  const [copied, copy] = useCopy();

  // Auto-detect raw JSON pages (content-type application/json renders as <pre>).
  useEffect(() => {
    if (document.contentType === "application/json") {
      setInput(document.body.innerText);
    }
  }, []);

  const parse = (text: string): unknown => {
    setError(null);
    try {
      return JSON.parse(text);
    } catch (e) {
      setError(String((e as Error).message));
      return undefined;
    }
  };

  const format = () => {
    const p = parse(input);
    if (p !== undefined) {
      setInput(JSON.stringify(p, null, 2));
      setParsed(p);
    }
  };
  const minify = () => {
    const p = parse(input);
    if (p !== undefined) {
      setInput(JSON.stringify(p));
      setParsed(p);
    }
  };
  const validate = () => {
    const p = parse(input);
    if (p !== undefined) setError("✓ Valid JSON");
  };

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex flex-wrap gap-2">
        <Btn variant="primary" onClick={format}>Format</Btn>
        <Btn onClick={minify}>Minify</Btn>
        <Btn onClick={validate}>Validate</Btn>
        <Btn
          onClick={() => {
            const p = parse(input);
            if (p !== undefined) {
              setParsed(p);
              setView(view === "tree" ? "text" : "tree");
            }
          }}
        >
          {view === "tree" ? "Text view" : "Tree view"}
        </Btn>
        <Btn className="ml-auto" onClick={() => copy("out", input)} disabled={!input}>
          {copied === "out" ? "copied!" : "Copy"}
        </Btn>
        <Btn onClick={() => downloadText(input, "data.json", "application/json")} disabled={!input}>
          Save
        </Btn>
      </div>

      {error && (
        <p className={`text-[11.5px] ${error.startsWith("✓") ? "text-emerald-300" : "text-rose-300"}`}>
          {error}
        </p>
      )}

      {view === "text" ? (
        <TextArea
          rows={16}
          placeholder='Paste JSON here… (auto-filled on application/json pages)'
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="min-h-0 flex-1"
        />
      ) : (
        <div className="wdp-scroll min-h-0 flex-1 overflow-auto rounded-tool border border-white/[0.06] bg-white/[0.02] p-3 font-code text-[11px] leading-relaxed text-mist-300">
          {parsed !== undefined ? (
            <JsonNode data={parsed} depth={0} />
          ) : (
            <Hint>Nothing parsed yet.</Hint>
          )}
        </div>
      )}
    </div>
  );
}
