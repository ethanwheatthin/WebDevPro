import { useCallback, useEffect, useState } from "react";
import { Btn, Hint, Select, TextArea, useCopy } from "../ui/kit";

type Format = "base64" | "url" | "html" | "jwt" | "sha1" | "sha256";

const FORMATS: { id: Format; label: string; twoWay: boolean }[] = [
  { id: "base64", label: "Base64", twoWay: true },
  { id: "url", label: "URL encoding", twoWay: true },
  { id: "html", label: "HTML entities", twoWay: true },
  { id: "jwt", label: "JWT decode", twoWay: false },
  { id: "sha1", label: "SHA-1 hash", twoWay: false },
  { id: "sha256", label: "SHA-256 hash", twoWay: false },
];

async function hash(algo: "SHA-1" | "SHA-256", text: string): Promise<string> {
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function b64DecodeUnicode(s: string): string {
  return decodeURIComponent(
    Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")))
      .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
      .join(""),
  );
}

function decodeJwt(token: string): string {
  const parts = token.trim().split(".");
  if (parts.length !== 3) throw new Error("Not a JWT (expected 3 dot-separated parts)");
  const header = JSON.parse(b64DecodeUnicode(parts[0]));
  const payload = JSON.parse(b64DecodeUnicode(parts[1]));
  let out = `// Header\n${JSON.stringify(header, null, 2)}\n\n// Payload\n${JSON.stringify(payload, null, 2)}`;
  if (payload.exp) {
    const exp = new Date(payload.exp * 1000);
    out += `\n\n// exp = ${exp.toISOString()} (${exp < new Date() ? "EXPIRED" : "valid"})`;
  }
  return out;
}

const htmlEncode = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const htmlDecode = (s: string) => {
  const el = document.createElement("textarea");
  el.innerHTML = s;
  return el.value;
};

export default function EncoderDecoder() {
  const [format, setFormat] = useState<Format>("base64");
  const [direction, setDirection] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, copy] = useCopy();

  const twoWay = FORMATS.find((f) => f.id === format)!.twoWay;

  const run = useCallback(async () => {
    setError(null);
    if (!input) {
      setOutput("");
      return;
    }
    try {
      let result = "";
      switch (format) {
        case "base64":
          result =
            direction === "encode"
              ? btoa(unescape(encodeURIComponent(input)))
              : b64DecodeUnicode(input.trim());
          break;
        case "url":
          result =
            direction === "encode" ? encodeURIComponent(input) : decodeURIComponent(input);
          break;
        case "html":
          result = direction === "encode" ? htmlEncode(input) : htmlDecode(input);
          break;
        case "jwt":
          result = decodeJwt(input);
          break;
        case "sha1":
          result = await hash("SHA-1", input);
          break;
        case "sha256":
          result = await hash("SHA-256", input);
          break;
      }
      setOutput(result);
    } catch (e) {
      setError(String((e as Error).message ?? e));
      setOutput("");
    }
  }, [format, direction, input]);

  useEffect(() => {
    const t = setTimeout(run, 250);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <Select value={format} onChange={(e) => setFormat(e.target.value as Format)} className="flex-1">
          {FORMATS.map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </Select>
        {twoWay && (
          <div className="flex overflow-hidden rounded-lg border border-white/[0.08]">
            {(["encode", "decode"] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDirection(d)}
                className={`px-2.5 py-1.5 text-[11px] capitalize ${
                  direction === d ? "wdp-active-tool" : "text-mist-500 hover:text-mist-300"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}
      </div>

      <TextArea
        rows={5}
        placeholder={format === "jwt" ? "Paste a JWT token…" : "Input…"}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      <div className="relative">
        <TextArea rows={6} readOnly value={output} placeholder="Output appears here…" />
        {output && (
          <div className="absolute right-2 top-2">
            <Btn onClick={() => copy("out", output)}>
              {copied === "out" ? "copied!" : "Copy"}
            </Btn>
          </div>
        )}
      </div>
      {(format === "sha1" || format === "sha256") && (
        <Hint>Hashes are one-way — there is no “decode”.</Hint>
      )}
    </div>
  );
}
