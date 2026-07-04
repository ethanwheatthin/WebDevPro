export type AccentId = "aurora" | "ember" | "meadow" | "orchid";

export interface AccentDef {
  id: AccentId;
  label: string;
  color: string;
  strong: string;
  soft: string;
  glow: string;
}

export const ACCENTS: AccentDef[] = [
  {
    id: "aurora",
    label: "Aurora (cyan)",
    color: "#22d3ee",
    strong: "#06b6d4",
    soft: "rgba(34, 211, 238, 0.14)",
    glow: "rgba(34, 211, 238, 0.45)",
  },
  {
    id: "ember",
    label: "Ember (amber)",
    color: "#fbbf24",
    strong: "#f59e0b",
    soft: "rgba(251, 191, 36, 0.14)",
    glow: "rgba(251, 191, 36, 0.45)",
  },
  {
    id: "meadow",
    label: "Meadow (green)",
    color: "#4ade80",
    strong: "#22c55e",
    soft: "rgba(74, 222, 128, 0.14)",
    glow: "rgba(74, 222, 128, 0.45)",
  },
  {
    id: "orchid",
    label: "Orchid (pink)",
    color: "#f472b6",
    strong: "#ec4899",
    soft: "rgba(244, 114, 182, 0.14)",
    glow: "rgba(244, 114, 182, 0.45)",
  },
];

interface SettingsPanelProps {
  accent: AccentId;
  onAccentChange: (id: AccentId) => void;
  onQuitOverlay: () => void;
}

export default function SettingsPanel({
  accent,
  onAccentChange,
  onQuitOverlay,
}: SettingsPanelProps) {
  return (
    <div className="flex flex-col gap-5 p-4">
      <div>
        <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-500">
          Accent theme
        </h3>
        <div className="flex flex-col gap-1.5">
          {ACCENTS.map((a) => (
            <button
              key={a.id}
              onClick={() => onAccentChange(a.id)}
              className={`flex items-center gap-3 rounded-tool border px-3 py-2 text-left text-[12px] transition-colors ${
                accent === a.id
                  ? "border-white/[0.15] bg-white/[0.06] text-mist-300"
                  : "border-white/[0.06] text-mist-500 hover:bg-white/[0.04]"
              }`}
            >
              <span
                className="h-4 w-4 rounded-full"
                style={{
                  background: a.color,
                  boxShadow: accent === a.id ? `0 0 10px ${a.glow}` : "none",
                }}
              />
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-500">
          Shortcuts
        </h3>
        <div className="flex flex-col gap-1.5 text-[11.5px] text-mist-500">
          <div className="flex justify-between">
            <span>Toggle overlay</span>
            <span className="wdp-kbd">Alt Shift W</span>
          </div>
          <div className="flex justify-between">
            <span>Switch tool</span>
            <span className="wdp-kbd">⌘ / Ctrl K</span>
          </div>
          <div className="flex justify-between">
            <span>Close tool</span>
            <span className="wdp-kbd">Esc</span>
          </div>
        </div>
      </div>

      <button
        onClick={onQuitOverlay}
        className="rounded-tool border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-[12px] text-mist-400 hover:bg-white/[0.07] hover:text-mist-300"
      >
        Quit WebDev Pro on this page
      </button>

      <p className="text-center text-[10px] text-mist-500/60">
        WebDev Pro v0.1.0 · Aurora theme
      </p>
    </div>
  );
}
