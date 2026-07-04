import type { ComponentType } from "react";
import {
  CursorIcon,
  SmartphoneIcon,
  PaletteIcon,
  ImageIcon,
  TypeIcon,
  GearIcon,
} from "./Icons";

export type ToolId =
  | "inspector"
  | "responsive"
  | "palette"
  | "assets"
  | "typography"
  | "settings";

export interface ToolDef {
  id: ToolId;
  name: string;
  icon: ComponentType<{ size?: number }>;
}

export const TOOLS: ToolDef[] = [
  { id: "inspector", name: "CSS Inspector", icon: CursorIcon },
  { id: "responsive", name: "Responsive Viewer", icon: SmartphoneIcon },
  { id: "palette", name: "Color Palette", icon: PaletteIcon },
  { id: "assets", name: "Asset Explorer", icon: ImageIcon },
  { id: "typography", name: "Typography Audit", icon: TypeIcon },
  { id: "settings", name: "Settings", icon: GearIcon },
];

interface ToolbarProps {
  activeTool: ToolId | null;
  onSelect: (id: ToolId) => void;
}

export default function Toolbar({ activeTool, onSelect }: ToolbarProps) {
  return (
    <div
      className="wdp-glass fixed right-3 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 rounded-full px-1.5 py-2.5"
      style={{ zIndex: 9999 }}
      role="toolbar"
      aria-label="WebDev Pro tools"
    >
      {TOOLS.map(({ id, name, icon: Icon }) => {
        const active = id === activeTool;
        return (
          <button
            key={id}
            title={name}
            aria-pressed={active}
            onClick={() => onSelect(id)}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-150 ${
              active
                ? "wdp-active-tool"
                : "text-mist-500 hover:text-mist-300 hover:bg-white/5"
            }`}
          >
            <Icon size={17} />
          </button>
        );
      })}
    </div>
  );
}
