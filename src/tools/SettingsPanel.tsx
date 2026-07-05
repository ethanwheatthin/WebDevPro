import { useState } from "react";
import { PinIcon } from "../ui/Icons";
import { TOOLS, MAX_TOOLBAR_TOOLS, type ToolId, type ToolCategory } from "../ui/registry";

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

const TOOL_CATEGORIES: ToolCategory[] = [
  "Core",
  "Content & Editing",
  "Analysis & Audit",
  "Productivity",
  "Visual & Design",
  "Social",
];

interface SettingsPanelProps {
  accent: AccentId;
  onAccentChange: (id: AccentId) => void;
  onQuitOverlay: () => void;
  pinnedTools: ToolId[];
  onTogglePin: (id: ToolId) => void;
}

export default function SettingsPanel({
  accent,
  onAccentChange,
  onQuitOverlay,
  pinnedTools,
  onTogglePin,
}: SettingsPanelProps) {
  const [tab, setTab] = useState<"general" | "tools">("general");

  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div className="flex gap-0.5 border-b border-white/[0.06] text-white px-4 pt-3 pb-0 shrink-0">
        {(["general", "tools"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 text-[11.5px] font-medium rounded-t transition-colors capitalize ${
              tab === t
                ? "text-mist-200 border-b-2 border-[var(--wdp-accent)] -mb-px"
                : "text-mist-500 hover:text-mist-300"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "general" && (
        <div className="flex flex-col gap-5 p-4 overflow-auto wdp-scroll flex-1">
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
                    className="h-4 w-4 rounded-full shrink-0"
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
      )}

      {tab === "tools" && (
        <div className="flex flex-col flex-1 min-h-0">
          {/* Sticky counter */}
          <div className="shrink-0 px-4 pt-3 pb-2 border-b border-white/[0.06]">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] text-mist-400">
                Pinned to toolbar
              </p>
              <span
                className={`text-[11.5px] font-semibold tabular-nums ${
                  pinnedTools.length >= MAX_TOOLBAR_TOOLS ? "text-amber-400" : "wdp-accent-text"
                }`}
              >
                {pinnedTools.length} / {MAX_TOOLBAR_TOOLS}
              </span>
            </div>
            {pinnedTools.length >= MAX_TOOLBAR_TOOLS && (
              <p className="mt-1 text-[10.5px] text-amber-400/70">
                Toolbar full — unpin a tool to add another.
              </p>
            )}
          </div>

          {/* Tool list */}
          <div className="wdp-scroll flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-4">
            {TOOL_CATEGORIES.map((cat) => {
              const tools = TOOLS.filter((t) => t.category === cat);
              if (!tools.length) return null;
              return (
                <div key={cat}>
                  <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-500">
                    {cat}
                  </h3>
                  <div className="flex flex-col gap-0.5">
                    {tools.map((tool) => {
                      const isPinned = pinnedTools.includes(tool.id);
                      const isFull = !isPinned && pinnedTools.length >= MAX_TOOLBAR_TOOLS;
                      const Icon = tool.icon;
                      return (
                        <div
                          key={tool.id}
                          className="flex items-center gap-2.5 rounded-tool px-2 py-1.5 hover:bg-white/[0.04] transition-colors"
                        >
                          <span className={isPinned ? "wdp-accent-text" : "text-mist-500"}>
                            <Icon size={14} />
                          </span>
                          <span className={`flex-1 text-[12px] ${isPinned ? "text-mist-300" : "text-mist-500"}`}>
                            {tool.name}
                          </span>
                          {tool.tier === "pro" && (
                            <span className="text-[9px] font-semibold uppercase tracking-wider text-mist-500/50 px-1.5 py-0.5 rounded border border-white/[0.06]">
                              pro
                            </span>
                          )}
                          <button
                            title={
                              isPinned
                                ? "Remove from toolbar"
                                : isFull
                                ? `Toolbar full (${MAX_TOOLBAR_TOOLS}/${MAX_TOOLBAR_TOOLS})`
                                : "Pin to toolbar"
                            }
                            disabled={isFull}
                            onClick={() => onTogglePin(tool.id)}
                            className={`flex h-6 w-6 items-center justify-center rounded transition-colors ${
                              isPinned
                                ? "wdp-accent-text bg-white/[0.06] hover:bg-white/[0.1]"
                                : isFull
                                ? "cursor-not-allowed text-mist-500/30"
                                : "text-mist-500 hover:text-mist-300 hover:bg-white/[0.06]"
                            }`}
                          >
                            <PinIcon size={12} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
