import { useRef, useState } from "react";
import { GridIcon, GearIcon, ChevronRightIcon } from "./Icons";
import { TOOLBAR_TOOLS, type ToolId } from "./registry";

interface ToolbarProps {
  activeTool: ToolId | null;
  onSelect: (id: ToolId) => void;
  pinnedTools: ToolId[];
}

interface TooltipState {
  name: string;
  top: number;
}

export default function Toolbar({ activeTool, onSelect, pinnedTools }: ToolbarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const showTooltip = (name: string, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({ name, top: rect.top + rect.height / 2 });
  };

  const btn = (
    id: ToolId,
    name: string,
    Icon: React.ComponentType<{ size?: number }>,
  ) => {
    const active = id === activeTool;
    return (
      <button
        key={id}
        aria-label={name}
        aria-pressed={active}
        onMouseEnter={(e) => showTooltip(name, e)}
        onMouseLeave={() => setTooltip(null)}
        onClick={() => {
          setTooltip(null);
          onSelect(id);
        }}
        className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full transition-colors duration-150 ${
          active
            ? "wdp-active-tool"
            : "text-mist-500 hover:text-mist-300 hover:bg-white/[0.07]"
        }`}
      >
        <Icon size={16} />
      </button>
    );
  };

  const visibleTools = TOOLBAR_TOOLS(pinnedTools);

  // Calculate tooltip right offset from the toolbar's left edge
  const tooltipRight = (() => {
    if (!containerRef.current) return 60;
    const rect = containerRef.current.getBoundingClientRect();
    return window.innerWidth - rect.left + 8;
  })();

  return (
    <>
      {/* Floating tooltip rendered outside the toolbar so overflow never clips it */}
      {tooltip && !collapsed && (
        <div
          className="pointer-events-none fixed z-[10000] -translate-y-1/2"
          style={{ right: tooltipRight, top: tooltip.top }}
        >
          <div
            className="rounded-lg border border-white/[0.1] px-2.5 py-[5px] text-[11.5px] font-medium text-white whitespace-nowrap shadow-2xl"
            style={{
              background: "rgba(10,13,20,0.96)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            {tooltip.name}
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className="wdp-glass fixed right-3 top-1/2 flex -translate-y-1/2 flex-col items-center gap-0.5 rounded-[24px] px-[5px] py-2"
        style={{ zIndex: 9999, maxHeight: "min(90vh, 840px)" }}
        role="toolbar"
        aria-label="WebDev Pro tools"
      >
        {/* Collapse toggle */}
        <button
          onMouseEnter={(e) => showTooltip(collapsed ? "Expand" : "Collapse", e)}
          onMouseLeave={() => setTooltip(null)}
          onClick={() => {
            setTooltip(null);
            setCollapsed((c) => !c);
          }}
          className="flex h-[30px] w-[34px] shrink-0 items-center justify-center rounded-full text-mist-500/60 hover:text-mist-300 hover:bg-white/[0.07] transition-all duration-200"
        >
          <ChevronRightIcon
            size={12}
            style={{
              transform: collapsed ? "rotate(0deg)" : "rotate(180deg)",
              transition: "transform 220ms ease",
            }}
          />
        </button>

        {!collapsed && (
          <>
            <div className="my-0.5 h-px w-[22px] shrink-0 bg-white/[0.08]" aria-hidden />

            {/* Scrollable tool list */}
            <div className="wdp-scroll flex min-h-0 flex-col items-center gap-0.5 overflow-y-auto overflow-x-hidden">
              {btn("launcher", "All Tools", GridIcon)}
              {visibleTools.map((t) => btn(t.id, t.name, t.icon))}
            </div>

            <div className="my-0.5 h-px w-[22px] shrink-0 bg-white/[0.08]" aria-hidden />
            {btn("settings", "Settings", GearIcon)}
          </>
        )}
      </div>
    </>
  );
}
