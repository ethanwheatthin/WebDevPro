import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 16, ...rest }: IconProps): SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    ...rest,
  };
}

export const CursorIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 3l7.5 16 2.2-6.3L21 10.5 5 3z" />
  </svg>
);

export const SmartphoneIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
    <path d="M11 18.5h2" />
  </svg>
);

export const PaletteIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 21a9 9 0 1 1 9-9c0 2.2-1.8 3-3.2 3H16a2 2 0 0 0-1.5 3.3c.5.6.3 1.7-.6 2A9 9 0 0 1 12 21z" />
    <circle cx="7.8" cy="12" r="0.6" fill="currentColor" />
    <circle cx="9.5" cy="8" r="0.6" fill="currentColor" />
    <circle cx="13.5" cy="6.5" r="0.6" fill="currentColor" />
    <circle cx="17" cy="9" r="0.6" fill="currentColor" />
  </svg>
);

export const ImageIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M21 16.5l-4.5-4.5L7 21" />
  </svg>
);

export const TypeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 6V4.5h14V6" />
    <path d="M12 4.5V19.5" />
    <path d="M9.5 19.5h5" />
  </svg>
);

export const GearIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M19.2 12a7.2 7.2 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7.4 7.4 0 0 0-2-1.2L14.4 3h-4l-.4 2.5a7.4 7.4 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5a7.2 7.2 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-1a7.4 7.4 0 0 0 2 1.2l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.06-.4.1-.8.1-1.2z" />
  </svg>
);

export const PinIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 3.5h6l-1 6 3 3.5H7l3-3.5-1-6z" />
    <path d="M12 13v7" />
  </svg>
);

export const XIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const RotateIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M20 11a8 8 0 1 0-2.3 6.3" />
    <path d="M20 5.5V11h-5.5" />
  </svg>
);

export const RefreshIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 12a8 8 0 0 1 14-5.3L20 8.5" />
    <path d="M20 4v4.5h-4.5" />
    <path d="M20 12a8 8 0 0 1-14 5.3L4 15.5" />
    <path d="M4 20v-4.5h4.5" />
  </svg>
);

export const PlusIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const CopyIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
  </svg>
);

export const HashIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9.5 4L7.5 20M16.5 4l-2 16M4.5 9h15M4 15h15" />
  </svg>
);

export const DropletIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3.5s5.5 6.2 5.5 10.2a5.5 5.5 0 1 1-11 0C6.5 9.7 12 3.5 12 3.5z" />
  </svg>
);

export const BracesIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8.5 4.5c-1.6 0-2.2.8-2.2 2.2v2.6c0 1.1-.6 1.8-1.8 2v.4c1.2.2 1.8.9 1.8 2v2.6c0 1.4.6 2.2 2.2 2.2" />
    <path d="M15.5 4.5c1.6 0 2.2.8 2.2 2.2v2.6c0 1.1.6 1.8 1.8 2v.4c-1.2.2-1.8.9-1.8 2v2.6c0 1.4-.6 2.2-2.2 2.2" />
  </svg>
);

export const PowerIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3.5V11" />
    <path d="M16.8 6.4a7 7 0 1 1-9.6 0" />
  </svg>
);

export const RowsIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="4.5" width="16" height="5.5" rx="1.5" />
    <rect x="4" y="14" width="16" height="5.5" rx="1.5" />
  </svg>
);

export const GridIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M12 4v16M4 12h16" />
  </svg>
);

export const GripIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="9" cy="6" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="6" r="1" fill="currentColor" stroke="none" />
    <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="9" cy="18" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="18" r="1" fill="currentColor" stroke="none" />
  </svg>
);
