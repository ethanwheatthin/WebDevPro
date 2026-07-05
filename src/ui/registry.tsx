// Central tool registry. Every tool registers here once:
//   - metadata (name, icon, category, free/pro tier) drives the Toolbar pill
//     and the All-Tools launcher;
//   - the component map drives FloatingPanel rendering in App.tsx.
// "launcher" and "settings" are shell-level and handled specially by App.

import type { ComponentType } from "react";
import {
  CursorIcon,
  SmartphoneIcon,
  PaletteIcon,
  ImageIcon,
  TypeIcon,
  GearIcon,
  GridIcon,
  PipetteIcon,
  ImagesIcon,
  CameraIcon,
  RulerIcon,
  SwapIcon,
  LayersIcon,
  PencilIcon,
  ListIcon,
  SearchIcon,
  A11yIcon,
  MoveIcon,
  TrashIcon,
  ExportIcon,
  ReplaceIcon,
  TreeIcon,
  ScraperIcon,
  MarkdownIcon,
  GaugeIcon,
  CardIcon,
  BrokenLinkIcon,
  RouteIcon,
  CookieIcon,
  BroomIcon,
  TableIcon,
  BookIcon,
  SendIcon,
  MailIcon,
  CoinIcon,
  FileDownIcon,
  NoteIcon,
  TabsIcon,
  TagIcon,
  QrIcon,
  BracesIcon,
  LockIcon,
  ClockIcon,
  ExternalIcon,
  CheckSquareIcon,
  LayoutIcon,
  SparklesIcon,
  PatternIcon,
  MoonIcon,
  CodeIcon,
  PipIcon,
  GlobeIcon,
  AlienIcon,
  UserIcon,
  ShuffleIcon,
  ChartIcon,
} from "./Icons";

import CssInspector from "../tools/CssInspector";
import ResponsiveViewer from "../tools/ResponsiveViewer";
import ColorPalette from "../tools/ColorPalette";
import AssetExplorer from "../tools/AssetExplorer";
import TypographyAudit from "../tools/TypographyAudit";
import ColorPicker from "../tools/ColorPicker";
import ExtractImages from "../tools/ExtractImages";
import Screenshot from "../tools/Screenshot";
import PageRuler from "../tools/PageRuler";
import FontsChanger from "../tools/FontsChanger";
import SiteStack from "../tools/SiteStack";
import LiveTextEditor from "../tools/LiveTextEditor";
import ListAllFonts from "../tools/ListAllFonts";
import SeoMetaInspector from "../tools/SeoMetaInspector";
import AccessibilityTools from "../tools/AccessibilityTools";
import MoveElement from "../tools/MoveElement";
import DeleteElement from "../tools/DeleteElement";
import ExportElement from "../tools/ExportElement";
import ImageReplacer from "../tools/ImageReplacer";
import PageOutliner from "../tools/PageOutliner";
import WebScraper from "../tools/WebScraper";
import WebpageToMarkdown from "../tools/WebpageToMarkdown";
import PageSpeedInsights from "../tools/PageSpeedInsights";
import MetaTagsPreview from "../tools/MetaTagsPreview";
import BrokenLinkChecker from "../tools/BrokenLinkChecker";
import RedirectPath from "../tools/RedirectPath";
import CookieEditor from "../tools/CookieEditor";
import ClearBrowsingData from "../tools/ClearBrowsingData";
import TableCapture from "../tools/TableCapture";
import ReaderMode from "../tools/ReaderMode";
import ApiTester from "../tools/ApiTester";
import EmailFinder from "../tools/EmailFinder";
import CurrencyConverter from "../tools/CurrencyConverter";
import SaveAsPdf from "../tools/SaveAsPdf";
import StickyNotes from "../tools/StickyNotes";
import TabManager from "../tools/TabManager";
import UtmBuilder from "../tools/UtmBuilder";
import QrCodeGenerator from "../tools/QrCodeGenerator";
import JsonFormatter from "../tools/JsonFormatter";
import EncoderDecoder from "../tools/EncoderDecoder";
import WorldClock from "../tools/WorldClock";
import OpenMultipleUrls from "../tools/OpenMultipleUrls";
import TodoTasks from "../tools/TodoTasks";
import LayoutTools from "../tools/LayoutTools";
import AiAssistant from "../tools/AiAssistant";
import PatternBackground from "../tools/PatternBackground";
import DarkMode from "../tools/DarkMode";
import CodeInjection from "../tools/CodeInjection";
import PictureInPicture from "../tools/PictureInPicture";
import GoogleFontsBrowser from "../tools/GoogleFontsBrowser";
import SubredditInsights from "../tools/SubredditInsights";
import RedditUserAnalyzer from "../tools/RedditUserAnalyzer";
import CrossPostFinder from "../tools/CrossPostFinder";
import StripeAnalytics from "../tools/StripeAnalytics";

export type ToolId = string;

export type ToolCategory =
  | "Core"
  | "Content & Editing"
  | "Analysis & Audit"
  | "Productivity"
  | "Visual & Design"
  | "Social"
  | "Shell";

export interface ToolDef {
  id: ToolId;
  name: string;
  icon: ComponentType<{ size?: number }>;
  category: ToolCategory;
  tier: "free" | "pro";
  /** Render the FloatingPanel in its wide layout. */
  wide?: boolean;
}

export const TOOLS: ToolDef[] = [
  { id: "launcher", name: "All Tools", icon: GridIcon, category: "Shell", tier: "free" },
  { id: "inspector", name: "CSS Inspector", icon: CursorIcon, category: "Core", tier: "free" },
  { id: "responsive", name: "Responsive Viewer", icon: SmartphoneIcon, category: "Core", tier: "free", wide: true },
  { id: "palette", name: "Color Palette", icon: PaletteIcon, category: "Core", tier: "free" },
  { id: "assets", name: "Asset Explorer", icon: ImageIcon, category: "Core", tier: "pro" },
  { id: "typography", name: "Typography Audit", icon: TypeIcon, category: "Core", tier: "pro" },
  { id: "color-picker", name: "Color Picker", icon: PipetteIcon, category: "Core", tier: "free" },
  { id: "extract-images", name: "Extract Images", icon: ImagesIcon, category: "Core", tier: "pro" },
  { id: "screenshot", name: "Take Screenshot", icon: CameraIcon, category: "Core", tier: "free" },
  { id: "ruler", name: "Page Ruler", icon: RulerIcon, category: "Core", tier: "free" },
  { id: "fonts-changer", name: "Fonts Changer", icon: SwapIcon, category: "Core", tier: "free" },
  { id: "site-stack", name: "Site Stack", icon: LayersIcon, category: "Core", tier: "free" },
  { id: "live-text", name: "Live Text Editor", icon: PencilIcon, category: "Content & Editing", tier: "free" },
  { id: "list-fonts", name: "List All Fonts", icon: ListIcon, category: "Analysis & Audit", tier: "pro" },
  { id: "seo", name: "SEO Meta Inspector", icon: SearchIcon, category: "Analysis & Audit", tier: "free" },
  { id: "a11y", name: "Accessibility Tools", icon: A11yIcon, category: "Analysis & Audit", tier: "free" },
  { id: "move-element", name: "Move Element", icon: MoveIcon, category: "Content & Editing", tier: "pro" },
  { id: "delete-element", name: "Delete Element", icon: TrashIcon, category: "Content & Editing", tier: "pro" },
  { id: "export-element", name: "Export Element", icon: ExportIcon, category: "Content & Editing", tier: "pro" },
  { id: "image-replacer", name: "Image Replacer", icon: ReplaceIcon, category: "Content & Editing", tier: "pro" },
  { id: "outliner", name: "Page Outliner", icon: TreeIcon, category: "Content & Editing", tier: "pro" },
  { id: "scraper", name: "Web Scraper", icon: ScraperIcon, category: "Content & Editing", tier: "pro" },
  { id: "markdown", name: "Webpage to Markdown", icon: MarkdownIcon, category: "Content & Editing", tier: "pro" },
  { id: "pagespeed", name: "Page Speed Insights", icon: GaugeIcon, category: "Analysis & Audit", tier: "pro" },
  { id: "meta-preview", name: "Meta Tags Preview", icon: CardIcon, category: "Analysis & Audit", tier: "pro" },
  { id: "broken-links", name: "Broken Link Checker", icon: BrokenLinkIcon, category: "Analysis & Audit", tier: "pro" },
  { id: "redirect-path", name: "Redirect Path", icon: RouteIcon, category: "Analysis & Audit", tier: "pro" },
  { id: "cookies", name: "Cookie Editor", icon: CookieIcon, category: "Analysis & Audit", tier: "pro" },
  { id: "clear-data", name: "Clear Browsing Data", icon: BroomIcon, category: "Analysis & Audit", tier: "pro" },
  { id: "table-capture", name: "Table Capture", icon: TableIcon, category: "Analysis & Audit", tier: "pro" },
  { id: "reader", name: "Reader Mode", icon: BookIcon, category: "Productivity", tier: "pro" },
  { id: "api-tester", name: "API Tester", icon: SendIcon, category: "Productivity", tier: "pro" },
  { id: "email-finder", name: "Email Finder", icon: MailIcon, category: "Productivity", tier: "pro" },
  { id: "currency", name: "Currency Converter", icon: CoinIcon, category: "Productivity", tier: "pro" },
  { id: "save-pdf", name: "Save as PDF", icon: FileDownIcon, category: "Productivity", tier: "pro" },
  { id: "sticky-notes", name: "Sticky Notes", icon: NoteIcon, category: "Productivity", tier: "pro" },
  { id: "tab-manager", name: "Tab Manager", icon: TabsIcon, category: "Productivity", tier: "pro" },
  { id: "utm", name: "UTM Builder", icon: TagIcon, category: "Productivity", tier: "pro" },
  { id: "qr-code", name: "QR Code Generator", icon: QrIcon, category: "Productivity", tier: "pro" },
  { id: "json", name: "JSON Formatter", icon: BracesIcon, category: "Productivity", tier: "pro" },
  { id: "encoder", name: "Encoder / Decoder", icon: LockIcon, category: "Productivity", tier: "pro" },
  { id: "world-clock", name: "World Clock", icon: ClockIcon, category: "Productivity", tier: "pro" },
  { id: "open-urls", name: "Open Multiple URLs", icon: ExternalIcon, category: "Productivity", tier: "pro" },
  { id: "todo", name: "Todo Tasks", icon: CheckSquareIcon, category: "Productivity", tier: "pro" },
  { id: "layout", name: "Layout Tools", icon: LayoutIcon, category: "Visual & Design", tier: "pro" },
  { id: "ai", name: "AI Assistant", icon: SparklesIcon, category: "Visual & Design", tier: "pro" },
  { id: "pattern", name: "Pattern Background", icon: PatternIcon, category: "Visual & Design", tier: "pro" },
  { id: "dark-mode", name: "Dark Mode", icon: MoonIcon, category: "Visual & Design", tier: "pro" },
  { id: "inject", name: "Code Injection", icon: CodeIcon, category: "Visual & Design", tier: "pro" },
  { id: "pip", name: "Picture-in-Picture", icon: PipIcon, category: "Visual & Design", tier: "pro" },
  { id: "google-fonts", name: "Google Fonts", icon: GlobeIcon, category: "Visual & Design", tier: "pro" },
  { id: "subreddit", name: "Subreddit Insights", icon: AlienIcon, category: "Social", tier: "pro" },
  { id: "reddit-user", name: "Reddit User Analyzer", icon: UserIcon, category: "Social", tier: "pro" },
  { id: "crosspost", name: "Cross-Post Finder", icon: ShuffleIcon, category: "Social", tier: "pro" },
  { id: "stripe", name: "Stripe Analytics", icon: ChartIcon, category: "Social", tier: "pro" },
  { id: "settings", name: "Settings", icon: GearIcon, category: "Shell", tier: "free" },
];

/**
 * id → component for all self-contained tools (no shell props).
 * "launcher" / "settings" need shell props, so App renders those directly.
 */
export const TOOL_COMPONENTS: Record<ToolId, ComponentType> = {
  inspector: () => <CssInspector active />,
  responsive: ResponsiveViewer,
  palette: ColorPalette,
  assets: AssetExplorer,
  typography: TypographyAudit,
  "color-picker": ColorPicker,
  "extract-images": ExtractImages,
  screenshot: Screenshot,
  ruler: PageRuler,
  "fonts-changer": FontsChanger,
  "site-stack": SiteStack,
  "live-text": LiveTextEditor,
  "list-fonts": ListAllFonts,
  seo: SeoMetaInspector,
  a11y: AccessibilityTools,
  "move-element": MoveElement,
  "delete-element": DeleteElement,
  "export-element": ExportElement,
  "image-replacer": ImageReplacer,
  outliner: PageOutliner,
  scraper: WebScraper,
  markdown: WebpageToMarkdown,
  pagespeed: PageSpeedInsights,
  "meta-preview": MetaTagsPreview,
  "broken-links": BrokenLinkChecker,
  "redirect-path": RedirectPath,
  cookies: CookieEditor,
  "clear-data": ClearBrowsingData,
  "table-capture": TableCapture,
  reader: ReaderMode,
  "api-tester": ApiTester,
  "email-finder": EmailFinder,
  currency: CurrencyConverter,
  "save-pdf": SaveAsPdf,
  "sticky-notes": StickyNotes,
  "tab-manager": TabManager,
  utm: UtmBuilder,
  "qr-code": QrCodeGenerator,
  json: JsonFormatter,
  encoder: EncoderDecoder,
  "world-clock": WorldClock,
  "open-urls": OpenMultipleUrls,
  todo: TodoTasks,
  layout: LayoutTools,
  ai: AiAssistant,
  pattern: PatternBackground,
  "dark-mode": DarkMode,
  inject: CodeInjection,
  pip: PictureInPicture,
  "google-fonts": GoogleFontsBrowser,
  subreddit: SubredditInsights,
  "reddit-user": RedditUserAnalyzer,
  crosspost: CrossPostFinder,
  stripe: StripeAnalytics,
};

export const MAX_TOOLBAR_TOOLS = 15;

/** First MAX_TOOLBAR_TOOLS non-shell tool IDs used as the default toolbar. */
export const DEFAULT_PINNED_TOOLS: ToolId[] = TOOLS
  .filter((t) => t.category !== "Shell")
  .slice(0, MAX_TOOLBAR_TOOLS)
  .map((t) => t.id);

/**
 * Resolve an ordered list of pinned tool IDs into full ToolDef objects,
 * capped at MAX_TOOLBAR_TOOLS. Shell tools are never included.
 */
export const TOOLBAR_TOOLS = (pinnedIds: ToolId[]): ToolDef[] =>
  pinnedIds
    .slice(0, MAX_TOOLBAR_TOOLS)
    .map((id) => TOOLS.find((t) => t.id === id && t.category !== "Shell"))
    .filter((t): t is ToolDef => t !== undefined);
