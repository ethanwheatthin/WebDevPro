import { GridIcon, GearIcon } from "./Icons";
import { TOOLBAR_TOOLS, type ToolId } from "./registry";

interface ToolbarProps {
  activeTool: ToolId | null;
  onSelect: (id: ToolId) => void;
}

/**
 * Pill toolbar fixed to the right edge. With 50+ tools the middle section
 * scrolls; the All-Tools launcher and Settings stay pinned at the ends.
 */
export default function Toolbar({ activeTool, onSelect }: ToolbarProps) {
  const btn = (
    id: ToolId,
    name: string,
    Icon: React.ComponentType<{ size?: number }>,
  ) => {
    const active = id === activeTool;
    return (
      <button
        key={id}
        title={name}
        aria-pressed={active}
        onClick={() => onSelect(id)}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-150 ${
          active
            ? "wdp-active-tool"
            : "text-mist-500 hover:text-mist-300 hover:bg-white/5"
        }`}
      >
        <Icon size={17} />
      </button>
    );
  };

  return (
    <div
      className="wdp-glass fixed right-3 top-1/2 flex -translate-y-1/2 flex-col items-center gap-1 rounded-full px-1.5 py-2.5"
      style={{ zIndex: 9999, maxHeight: "min(82vh, 720px)" }}
      role="toolbar"
      aria-label="WebDev Pro tools"
    >
      {btn("launcher", "All Tools (search)", GridIcon)}
      <div className="my-0.5 h-px w-5 shrink-0 bg-white/10" aria-hidden />
      <div className="wdp-scroll flex min-h-0 flex-col items-center gap-1 overflow-y-auto overflow-x-hidden">
        {TOOLBAR_TOOLS().map((t) => btn(t.id, t.name, t.icon))}
      </div>
      <div className="my-0.5 h-px w-5 shrink-0 bg-white/10" aria-hidden />
      {btn("settings", "Settings", GearIcon)}
    </div>
  );
}
