import { useEffect, useState } from "react";
import { bgFetch } from "../lib/messaging";
import { downloadDataUrl } from "../lib/download";
import { Btn, Hint, Select, Spinner, TextArea } from "../ui/kit";

export default function QrCodeGenerator() {
  const [text, setText] = useState(location.href);
  const [size, setSize] = useState("300");
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generated via a keyless public QR API, fetched through the background
  // worker and inlined as a data URL so it can be downloaded locally.
  useEffect(() => {
    const t = setTimeout(async () => {
      if (!text.trim()) {
        setDataUrl(null);
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const api = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&format=png&data=${encodeURIComponent(text)}`;
        const res = await bgFetch(api, undefined, { bodyType: "base64", timeoutMs: 15_000 });
        if (res.status !== 200) throw new Error(`QR service returned HTTP ${res.status}`);
        setDataUrl(`data:image/png;base64,${res.body}`);
      } catch (e) {
        setError(String((e as Error).message ?? e));
        setDataUrl(null);
      } finally {
        setBusy(false);
      }
    }, 400);
    return () => clearTimeout(t);
  }, [text, size]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <TextArea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="URL or any text…"
      />
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-mist-500">Size</span>
        <Select value={size} onChange={(e) => setSize(e.target.value)}>
          <option value="200">200 × 200</option>
          <option value="300">300 × 300</option>
          <option value="500">500 × 500</option>
          <option value="800">800 × 800</option>
        </Select>
        {busy && <Spinner />}
      </div>

      {error && <p className="text-[11.5px] text-rose-300">{error}</p>}

      {dataUrl && (
        <>
          <div className="flex justify-center rounded-tool border border-white/[0.08] bg-white p-4">
            <img src={dataUrl} alt="QR code" className="max-h-56" />
          </div>
          <Btn
            variant="primary"
            onClick={() => downloadDataUrl(dataUrl, "qr-code.png")}
          >
            Download PNG
          </Btn>
        </>
      )}
      <Hint>Pre-filled with the current page URL — edit the text to encode anything.</Hint>
    </div>
  );
}
