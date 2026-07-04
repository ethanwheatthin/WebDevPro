import { useMemo, useState } from "react";
import { TOOLS, type ToolCategory, type ToolId } from "./registry";
import { TextInput, Badge } from "./kit";

interface LauncherProps {
  onLaunch: (id: ToolId) => void;
}

const CATEGORY_ORDER: ToolCategory[] = [
  "Core",
  "Content & Editing",
  "Analysis & Audit",
  "Productivity",
  "Visual & Design",
  "Social",
];

/** Searchable grid of every registered tool. */
export default function Launcher({ onLaunch }: LauncherProps) {
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const query = q.trim().toLowerCase();
    const visible = TOOLS.filter(
      (t) =>
        t.category !== "Shell" &&
        (!query || t.name.toLowerCase().includes(query)),
    );
    return CATEGORY_ORDER.map((cat) => ({
      cat,
      tools: visible.filter((t) => t.category === cat),
    })).filter((g) => g.tools.length > 0);
  }, [q]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <TextInput
        autoFocus
        placeholder="Search tools…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {groups.map(({ cat, tools }) => (
        <div key={cat}>
          <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-500">
            {cat}
          </h3>
          <div className="grid grid-cols-2 gap-1.5">
            {tools.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => onLaunch(t.id)}
                  className="flex items-center gap-2.5 rounded-tool border border-white/[0.06] px-2.5 py-2 text-left text-[11.5px] text-mist-400 transition-colors hover:bg-white/[0.05] hover:text-mist-300"
                >
                  <span className="wdp-accent-text shrink-0">
                    <Icon size={15} />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{t.name}</span>
                  {t.tier === "pro" && <Badge>pro</Badge>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {groups.length === 0 && (
        <p className="py-6 text-center text-[11.5px] text-mist-500">
          No tools match “{q}”.
        </p>
      )}
    </div>
  );
}
