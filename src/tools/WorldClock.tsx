import { useEffect, useState } from "react";
import { Btn, Empty, Hint, Select } from "../ui/kit";

const DEFAULT_ZONES = ["America/New_York", "Europe/London", "Asia/Tokyo"];

// Intl.supportedValuesOf is missing from the configured TS lib target.
const supportedValuesOf = (Intl as unknown as {
  supportedValuesOf?: (key: string) => string[];
}).supportedValuesOf;

const ALL_ZONES: string[] = supportedValuesOf
  ? supportedValuesOf("timeZone")
  : DEFAULT_ZONES;

function zoneInfo(zone: string, now: Date) {
  const time = new Intl.DateTimeFormat(undefined, {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(now);
  const date = new Intl.DateTimeFormat(undefined, {
    timeZone: zone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(now);
  const offset =
    new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "shortOffset" })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName")?.value ?? "";
  return { time, date, offset };
}

export default function WorldClock() {
  const [zones, setZones] = useState<string[]>(DEFAULT_ZONES);
  const [picker, setPicker] = useState("");
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    chrome.storage?.sync?.get("wdp-clock-zones").then((r) => {
      if (Array.isArray(r?.["wdp-clock-zones"]) && r["wdp-clock-zones"].length)
        setZones(r["wdp-clock-zones"]);
    }).catch(() => {});
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const save = (next: string[]) => {
    setZones(next);
    chrome.storage?.sync?.set({ "wdp-clock-zones": next }).catch(() => {});
  };

  const local = zoneInfo(Intl.DateTimeFormat().resolvedOptions().timeZone, now);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="rounded-tool border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-center">
        <p className="font-code text-[26px] font-semibold wdp-accent-text">{local.time}</p>
        <p className="text-[11px] text-mist-500">
          Local — {local.date} ({local.offset})
        </p>
      </div>

      <div className="flex gap-2">
        <Select value={picker} onChange={(e) => setPicker(e.target.value)} className="flex-1">
          <option value="">Add a timezone…</option>
          {ALL_ZONES.map((z) => (
            <option key={z} value={z}>{z.replace(/_/g, " ")}</option>
          ))}
        </Select>
        <Btn
          variant="primary"
          disabled={!picker || zones.includes(picker)}
          onClick={() => {
            save([...zones, picker]);
            setPicker("");
          }}
        >
          Add
        </Btn>
      </div>

      {zones.length === 0 ? (
        <Empty>No pinned timezones.</Empty>
      ) : (
        <div className="flex flex-col gap-1.5">
          {zones.map((z) => {
            const info = zoneInfo(z, now);
            return (
              <div key={z} className="flex items-center gap-3 rounded-tool border border-white/[0.06] px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] text-mist-300">
                    {z.split("/").pop()?.replace(/_/g, " ")}
                  </p>
                  <p className="text-[10px] text-mist-500">
                    {info.date} · {info.offset}
                  </p>
                </div>
                <span className="font-code text-[16px] text-mist-300">{info.time}</span>
                <button
                  onClick={() => save(zones.filter((x) => x !== z))}
                  className="text-[10px] text-mist-500 hover:text-rose-300"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}
      <Hint>Pinned zones sync across your browsers via chrome.storage.sync.</Hint>
    </div>
  );
}
