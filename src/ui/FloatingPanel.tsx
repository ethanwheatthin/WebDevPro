import { useState, type ReactNode } from "react";
import { useDraggable } from "../hooks/useDraggable";
import { PinIcon, AnchorIcon, XIcon } from "./Icons";
import { MAX_TOOLBAR_TOOLS, type ToolDef, type ToolId } from "./registry";

interface FloatingPanelProps {
  tool: ToolDef;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
  pinnedTools: ToolId[];
  onTogglePin: (id: ToolId) => void;
}

const isMac =
  typeof navigator !== "undefined" && /Mac|iP(hone|ad|od)/.test(navigator.platform);

export default function FloatingPanel({
  tool,
  onClose,
  wide = false,
  children,
  pinnedTools,
  onTogglePin,
}: FloatingPanelProps) {
  const { pos, onDragHandlePointerDown } = useDraggable({
    x: wide ? 80 : Math.max(window.innerWidth - 460, 24),
    y: wide ? 48 : 80,
  });
  // Viewport-pinned (default) = fixed: stays put while the page scrolls underneath.
  // Unpinned = absolute: the panel scrolls away with the document.
  const [pinned, setPinned] = useState(true);

  const isShell = tool.category === "Shell";
  const isToolbarPinned = pinnedTools.includes(tool.id);
  const canPin = !isToolbarPinned && pinnedTools.length >= MAX_TOOLBAR_TOOLS;

  const Icon = tool.icon;

  return (
    <div
      className="wdp-glass wdp-fade-in flex flex-col rounded-panel overflow-hidden"
      style={{
        position: pinned ? "fixed" : "absolute",
        zIndex: 9000,
        left: pos.x - 50,
        top: pinned ? pos.y : pos.y + window.scrollY,
        width: wide ? "min(1180px, calc(100vw - 140px))" : 400,
        height: wide ? "min(760px, calc(100vh - 96px))" : 560,
      }}
    >
      {/* Header */}
      <div
        onPointerDown={onDragHandlePointerDown}
        className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-white/[0.06] cursor-grab active:cursor-grabbing select-none shrink-0"
      >
        <span className="wdp-accent-text">
          <Icon size={16} />
        </span>
        <span className="text-[13px] font-semibold text-mist-300 tracking-wide">
          {tool.name}
        </span>
        <span className="wdp-status-dot" aria-hidden />
        <div className="ml-auto flex items-center gap-1">
          {!isShell && (
            <button
              title={
                isToolbarPinned
                  ? "Remove from toolbar"
                  : canPin
                  ? `Toolbar full (${MAX_TOOLBAR_TOOLS}/${MAX_TOOLBAR_TOOLS}) — remove another first`
                  : "Pin to toolbar"
              }
              onClick={() => !canPin && onTogglePin(tool.id)}
              disabled={canPin}
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                isToolbarPinned
                  ? "wdp-accent-text bg-white/[0.06]"
                  : canPin
                  ? "cursor-not-allowed text-mist-500/40"
                  : "text-mist-500 hover:text-mist-300 hover:bg-white/5"
              }`}
            >
              <PinIcon size={14} />
            </button>
          )}
          <button
            title={pinned ? "Unpin (scroll with page)" : "Anchor to viewport"}
            onClick={() => setPinned((p) => !p)}
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
              pinned
                ? "text-mist-400 bg-white/[0.04]"
                : "text-mist-500 hover:text-mist-300 hover:bg-white/5"
            }`}
          >
            <AnchorIcon size={14} />
          </button>
          <button
            title="Close"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-mist-500 hover:text-mist-300 hover:bg-white/5 transition-colors"
          >
            <XIcon size={14} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="wdp-scroll flex-1 min-h-0 overflow-auto">{children}</div>

      {/* Footer */}
      <div className="flex items-center gap-4 px-3.5 py-2 border-t border-white/[0.06] shrink-0 text-[11px] text-mist-500">
        <span className="flex items-center gap-1.5">
          <span className="wdp-kbd">Esc</span> close
        </span>
        <span className="flex items-center gap-1.5">
          <span className="wdp-kbd">{isMac ? "⌘K" : "Ctrl K"}</span> switch tool
        </span>
      </div>
    </div>
  );
}
