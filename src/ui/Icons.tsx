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

export const PipetteIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M14.5 6.5l3 3L8 19l-3.5 1 1-3.5 9-10z" />
    <path d="M13 5l2.5-2.5c.8-.8 2.2-.8 3 0s.8 2.2 0 3L16 8" />
  </svg>
);

export const ImagesIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="6" y="6" width="15" height="12" rx="2" />
    <path d="M3 8v9a2.5 2.5 0 0 0 2.5 2.5H17" />
    <circle cx="10.5" cy="10" r="1.3" />
    <path d="M21 15l-3.5-3.5L11 18" />
  </svg>
);

export const CameraIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2L9 4.8h6L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5v-9z" />
    <circle cx="12" cy="12.8" r="3.2" />
  </svg>
);

export const RulerIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="2.5" y="14" width="19" height="6.5" rx="1.5" transform="rotate(-35 12 17)" />
    <path d="M8.5 15.5l1.4 2M11.6 13.3l1 1.5M14.7 11.1l1.4 2M17.8 8.9l1 1.5" />
  </svg>
);

export const ScraperIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8 4H5.5A1.5 1.5 0 0 0 4 5.5V8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M16 20h2.5a1.5 1.5 0 0 0 1.5-1.5V16" />
    <path d="M8 10h8M8 14h5" />
  </svg>
);

export const ExportIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M11 5H5.5A1.5 1.5 0 0 0 4 6.5v12A1.5 1.5 0 0 0 5.5 20h12a1.5 1.5 0 0 0 1.5-1.5V13" />
    <path d="M14 4h6v6M20 4l-9 9" />
  </svg>
);

export const SwapIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 8h13M14 4.5L17.5 8 14 11.5" />
    <path d="M20 16H7M10 12.5L6.5 16l3.5 3.5" />
  </svg>
);

export const LayersIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3.5L21 8l-9 4.5L3 8l9-4.5z" />
    <path d="M4.5 12.5L12 16.2l7.5-3.7" />
    <path d="M4.5 16.5L12 20.2l7.5-3.7" />
  </svg>
);

export const PencilIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 20l1-4L16.5 4.5c.8-.8 2.2-.8 3 0s.8 2.2 0 3L8 19l-4 1z" />
    <path d="M14.5 6.5l3 3" />
  </svg>
);

export const ListIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <circle cx="4.5" cy="6" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="18" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);

export const GlobeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.5 2.3 3.8 5.2 3.8 8.5s-1.3 6.2-3.8 8.5c-2.5-2.3-3.8-5.2-3.8-8.5s1.3-6.2 3.8-8.5z" />
  </svg>
);

export const MoveIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3v18M3 12h18" />
    <path d="M9.5 5.5L12 3l2.5 2.5M9.5 18.5L12 21l2.5-2.5M5.5 9.5L3 12l2.5 2.5M18.5 9.5L21 12l-2.5 2.5" />
  </svg>
);

export const TrashIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4.5 6.5h15M9.5 6V4.5A1.5 1.5 0 0 1 11 3h2a1.5 1.5 0 0 1 1.5 1.5V6" />
    <path d="M6.5 6.5l1 12.5c.05 1 .8 1.5 1.6 1.5h5.8c.8 0 1.55-.5 1.6-1.5l1-12.5" />
    <path d="M10 10.5v6M14 10.5v6" />
  </svg>
);

export const ReplaceIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3.5" y="3.5" width="8" height="8" rx="1.5" />
    <rect x="12.5" y="12.5" width="8" height="8" rx="1.5" />
    <path d="M15 5.5h3A1.5 1.5 0 0 1 19.5 7v2.5M17.7 7.7L19.5 9.5l1.8-1.8" />
  </svg>
);

export const TreeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="3.5" width="6" height="4.5" rx="1.2" />
    <rect x="13" y="10" width="6" height="4.5" rx="1.2" />
    <rect x="13" y="17" width="6" height="4.2" rx="1.2" transform="translate(0 -1)" />
    <path d="M7 8v9.5c0 1 .6 1.6 1.6 1.6H13M7 10.5c0 1 .6 1.7 1.6 1.7H13" />
  </svg>
);

export const SearchIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L21 21" />
  </svg>
);

export const A11yIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="5" r="1.8" />
    <path d="M4.5 9c2.5.8 5 1.2 7.5 1.2S17 9.8 19.5 9" />
    <path d="M12 10.2V14l-2.8 6M12 14l2.8 6" />
  </svg>
);

export const GaugeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 15.5a8 8 0 1 1 16 0" />
    <path d="M12 15.5l4-5" />
    <circle cx="12" cy="15.5" r="1.2" />
  </svg>
);

export const CardIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <path d="M3.5 12h17" />
    <path d="M6.5 15.5h6M6.5 8h3" />
  </svg>
);

export const BrokenLinkIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 15l-2 2a3.5 3.5 0 0 1-5-5l.5-.5" transform="translate(2 2)" />
    <path d="M13 7l2-2a3.5 3.5 0 0 1 5 5l-.5.5" />
    <path d="M8.5 5V2.8M5 8.5H2.8M15.5 19v2.2M19 15.5h2.2" />
  </svg>
);

export const RouteIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="5.5" cy="18.5" r="2" />
    <circle cx="18.5" cy="5.5" r="2" />
    <path d="M7.5 18.5H14a3 3 0 0 0 0-6H9.5a3 3 0 0 1 0-6h7" />
  </svg>
);

export const MarkdownIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="2.5" y="6" width="19" height="12" rx="2" />
    <path d="M5.5 15v-6l2.5 3 2.5-3v6" />
    <path d="M17 9v6M14.8 13l2.2 2.2L19.2 13" />
  </svg>
);

export const CookieIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M20.5 12.5a8.5 8.5 0 1 1-9-9c-.4 1.8.7 3.3 2.4 3.5-.2 2 1.4 3.6 3.4 3.4.2 1.6 1.5 2.5 3.2 2.1z" />
    <circle cx="9" cy="10" r="0.7" fill="currentColor" stroke="none" />
    <circle cx="12" cy="15" r="0.7" fill="currentColor" stroke="none" />
    <circle cx="8" cy="15.5" r="0.7" fill="currentColor" stroke="none" />
  </svg>
);

export const BroomIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M13.5 10.5L20 4" />
    <path d="M9 21c-2.5 0-4.5-.6-5.5-1.5L8 14l5.5-3.5 2 2L12 18c-.5 1.8-1.5 3-3 3z" />
    <path d="M6 17.5l3 3" />
  </svg>
);

export const TableIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
    <path d="M3.5 9.5h17M3.5 14.5h17M10 9.5V19.5M15.5 9.5v10" />
  </svg>
);

export const ExternalIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3.5" y="6.5" width="8" height="5" rx="1.2" />
    <rect x="3.5" y="14.5" width="8" height="5" rx="1.2" />
    <path d="M15 9h5.5M18 6l2.5 3L18 12M15 17h5.5M18 14l2.5 3-2.5 3" />
  </svg>
);

export const CheckSquareIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="4" width="16" height="16" rx="2.5" />
    <path d="M8.5 12l2.5 2.5 4.8-5" />
  </svg>
);

export const BookIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 6.5C10.5 5 8.5 4.5 4 4.5v14c4.5 0 6.5.5 8 2 1.5-1.5 3.5-2 8-2v-14c-4.5 0-6.5.5-8 2z" />
    <path d="M12 6.5v14" />
  </svg>
);

export const SendIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M20.5 3.5L3.5 10.5l6.5 3 3 6.5 7.5-16.5z" />
    <path d="M10 13.5l5-5" />
  </svg>
);

export const MailIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
    <path d="M4.5 7.5l7.5 5.5 7.5-5.5" />
  </svg>
);

export const CoinIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M14.8 9.2c-.5-.9-1.5-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2.1 0 2.9 5.8 1.3 5.8 4.2 0 1.3-1.3 2.1-3 2.1-1.4 0-2.5-.6-3-1.5" />
    <path d="M12 6v2M12 16.5v1.8" />
  </svg>
);

export const FileDownIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5l-5-5z" />
    <path d="M13.5 3.5v5h5" />
    <path d="M12 11v6M9.5 14.8l2.5 2.4 2.5-2.4" />
  </svg>
);

export const NoteIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4.5 4.5h15v10l-5 5h-10v-15z" />
    <path d="M14.5 19.5v-5h5" />
    <path d="M8 9h8M8 12.5h5" />
  </svg>
);

export const TabsIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M7 8V5.5A1.5 1.5 0 0 1 8.5 4h10A1.5 1.5 0 0 1 20 5.5v10A1.5 1.5 0 0 1 18.5 17H16" />
    <rect x="4" y="8" width="12" height="12" rx="1.5" />
  </svg>
);

export const TagIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12.5 3.5H20.5v8L12 20a2 2 0 0 1-2.8 0L4 14.8a2 2 0 0 1 0-2.8l8.5-8.5z" />
    <circle cx="16" cy="8" r="1.2" />
  </svg>
);

export const QrIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
    <path d="M13.5 13.5h2.8v2.8h-2.8zM17.5 17h2.5v3h-3v-2" />
  </svg>
);

export const ClockIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7v5l3.5 2" />
  </svg>
);

export const LayoutIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
    <path d="M3.5 9.5h17M10 9.5v11" />
  </svg>
);

export const SparklesIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 4l1.8 4.7L18.5 10.5l-4.7 1.8L12 17l-1.8-4.7L5.5 10.5l4.7-1.8L12 4z" />
    <path d="M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z" />
  </svg>
);

export const PatternIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="6.5" cy="6.5" r="1.4" />
    <circle cx="12" cy="6.5" r="1.4" />
    <circle cx="17.5" cy="6.5" r="1.4" />
    <circle cx="6.5" cy="12" r="1.4" />
    <circle cx="12" cy="12" r="1.4" />
    <circle cx="17.5" cy="12" r="1.4" />
    <circle cx="6.5" cy="17.5" r="1.4" />
    <circle cx="12" cy="17.5" r="1.4" />
    <circle cx="17.5" cy="17.5" r="1.4" />
  </svg>
);

export const MoonIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
  </svg>
);

export const CodeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8.5 7L4 12l4.5 5M15.5 7L20 12l-4.5 5" />
    <path d="M13.2 5l-2.4 14" />
  </svg>
);

export const PipIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3.5" y="5" width="17" height="14" rx="2" />
    <rect x="11.5" y="11.5" width="6.5" height="4.5" rx="1" />
  </svg>
);

export const AlienIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="13.5" r="6.5" />
    <path d="M14.5 5.5L17 3.5" />
    <circle cx="17.8" cy="3" r="1" />
    <circle cx="9.5" cy="13" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="14.5" cy="13" r="0.8" fill="currentColor" stroke="none" />
    <path d="M10 16.5c1.3.8 2.7.8 4 0" />
  </svg>
);

export const UserIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20c1.2-3.4 4-5 7.5-5s6.3 1.6 7.5 5" />
  </svg>
);

export const ShuffleIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3.5 7h3l10 10h4M3.5 17h3l3-3M13.5 10l3-3h4" />
    <path d="M18 4.5L20.5 7 18 9.5M18 14.5L20.5 17 18 19.5" />
  </svg>
);

export const ChartIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 4v14.5A1.5 1.5 0 0 0 5.5 20H20" />
    <path d="M8 15v-4M12.5 15V7.5M17 15v-6" />
  </svg>
);

export const LockIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="5.5" y="10.5" width="13" height="9.5" rx="2" />
    <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
    <circle cx="12" cy="15" r="1.2" />
  </svg>
);

export const ChevronRightIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);

export const AnchorIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="6.5" r="2" />
    <path d="M12 8.5v11M7 11.5H5.5c.4 3.3 3.2 5.5 6.5 5.5s6.1-2.2 6.5-5.5H17" />
    <path d="M9 8.5h6" />
  </svg>
);

export const EyeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const DownloadIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 4v11M8 11.5l4 4 4-4" />
    <path d="M4.5 16.5v2A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-2" />
  </svg>
);

export const PlayIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M7.5 5l11 7-11 7V5z" />
  </svg>
);
