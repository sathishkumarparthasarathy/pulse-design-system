import * as React from "react";
import {
  Button,
  ButtonGroup,
  ButtonGroupItem,
  SocialButton,
  CloseButton,
  Badge,
  BadgeGroup,
  StatusPill,
  Input,
  Field,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Avatar,
  AvatarGroup,
  AvatarProfile,
  Tooltip,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
  TooltipContent,
  TooltipRich,
  Toast,
  AlertDialog,
  type AlertIntent,
  type AlertDialogSize,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
  type DialogSize,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  PopoverFooter,
  PopoverClose,
  type PopoverSize,
  FeaturedIcon,
  type FeaturedIconIntent,
  type FeaturedIconTheme,
  Illustration,
  ILLUSTRATIONS,
  ILLUSTRATION_CATEGORIES,
  type IllustrationCategory,
  type IllustrationStatus,
  Bell,
  ArrowRight,
  Search,
  Mail,
  Download,
  Upload,
  Plus,
  Copy,
  Trash,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Settings,
  Moon,
  LogOut,
  Grid,
  Menu,
  BarChart,
  Stars01,
  ExternalLink,
  // Nav icons
  Home,
  MagicWand,
  Eye,
  File,
  HelpCircle,
  Users,
  XClose,
  User,
  CheckCircle,
  InfoCircle,
  Edit,
  Folder,
  AlertTriangle,
  AlertCircle,
  icons as iconRegistry,
  type IconName,
} from "@/components";
import {
  GoogleColor, AppleColor, GitHubColor, XColor,
  FacebookColor, MicrosoftColor, LinkedInColor,
} from "@/icons";
import { colors, gradients } from "@/tokens";
import { cn } from "@/lib/cn";
import { listItemTone } from "@/components/listItemStyles";

/* =========================================================================
   Sidebar layout
   ========================================================================= */

type PageId =
  | "overview"
  | "colors" | "gradients" | "shadows-blurs" | "spacing-grids" | "typography" | "icons"
  | "buttons" | "button-group" | "social-buttons" | "close-button"
  | "badges" | "badge-groups" | "status-pills" | "forms" | "cards"
  | "avatars" | "tooltips" | "toasts" | "alert-dialogs" | "illustrations"
  | "dialogs" | "popovers" | "dropdowns" | "brand-ab";

type IconCmp = React.ComponentType<React.SVGProps<SVGSVGElement>>;
type NavItem =
  | { kind: "group"; label: string; icon?: IconCmp }
  | { kind: "link"; id: PageId; label: string; icon: IconCmp; isNew?: boolean };

const NAV: NavItem[] = [
  { kind: "link", id: "overview",       label: "Overview",        icon: Home },
  { kind: "group", label: "Foundation", icon: Stars01 },
  { kind: "link", id: "colors",         label: "Colors",          icon: Stars01 },
  { kind: "link", id: "typography",     label: "Typography",      icon: File },
  { kind: "link", id: "icons",          label: "Icons",           icon: HelpCircle },
  { kind: "link", id: "gradients",      label: "Gradients",       icon: Stars01 },
  { kind: "link", id: "spacing-grids",  label: "Spacing & grids", icon: Grid },
  { kind: "link", id: "shadows-blurs",  label: "Shadows & blurs", icon: Eye },
  { kind: "group", label: "Components", icon: Grid },
  { kind: "link", id: "buttons",        label: "Button",          icon: Plus,        isNew: true },
  { kind: "link", id: "tooltips",       label: "Tooltip",         icon: InfoCircle,  isNew: true },
  { kind: "link", id: "cards",          label: "Card",            icon: Folder,      isNew: true },
  { kind: "link", id: "popovers",       label: "Popover",         icon: InfoCircle,  isNew: true },
  { kind: "link", id: "dialogs",        label: "Dialog",          icon: Folder,      isNew: true },
  { kind: "link", id: "toasts",         label: "Toast",           icon: Bell,        isNew: true },
  // P1 — picked up from Jan 2027. Pages/routes kept so deep links work;
  // nav entries intentionally omitted until the group lands.
  //   Alert Dialog, Avatar, Badge, Dropdown Menu, Forms & inputs,
  //   plus Radio / Checkbox / Select / Table / Tabs / Text Area / Text Field
  { kind: "group", label: "Other", icon: Folder },
  { kind: "link", id: "illustrations",  label: "Illustrations",   icon: Stars01 },
  { kind: "link", id: "button-group",   label: "Button group",    icon: Menu },
  { kind: "link", id: "social-buttons", label: "Social buttons",  icon: Users },
  { kind: "link", id: "close-button",   label: "Close button",    icon: XClose },
  { kind: "link", id: "badge-groups",   label: "Badge groups",    icon: CheckCircle },
  { kind: "link", id: "status-pills",   label: "Status pills",    icon: InfoCircle },
  { kind: "link", id: "brand-ab",       label: "Brand A/B",       icon: Stars01 },
];

// Adapt the `usePageRoute` validator below to read from the new shape
function usePageRoute(): [PageId, (p: PageId) => void] {
  const valid = React.useMemo(
    () =>
      new Set(
        NAV.filter((n): n is Extract<NavItem, { kind: "link" }> => n.kind === "link").map(
          (n) => n.id
        )
      ),
    []
  );
  const initial = (() => {
    const h = location.hash.slice(1) as PageId;
    return valid.has(h) ? h : ("overview" as PageId);
  })();
  const [page, setPage] = React.useState<PageId>(initial);

  React.useEffect(() => {
    const onHash = () => {
      const h = location.hash.slice(1) as PageId;
      setPage(valid.has(h) ? h : "overview");
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [valid]);

  const set = (p: PageId) => {
    setPage(p);
    history.replaceState(null, "", "#" + p);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };
  return [page, set];
}

function Sidebar({ active, onChange }: { active: PageId; onChange: (p: PageId) => void }) {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();

  // Filter & collapse orphan group labels when their items are all hidden.
  // A group label is kept iff at least one link with a matching label appears
  // AFTER it (before the next group label or end of list).
  const filtered = React.useMemo<NavItem[]>(() => {
    if (!q) return NAV;
    const matchedLinks: Array<{ index: number; item: NavItem }> = [];
    NAV.forEach((item, i) => {
      if (item.kind === "link" && item.label.toLowerCase().includes(q)) {
        matchedLinks.push({ index: i, item });
      }
    });
    if (matchedLinks.length === 0) return [];

    // Find which group labels still have at least one matched link beneath them
    const result: NavItem[] = [];
    NAV.forEach((item, i) => {
      if (item.kind === "group") {
        // Look ahead until the next group label
        const nextGroupIdx = NAV.findIndex((n, j) => j > i && n.kind === "group");
        const end = nextGroupIdx === -1 ? NAV.length : nextGroupIdx;
        const hasMatch = matchedLinks.some(m => m.index > i && m.index < end);
        if (hasMatch) result.push(item);
      } else if (item.kind === "link" && item.label.toLowerCase().includes(q)) {
        result.push(item);
      }
    });
    return result;
  }, [q]);

  return (
    <aside
      className="w-[260px] shrink-0 bg-white flex flex-col sticky top-0 h-screen z-10"
      style={{
        boxShadow:
          "4px 0 16px -2px rgba(16, 24, 40, 0.06), 1px 0 0 0 rgba(16, 24, 40, 0.05)",
      }}
    >
      {/* Brand mark · scienaptic wordmark + PULSE Design System caption */}
      <div className="px-[18px] pt-6 pb-4">
        <img src="/scienaptic-logo.png" alt="Scienaptic" className="h-7 w-auto block" />
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="text-base font-bold text-gray-900 tracking-tight leading-tight">PULSE</div>
          <div className="text-[11px] text-gray-500 leading-tight mt-1 uppercase tracking-wider font-medium">Design System</div>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 pb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <input
            type="search"
            placeholder="Search here"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-gray-200 rounded-full text-gray-900 placeholder:text-gray-400 outline-none focus:border-brand-200 focus:shadow-[0_0_0_3px_rgba(255,121,24,0.18)] transition-shadow"
          />
        </div>
      </div>

      {/* Nav — tight row heights + hairline scrollbar so the whole thing
          reads at a glance without feeling like a long list */}
      <nav className="pulse-sidebar-scroll flex-1 overflow-y-auto px-2 pb-4">
        {(() => {
          let groupSeen = 0;
          return filtered.map((item, i) => {
          if (item.kind === "group") {
            const GroupIcon = item.icon;
            const isFirst = groupSeen === 0;
            groupSeen += 1;
            return (
              <div
                key={`g-${i}`}
                className={
                  "flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-500 px-2.5 pb-2 " +
                  (isFirst ? "pt-4" : "mt-4 pt-4 border-t border-gray-100")
                }
              >
                {GroupIcon && <GroupIcon className="h-3.5 w-3.5 shrink-0 text-gray-400" />}
                {item.label}
              </div>
            );
          }
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={
                "w-full flex items-center justify-between gap-2 h-8 px-2.5 rounded-md text-[13px] text-left transition-colors " +
                (isActive
                  ? "bg-gray-100 text-gray-900 font-semibold"
                  : "font-medium text-gray-700 hover:bg-gray-50")
              }
            >
              <span className="truncate">{item.label}</span>
              {item.isNew && (
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wider text-gray-700 bg-gray-200 border border-gray-300 rounded px-1.5 py-0.5 leading-none">
                  New
                </span>
              )}
            </button>
          );
          });
        })()}
      </nav>
    </aside>
  );
}

/* =========================================================================
   Building blocks
   ========================================================================= */

function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-display-sm font-semibold text-gray-900 tracking-tight">{title}</h1>
      {subtitle && <p className="text-md text-gray-600 mt-1">{subtitle}</p>}
    </div>
  );
}

function Block({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      {title && (
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

function Swatch({ hex, step }: { hex: string; step: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="w-full aspect-square rounded-md"
        style={{ background: hex, boxShadow: "inset 0 0 0 1px rgba(16,24,40,0.04)" }}
      />
      <span className="text-2xs text-gray-500 font-mono">{step}</span>
    </div>
  );
}

function ColorRow({ name, scale, note }: { name: string; scale: Record<string, string>; note?: string }) {
  const steps = Object.keys(scale);
  return (
    <div className="grid items-center gap-4 py-2.5" style={{ gridTemplateColumns: "140px 1fr" }}>
      <div>
        <div className="text-sm font-semibold text-gray-700">{name}</div>
        {note && <div className="text-xs text-gray-500 mt-0.5 leading-snug">{note}</div>}
      </div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0,1fr))` }}>
        {steps.map((s) => <Swatch key={s} hex={scale[s]} step={s} />)}
      </div>
    </div>
  );
}

/* =========================================================================
   Page components — one per nav entry
   ========================================================================= */

/**
 * Everything the sidebar currently tags as "New" — the single source of
 * truth is the NAV array's `isNew` flag, so toggling that flag anywhere
 * updates every surface that reads this list (sidebar pill, Overview
 * release banner).
 */
function useNewComponents(): { id: PageId; label: string }[] {
  return React.useMemo(
    () =>
      NAV.filter(
        (n): n is Extract<NavItem, { kind: "link" }> =>
          n.kind === "link" && n.isNew === true
      ).map((n) => ({ id: n.id, label: n.label })),
    []
  );
}

/** "A", "A and B", "A, B, and C" — the standard Oxford join. */
function joinWithAnd(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function OverviewPage({ go }: { go: (p: PageId) => void }) {
  const newComponents = useNewComponents();
  const bannerTarget: PageId = newComponents[0]?.id ?? "buttons";
  const bannerLabel =
    newComponents.length > 0
      ? `${joinWithAnd(newComponents.map((c) => c.label))} added to the library.`
      : "The latest release notes.";
  return (
    <section data-page="overview">
      <Badge tone="brand" dot className="mb-5">v0.2.0</Badge>
      <h1 className="text-display-xl font-semibold text-gray-900 mb-5 max-w-3xl">
        The design system for credit-union lending software
      </h1>
      <p className="text-text-xl text-gray-600 max-w-2xl mb-6">
        Components, tokens, and patterns used across Iris. 16 React components, documented in Figma, published here.
      </p>
      {newComponents.length > 0 && (
        <a
          href={`#${bannerTarget}`}
          onClick={(e) => { e.preventDefault(); go(bannerTarget); }}
          className="group flex items-center gap-3 max-w-2xl mb-10 pl-3 pr-3.5 py-3 bg-white border border-brand-100 rounded-[10px] shadow-xs hover:bg-brand-25 hover:border-brand-200 hover:-translate-y-0.5 hover:shadow-sm transition-all"
        >
          <span className="inline-flex items-center h-5 px-[7px] text-[11px] font-semibold tracking-wide bg-brand-50 text-brand-700 rounded-[5px]">New</span>
          <span className="flex-1 min-w-0 text-sm font-medium text-gray-900">{bannerLabel}</span>
          <svg className="w-4 h-4 text-brand-700 transition-transform group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
        </a>
      )}

      {/* 02 · Design principle — the three-color rule everything in Pulse follows.
          Sits second (right after the hero + release banner) so the rule is the
          first thing a designer meets before any component. */}
      <div className="max-w-5xl mb-12">
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Design principle</div>
        <h2 className="text-display-md font-semibold text-gray-900 tracking-tight mb-3">The three-color rule</h2>
        <p className="text-text-lg text-gray-600 mb-8 max-w-2xl">
          Every color in Pulse has one job. A color may not borrow another color's job.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Brand orange */}
          <div className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-150 ease-out">
            <span className="block h-14 w-14 rounded-full bg-brand-500 ring-8 ring-brand-50 mb-5 transition-transform duration-150 ease-out group-hover:scale-[1.04]" />
            <div className="text-xl font-semibold text-gray-900 mb-1.5">Brand orange</div>
            <div className="text-xs font-mono text-brand-700 mb-3">Identity · Data · Direction</div>
            <p className="text-sm text-gray-600 leading-relaxed">Logo, hero CTAs, focus rings, link color, chart primary series. Where the brand needs to be seen.</p>
          </div>
          {/* Indigo */}
          <div className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-150 ease-out">
            <span className="block h-14 w-14 rounded-full bg-indigo-500 ring-8 ring-indigo-50 mb-5 transition-transform duration-150 ease-out group-hover:scale-[1.04]" />
            <div className="text-xl font-semibold text-gray-900 mb-1.5">Indigo</div>
            <div className="text-xs font-mono text-indigo-700 mb-3">Illustrations only</div>
            <p className="text-sm text-gray-600 leading-relaxed">Scene art and empty states. Never a commit control, never a brand accent.</p>
          </div>
          {/* Gray-900 */}
          <div className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-150 ease-out">
            <span className="block h-14 w-14 rounded-full bg-gray-900 ring-8 ring-gray-100 mb-5 transition-transform duration-150 ease-out group-hover:scale-[1.04]" />
            <div className="text-xl font-semibold text-gray-900 mb-1.5">Gray-900</div>
            <div className="text-xs font-mono text-gray-700 mb-3">Commitment</div>
            <p className="text-sm text-gray-600 leading-relaxed">Primary CTA, checked controls, toggle-on, selected rows, active tabs. Every moment of user commit.</p>
          </div>
        </div>
        <a
          href="https://github.com/sathishkumarparthasarathy/pulse-design-system/blob/main/docs/DECISIONS/0001-interactive-color.md"
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
        >
          Read the full decision record
          <ArrowRight className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
        </a>
      </div>

      {/* 03 · Jump-in cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        <Card interactive elevation="xs" onClick={() => go("colors")}>
          <CardContent>
            <div className="text-sm font-semibold text-gray-900">Start with foundations</div>
            <div className="text-sm text-gray-600 mt-1">Colors, type, spacing, shadows, gradients, icons</div>
          </CardContent>
        </Card>
        <Card interactive elevation="xs" onClick={() => go("buttons")}>
          <CardContent>
            <div className="text-sm font-semibold text-gray-900">Browse components</div>
            <div className="text-sm text-gray-600 mt-1">16 components, from buttons to dropdowns</div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function ColorsPage() {
  const scales = [
    { name: "Brand", key: "brand", note: "Anchors to orange #FF7918 today. Rename only if the brand itself changes — the token name is semantic, not descriptive." },
    { name: "Gray (modern)", key: "gray" },
    { name: "Error", key: "error" }, { name: "Warning", key: "warning" }, { name: "Success", key: "success" },
    { name: "Blue", key: "blue" }, { name: "Indigo", key: "indigo" }, { name: "Purple", key: "purple" },
    { name: "Pink", key: "pink" }, { name: "Teal", key: "teal" }, { name: "AI Process", key: "aiProcess" },
  ] as const;
  return (
    <section data-page="colors">
      <PageHeader title="Color foundations" subtitle="Semantic naming · 12-step scales (25 → 950)" />
      <Card>
        <CardContent>
          {scales.map((s) => (
            <ColorRow key={s.key} name={s.name} scale={colors[s.key] as Record<string, string>} note={"note" in s ? s.note : undefined} />
          ))}
        </CardContent>
      </Card>
    </section>
  );
}

/* ============================================================
   Typography page — Ag specimen + weight cards + per-size rows
   ============================================================ */

type TypeRowData = {
  name: string;
  sizePx: number;
  lhPx: number;
  /** Letter spacing in percent (e.g. -2 = -2%). null = none */
  lsPct: number | null;
};

const TYPE_SCALE: TypeRowData[] = [
  { name: "Display 2xl", sizePx: 72, lhPx: 90, lsPct: -2 },
  { name: "Display xl",  sizePx: 60, lhPx: 72, lsPct: -2 },
  { name: "Display lg",  sizePx: 48, lhPx: 60, lsPct: -2 },
  { name: "Display md",  sizePx: 36, lhPx: 44, lsPct: -2 },
  { name: "Display sm",  sizePx: 30, lhPx: 38, lsPct: null },
  { name: "Display xs",  sizePx: 24, lhPx: 32, lsPct: null },
  { name: "Text xl",     sizePx: 20, lhPx: 30, lsPct: null },
  { name: "Text lg",     sizePx: 18, lhPx: 28, lsPct: null },
  { name: "Text md",     sizePx: 16, lhPx: 24, lsPct: null },
  { name: "Text sm",     sizePx: 14, lhPx: 20, lsPct: null },
  { name: "Text xs",     sizePx: 12, lhPx: 18, lsPct: null },
];

const WEIGHTS: ReadonlyArray<{ name: string; value: 400 | 500 | 600 | 700 }> = [
  { name: "Regular",  value: 400 },
  { name: "Medium",   value: 500 },
  { name: "Semibold", value: 600 },
  { name: "Bold",     value: 700 },
];

function formatRem(px: number): string {
  return (px / 16).toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
}

function TypeSpecimenCell({
  text,
  weight,
  weightLabel,
  sizePx,
  lhPx,
  letterSpacing,
}: {
  text: string;
  weight: 400 | 500 | 600 | 700;
  weightLabel: string;
  sizePx: number;
  lhPx: number;
  letterSpacing: string;
}) {
  const base: React.CSSProperties = {
    fontSize: `${sizePx}px`,
    lineHeight: `${lhPx}px`,
    letterSpacing,
    fontWeight: weight,
    color: "#121926",
    wordBreak: "break-word",
  };
  return (
    <div className="min-w-0 overflow-hidden">
      <div style={base}>{text}</div>
      <div style={{ ...base, marginTop: Math.max(8, lhPx * 0.1) }}>{weightLabel}</div>
    </div>
  );
}

function TypeRow({ row, isFirst }: { row: TypeRowData; isFirst: boolean }) {
  const { name, sizePx, lhPx, lsPct } = row;
  const specs = [
    `Font size: ${sizePx}px / ${formatRem(sizePx)}rem`,
    `Line height: ${lhPx}px / ${formatRem(lhPx)}rem`,
    lsPct != null ? `Letter spacing: ${lsPct}%` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  const letterSpacing = lsPct != null ? `${lsPct / 100}em` : "0";

  return (
    <>
      <div
        className={`${isFirst ? "pt-2" : "pt-12"} pb-4 border-b border-gray-200 flex items-baseline justify-between gap-4`}
      >
        <span className="text-sm font-medium text-gray-700">{name}</span>
        <span className="text-xs text-gray-500 font-mono">{specs}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-x-10 gap-y-4 pt-8 pb-2">
        {WEIGHTS.map((w) => (
          <TypeSpecimenCell
            key={w.value}
            text={name}
            weight={w.value}
            weightLabel={w.name}
            sizePx={sizePx}
            lhPx={lhPx}
            letterSpacing={letterSpacing}
          />
        ))}
      </div>
    </>
  );
}

function WeightCard({
  label,
  weight,
}: {
  label: string;
  weight: 400 | 500 | 600 | 700;
}) {
  return (
    <div className="flex items-center gap-4">
      <span
        className="w-12 text-3xl text-gray-900"
        style={{ fontWeight: weight }}
      >
        Aa
      </span>
      <div>
        <div className="text-sm font-semibold text-gray-900">{label}</div>
        <div className="text-xs text-gray-500">Font weight: {weight}</div>
      </div>
    </div>
  );
}

/* ============================================================
   Spacing & Grids page
   ============================================================ */

const SPACING_SCALE: ReadonlyArray<readonly [string, number, string]> = [
  ["0",   0,   "0"],        ["px",  1,   "1px"],
  ["0.5", 2,   "0.125rem"], ["1",   4,   "0.25rem"],
  ["1.5", 6,   "0.375rem"], ["2",   8,   "0.5rem"],
  ["2.5", 10,  "0.625rem"], ["3",   12,  "0.75rem"],
  ["3.5", 14,  "0.875rem"], ["4",   16,  "1rem"],
  ["5",   20,  "1.25rem"],  ["6",   24,  "1.5rem"],
  ["7",   28,  "1.75rem"],  ["8",   32,  "2rem"],
  ["10",  40,  "2.5rem"],   ["12",  48,  "3rem"],
  ["14",  56,  "3.5rem"],   ["16",  64,  "4rem"],
  ["20",  80,  "5rem"],     ["24",  96,  "6rem"],
  ["32",  128, "8rem"],     ["40",  160, "10rem"],
  ["48",  192, "12rem"],
] as const;

const RADIUS_SCALE: ReadonlyArray<readonly [string, number, string]> = [
  ["none", 0,    "0"],         ["xxs",  2,    "0.125rem"],
  ["xs",   4,    "0.25rem"],   ["sm",   6,    "0.375rem"],
  ["md",   8,    "0.5rem"],    ["lg",   10,   "0.625rem"],
  ["xl",   12,   "0.75rem"],   ["2xl",  16,   "1rem"],
  ["3xl",  20,   "1.25rem"],   ["4xl",  24,   "1.5rem"],
  ["full", 9999, "9999px"],
] as const;

const CONTAINER_SCALE: ReadonlyArray<readonly [string, number, string]> = [
  ["xs",  480,  "Narrow modal, single-column form"],
  ["sm",  640,  "Mobile-only marketing pages"],
  ["md",  768,  "Tablet portrait, dialog"],
  ["lg",  1024, "Tablet landscape, compact dashboard"],
  ["xl",  1280, "Narrow desktop, classic 12-col layout"],
  ["2xl", 1440, "Standard desktop dashboard"],
  ["3xl", 1600, "Wide desktop — used by this design system"],
  ["4xl", 1920, "Ultra-wide / TV displays"],
] as const;

const SPACING_RECIPES: ReadonlyArray<readonly [string, string, string]> = [
  ["Card padding",        "px-6 py-5",    "24px / 20px"],
  ["Card inner gap",      "gap-4",        "16px"],
  ["Tight icon gap",      "gap-1.5",      "6px"],
  ["Default text gap",    "gap-2",        "8px"],
  ["Button padding (md)", "px-4 h-10",    "16px / 40px"],
  ["Input padding (md)",  "px-3.5 h-10",  "14px / 40px"],
  ["Form field gap",      "gap-1.5",      "6px (label↔input)"],
  ["Form fields gap",     "gap-6",        "24px (between fields)"],
  ["Section margin",      "mb-20",        "80px"],
  ["Section internal",    "mb-6",         "24px (heading↔body)"],
  ["Modal padding",       "p-6",          "24px"],
  ["Page margin",         "px-10 py-10",  "40px (desktop)"],
] as const;

function copyText(text: string) {
  navigator.clipboard?.writeText(text);
}

function SpacingScaleRow({ token, px, rem }: { token: string; px: number; rem: string }) {
  const widthPct = Math.min(100, (px / 192) * 100);
  const isAnchor = [4, 8, 16, 24].includes(px);
  return (
    <button
      type="button"
      className="group w-full flex items-center gap-4 py-2.5 px-2 -mx-2 rounded-md text-left hover:bg-gray-50 transition-colors focus:outline-none"
      onClick={() => copyText(`${px}px`)}
      title={`Copy ${px}px`}
    >
      <span className="w-16 shrink-0 text-sm font-mono font-semibold text-gray-800">{token}</span>
      <span className="w-20 shrink-0 text-xs font-mono text-gray-600">{px}px</span>
      <span className="w-24 shrink-0 text-xs font-mono text-gray-500">{rem}</span>
      <span className="flex-1 relative" style={{ height: 14 }}>
        <span
          className={`absolute inset-y-0 left-0 rounded-sm ${isAnchor ? "bg-brand-500" : "bg-gray-300"}`}
          style={{ width: `${widthPct}%`, minWidth: 1 }}
        />
      </span>
    </button>
  );
}

function RadiusCard({ token, px, rem }: { token: string; px: number; rem: string }) {
  const isDefault = token === "md" || token === "xl";
  return (
    <button
      type="button"
      className="group flex flex-col items-center gap-3 transition-transform hover:-translate-y-0.5 focus:outline-none"
      onClick={() => copyText(rem)}
      title={`Copy ${rem}`}
    >
      <span
        className={`block w-20 h-20 bg-brand-500 ${isDefault ? "ring-2 ring-offset-2 ring-brand-500/40" : ""}`}
        style={{ borderRadius: `${px}px` }}
      />
      <span className="text-center">
        <span className="block text-sm font-mono font-semibold text-gray-800 leading-none">{token}</span>
        <span className="block text-xs text-gray-500 mt-1">{px === 9999 ? "pill" : `${px}px`}</span>
        {isDefault && (
          <span className="block text-[10px] text-brand-700 font-mono mt-0.5">default</span>
        )}
      </span>
    </button>
  );
}

function ContainerRow({ token, px, desc }: { token: string; px: number; desc: string }) {
  const widthPct = Math.min(100, (px / 1920) * 100);
  const isDefault = token === "3xl";
  return (
    <button
      type="button"
      className="group w-full flex items-center gap-4 py-2.5 px-2 -mx-2 rounded-md text-left hover:bg-gray-50 transition-colors focus:outline-none"
      onClick={() => copyText(`${px}px`)}
      title={`Copy ${px}px`}
    >
      <span className={`w-16 shrink-0 text-sm font-mono font-semibold ${isDefault ? "text-brand-700" : "text-gray-800"}`}>
        {token}
      </span>
      <span className="w-20 shrink-0 text-xs font-mono text-gray-600">{px}px</span>
      <span className="flex-1 relative" style={{ height: 18 }}>
        <span
          className={`absolute inset-y-0 left-0 rounded-sm ${isDefault ? "bg-brand-500" : "bg-gray-300"}`}
          style={{ width: `${widthPct}%` }}
        />
      </span>
      <span className="w-72 shrink-0 text-xs text-gray-600 truncate">{desc}</span>
    </button>
  );
}

function GridDemo({ label, spans }: { label: string; spans: ReadonlyArray<{ span: number; label?: string; dashed?: boolean; tone?: "brand" | "gray-100" | "gray-200" }> }) {
  return (
    <div>
      <div className="text-xs text-gray-500 mb-2 font-mono">{label}</div>
      <div className="grid grid-cols-12 gap-2">
        {spans.map((cell, i) => {
          const cls =
            cell.dashed
              ? "rounded-md border border-dashed border-gray-300"
              : cell.tone === "brand"
              ? "bg-brand-100 border border-brand-200 rounded-md flex items-center justify-center text-xs font-mono text-brand-700"
              : cell.tone === "gray-200"
              ? "bg-gray-200 border border-gray-300 rounded-md flex items-center justify-center text-xs font-mono text-gray-800"
              : "bg-gray-100 border border-gray-200 rounded-md flex items-center justify-center text-xs font-mono text-gray-700";
          return (
            <div key={i} className={`h-12 ${cls}`} style={{ gridColumn: `span ${cell.span} / span ${cell.span}` }}>
              {cell.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SpacingGridsPage() {
  return (
    <section data-page="spacing-grids">
      <PageHeader
        title="Spacing & grids"
        subtitle="4px base unit · 23-step scale · 11-step radius · 12-column grid · 8 container widths"
      />

      {/* Rationale */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs p-6 mb-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Design principle</div>
        <p className="text-base text-gray-700 max-w-3xl">
          Everything is built on a <strong>4px atomic unit</strong>. Most production work uses multiples of{" "}
          <strong>8px</strong> for the rhythm. Two principles: (1) consistent spacing creates visual hierarchy
          without extra ink; (2) the 4px unit gives enough granularity for tight UI (icon paddings, badges)
          while 8px increments dominate for breathing room (card padding, gaps, sections).
        </p>
      </div>

      {/* Base unit */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mb-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Base unit</div>
        </div>
        <div className="px-8 py-8 flex items-end gap-6 flex-wrap">
          {[
            { px: 4,  token: "spacing-1", rem: "0.25rem" },
            { px: 8,  token: "spacing-2", rem: "0.5rem" },
            { px: 16, token: "spacing-4", rem: "1rem" },
            { px: 24, token: "spacing-6", rem: "1.5rem" },
          ].map((u) => (
            <div key={u.px} className="flex flex-col items-center gap-2">
              <div className="bg-brand-500 rounded-sm" style={{ width: u.px, height: 48 }} />
              <div className="text-sm font-mono font-semibold text-gray-900">{u.px}px</div>
              <div className="text-xs text-gray-500">{u.rem}</div>
              <div className="text-xs text-gray-500 font-mono">{u.token}</div>
            </div>
          ))}
          <div className="ml-4 max-w-md text-sm text-gray-600">
            <strong className="text-gray-900">Anchors:</strong> 4 (gap between adjacent text), 8 (default gap),
            16 (body padding), 24 (card padding). Use these whenever possible.
          </div>
        </div>
      </div>

      {/* Spacing scale */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mb-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Spacing scale · 23 steps</div>
          <div className="text-sm text-gray-600 mt-1">Each bar's width equals the spacing value · click to copy</div>
        </div>
        <div className="px-8 py-6">
          {SPACING_SCALE.map(([t, px, rem]) => (
            <SpacingScaleRow key={t} token={t} px={px} rem={rem} />
          ))}
        </div>
      </div>

      {/* Radius scale */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mb-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Radius · 11 steps</div>
          <div className="text-sm text-gray-600 mt-1">From sharp (none) to pill (full) · md (8px) is the default for buttons + inputs, xl (12px) for cards</div>
        </div>
        <div className="px-8 py-10 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {RADIUS_SCALE.map(([t, px, rem]) => (
            <RadiusCard key={t} token={t} px={px} rem={rem} />
          ))}
        </div>
      </div>

      {/* Container widths */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mb-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Container widths · 8 sizes</div>
          <div className="text-sm text-gray-600 mt-1">
            Max-widths for centered page layouts · this design system uses{" "}
            <code className="font-mono text-xs">3xl (1600px)</code> as the outer cap
          </div>
        </div>
        <div className="px-8 py-6">
          {CONTAINER_SCALE.map(([t, px, desc]) => (
            <ContainerRow key={t} token={t} px={px} desc={desc} />
          ))}
        </div>
      </div>

      {/* 12-column grid */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mb-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">12-column grid</div>
          <div className="text-sm text-gray-600 mt-1">12 fluid columns · 16px gutters · 32px outer margin · typical layout patterns below</div>
        </div>
        <div className="px-8 py-8 space-y-6">
          <GridDemo
            label="12 cols"
            spans={Array.from({ length: 12 }, (_, i) => ({ span: 1, label: String(i + 1), tone: "brand" }))}
          />
          <GridDemo
            label="8 + 4 — content + sidebar"
            spans={[
              { span: 8, label: "8 (content)", tone: "gray-100" },
              { span: 4, label: "4 (sidebar)", tone: "gray-200" },
            ]}
          />
          <GridDemo
            label="3 × 4 — three equal cards"
            spans={[
              { span: 4, label: "4", tone: "gray-100" },
              { span: 4, label: "4", tone: "gray-100" },
              { span: 4, label: "4", tone: "gray-100" },
            ]}
          />
          <GridDemo
            label="6 + 6 — two equal columns"
            spans={[
              { span: 6, label: "6", tone: "gray-100" },
              { span: 6, label: "6", tone: "gray-100" },
            ]}
          />
          <GridDemo
            label="2 + 8 + 2 — centered form"
            spans={[
              { span: 2, dashed: true },
              { span: 8, label: "8 (form)", tone: "brand" },
              { span: 2, dashed: true },
            ]}
          />
        </div>
      </div>

      {/* Recipes */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Spacing recipes</div>
          <div className="text-sm text-gray-600 mt-1">Memorize these so you stop guessing</div>
        </div>
        <div className="px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-1 text-sm">
            {SPACING_RECIPES.map(([label, cls, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 py-2 border-b border-gray-100 last:border-0"
              >
                <span className="text-gray-700">{label}</span>
                <div className="flex items-center gap-3">
                  <code className="font-mono text-xs text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded">{cls}</code>
                  <span className="text-xs font-mono text-gray-500 w-32 text-right">{value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TypographyPage() {
  return (
    <section data-page="typography">
      <PageHeader
        title="Typography"
        subtitle="Inter · Display + Text scales · 4 weights · -2% letter-spacing on display"
      />

      {/* Hero specimen card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs p-8 mb-10">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-10 items-start">
          <div>
            <div className="text-sm font-medium text-gray-900 mb-3">Inter</div>
            <div
              className="leading-none font-semibold text-gray-900 tracking-tight mb-6"
              style={{ fontSize: 120 }}
            >
              Ag
            </div>
            <div className="font-mono text-sm text-gray-800 leading-relaxed space-y-0.5">
              <div>ABCDEFGHIJKLMNOPQRSTUVWXYZ</div>
              <div>abcdefghijklmnopqrstuvwxyz</div>
              <div>0123456789 !@#$%^&amp;*()</div>
            </div>
          </div>
          <div className="space-y-4">
            <WeightCard label="Regular" weight={400} />
            <WeightCard label="Medium" weight={500} />
            <WeightCard label="Semibold" weight={600} />
            <WeightCard label="Bold" weight={700} />
          </div>
        </div>
      </div>

      {/* Size scale */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs px-8 py-2">
        {TYPE_SCALE.map((row, i) => (
          <TypeRow key={row.name} row={row} isFirst={i === 0} />
        ))}
      </div>
    </section>
  );
}

/* ============================================================
   Shadows & Blurs page — 8 elevations + 4 inner + 5 glows + 5 rings + 8 blurs
   ============================================================ */

const ELEVATION_SHADOWS: ReadonlyArray<readonly [string, string, string]> = [
  ["none", "none", "Flat — no depth at all."],
  ["xs",   "0 1px 2px 0 rgba(16, 24, 40, 0.05)", "Subtle ring. Table rows, dense lists."],
  ["sm",   "0 1px 2px 0 rgba(16, 24, 40, 0.06), 0 1px 3px 0 rgba(16, 24, 40, 0.10)", "Cards at rest, secondary surfaces."],
  ["md",   "0 2px 4px -2px rgba(16, 24, 40, 0.06), 0 4px 8px -2px rgba(16, 24, 40, 0.10)", "Default card, table hover, dropdown trigger."],
  ["lg",   "0 4px 6px -2px rgba(16, 24, 40, 0.03), 0 12px 16px -4px rgba(16, 24, 40, 0.08)", "Open dropdown, popover, tooltip."],
  ["xl",   "0 8px 8px -4px rgba(16, 24, 40, 0.03), 0 20px 24px -4px rgba(16, 24, 40, 0.08)", "Modal at center, command palette."],
  ["2xl",  "0 24px 48px -12px rgba(16, 24, 40, 0.18)", "Large modal, slide-over drawer."],
  ["3xl",  "0 32px 64px -12px rgba(16, 24, 40, 0.14)", "Full-screen overlay, lightbox, hero."],
  ["skeu", "inset 0 -2px 0 0 rgba(16, 24, 40, 0.12), 0 1px 2px 0 rgba(16, 24, 40, 0.08)", "Tactile filled-button depth."],
] as const;

const INNER_SHADOWS: ReadonlyArray<readonly [string, string, string]> = [
  ["inner-xs", "inset 0 1px 2px 0 rgba(16, 24, 40, 0.05)", "Subtle 1px inset · scroll edge."],
  ["inner-sm", "inset 0 2px 4px 0 rgba(16, 24, 40, 0.06)", "Light inset · inset divider."],
  ["inner-md", "inset 0 4px 8px 0 rgba(16, 24, 40, 0.08)", "Pressed button · active toggle."],
  ["inner-lg", "inset 0 8px 16px -4px rgba(16, 24, 40, 0.10)", "Deep inset · hero panel."],
] as const;

const GLOW_SHADOWS: ReadonlyArray<readonly [string, string, string, string]> = [
  ["glow-brand",   "0 0 24px 0 rgba(255, 121, 24, 0.35)",  "#FF7918", "Primary CTA halo"],
  ["glow-error",   "0 0 24px 0 rgba(239, 68, 68, 0.30)",   "#EF4444", "Error emphasis"],
  ["glow-success", "0 0 24px 0 rgba(16, 185, 129, 0.30)",  "#10B981", "Success state"],
  ["glow-warning", "0 0 24px 0 rgba(234, 179, 8, 0.30)",   "#EAB308", "Warning highlight"],
  ["glow-info",    "0 0 24px 0 rgba(46, 144, 250, 0.30)",  "#2E90FA", "AI thinking / info"],
] as const;

const FOCUS_RINGS: ReadonlyArray<readonly [string, string, string, string]> = [
  ["ring-brand",   "0 0 0 4px rgba(255, 121, 24, 0.24)",   "#FF7918", "Default focus on brand controls"],
  ["ring-gray",    "0 0 0 4px rgba(152, 162, 179, 0.14)",  "#9AA4B2", "Secondary / outlined controls"],
  ["ring-error",   "0 0 0 4px rgba(239, 68, 68, 0.24)",    "#EF4444", "Invalid inputs"],
  ["ring-success", "0 0 0 4px rgba(16, 185, 129, 0.24)",   "#10B981", "Valid / confirmed state"],
  ["ring-warning", "0 0 0 4px rgba(234, 179, 8, 0.24)",    "#EAB308", "Caution state"],
] as const;

const BLUR_SCALE: ReadonlyArray<readonly [string, string, string]> = [
  ["blur-none", "0",    "No blur"],
  ["blur-xs",   "2px",  "Subtle softening"],
  ["blur-sm",   "4px",  "Tooltip backdrop"],
  ["blur-md",   "8px",  "Default glass effect"],
  ["blur-lg",   "16px", "Modal backdrop"],
  ["blur-xl",   "24px", "Hero blur behind content"],
  ["blur-2xl",  "40px", "Decorative blob"],
  ["blur-3xl",  "64px", "Maximum — almost color-only"],
] as const;

function ShadowCard({ name, css, desc }: { name: string; css: string; desc: string }) {
  return (
    <button
      type="button"
      className="group flex flex-col text-left transition-transform hover:-translate-y-0.5 focus:outline-none"
      onClick={() => navigator.clipboard?.writeText(css)}
      title={`Copy: ${css}`}
    >
      <span
        className="block h-24 w-full rounded-xl bg-white"
        style={{ boxShadow: css, border: "1px solid rgba(16,24,40,0.04)" }}
      />
      <span className="mt-3 px-0.5 space-y-1">
        <span className="block text-sm font-mono font-semibold text-gray-800 leading-none">{name}</span>
        <span className="block text-xs text-gray-600 leading-tight">{desc}</span>
      </span>
    </button>
  );
}

function GlowCard({ name, css, hex, desc }: { name: string; css: string; hex: string; desc: string }) {
  return (
    <button
      type="button"
      className="group flex flex-col text-left p-3 transition-transform hover:-translate-y-0.5 focus:outline-none"
      onClick={() => navigator.clipboard?.writeText(css)}
      title={`Copy: ${css}`}
    >
      <span className="block h-20 w-full rounded-xl" style={{ background: hex, boxShadow: css }} />
      <span className="mt-4 px-0.5 space-y-1">
        <span className="block text-sm font-mono font-semibold text-gray-800 leading-none">{name}</span>
        <span className="block text-xs text-gray-600 leading-tight">{desc}</span>
      </span>
    </button>
  );
}

function RingCard({ name, css, hex, desc }: { name: string; css: string; hex: string; desc: string }) {
  return (
    <button
      type="button"
      className="group flex flex-col text-left p-3 transition-transform hover:-translate-y-0.5 focus:outline-none"
      onClick={() => navigator.clipboard?.writeText(css)}
      title={`Copy: ${css}`}
    >
      <span className="flex items-center justify-center h-20 w-full">
        <span
          className="inline-block h-10 w-32 rounded-md bg-white border"
          style={{ borderColor: hex, boxShadow: css }}
        />
      </span>
      <span className="mt-3 px-0.5 space-y-1">
        <span className="block text-sm font-mono font-semibold text-gray-800 leading-none">{name}</span>
        <span className="block text-xs text-gray-600 leading-tight">{desc}</span>
      </span>
    </button>
  );
}

function FilterBlurCard({ name, value, desc }: { name: string; value: string; desc: string }) {
  return (
    <button
      type="button"
      className="group flex flex-col text-left transition-transform hover:-translate-y-0.5 focus:outline-none"
      onClick={() => navigator.clipboard?.writeText(`filter: blur(${value});`)}
      title={`filter: blur(${value})`}
    >
      <span className="relative block h-28 w-full rounded-xl overflow-hidden bg-gray-50 border border-gray-200">
        <span
          className="absolute inset-3 rounded-full"
          style={{
            background: "linear-gradient(135deg, #FF7918 0%, #DD2590 100%)",
            filter: `blur(${value})`,
          }}
        />
      </span>
      <span className="mt-3 px-0.5 space-y-1">
        <span className="block text-sm font-mono font-semibold text-gray-800 leading-none">
          {name} <span className="text-gray-500">· {value}</span>
        </span>
        <span className="block text-xs text-gray-600 leading-tight">{desc}</span>
      </span>
    </button>
  );
}

function BackdropBlurCard({ name, value, desc }: { name: string; value: string; desc: string }) {
  return (
    <button
      type="button"
      className="group flex flex-col text-left transition-transform hover:-translate-y-0.5 focus:outline-none"
      onClick={() => navigator.clipboard?.writeText(`backdrop-filter: blur(${value});`)}
      title={`backdrop-filter: blur(${value})`}
    >
      <span className="flex items-center justify-center h-28 w-full">
        <span
          className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white/30 border border-white/40 text-xs font-mono font-semibold text-white"
          style={{
            backdropFilter: `blur(${value})`,
            WebkitBackdropFilter: `blur(${value})`,
          }}
        >
          {value}
        </span>
      </span>
      <span className="mt-3 px-0.5 space-y-1">
        <span className="block text-sm font-mono font-semibold text-white/95 leading-none">{name}</span>
        <span className="block text-xs text-white/80 leading-tight">{desc}</span>
      </span>
    </button>
  );
}

function ShadowsBlursPage() {
  return (
    <section data-page="shadows-blurs">
      <PageHeader
        title="Shadows & blurs"
        subtitle="8 elevation levels · 4 inner · 5 colored glows · 5 focus rings · 8 blurs · click any to copy CSS"
      />

      {/* Rationale */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs p-6 mb-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Design principle</div>
        <p className="text-base text-gray-700 max-w-3xl">
          Every elevation shadow is a <strong>two-layer stack</strong> — a sharp close-shadow that grounds the
          element + a soft ambient shadow that simulates light bleed. Together they produce natural depth that
          single-shadow systems can't match. Bump up exactly <strong>one level</strong> on hover.
        </p>
      </div>

      {/* Elevation */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Elevation · 8 levels</div>
          <div className="text-sm text-gray-600 mt-1">From flat (none) to maximum overlay (3xl) · plus skeu for tactile button feel</div>
        </div>
        <div className="px-8 py-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
          {ELEVATION_SHADOWS.map(([name, css, desc]) => (
            <ShadowCard key={name} name={name} css={css} desc={desc} />
          ))}
        </div>
      </div>

      {/* Inner */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Inner shadows · 4 levels</div>
          <div className="text-sm text-gray-600 mt-1">For pressed states, inset wells, scroll indicators, divided panels</div>
        </div>
        <div className="px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-8">
          {INNER_SHADOWS.map(([name, css, desc]) => (
            <ShadowCard key={name} name={name} css={css} desc={desc} />
          ))}
        </div>
      </div>

      {/* Colored glows */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Colored glows · for emphasis</div>
          <div className="text-sm text-gray-600 mt-1">Use sparingly on primary CTAs, error states, AI-thinking indicators</div>
        </div>
        <div className="px-8 py-10 grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-8">
          {GLOW_SHADOWS.map(([name, css, hex, desc]) => (
            <GlowCard key={name} name={name} css={css} hex={hex} desc={desc} />
          ))}
        </div>
      </div>

      {/* Focus rings */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Focus rings · 4px @ 24% opacity</div>
          <div className="text-sm text-gray-600 mt-1">
            Applied on <code className="font-mono text-xs">:focus-visible</code> for keyboard navigation
          </div>
        </div>
        <div className="px-8 py-10 grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-8">
          {FOCUS_RINGS.map(([name, css, hex, desc]) => (
            <RingCard key={name} name={name} css={css} hex={hex} desc={desc} />
          ))}
        </div>
      </div>

      {/* Filter blurs */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Filter blurs · 8 levels</div>
          <div className="text-sm text-gray-600 mt-1">
            Applied via <code className="font-mono text-xs">filter: blur(…)</code> — blurs the element itself
          </div>
        </div>
        <div className="px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
          {BLUR_SCALE.map(([name, value, desc]) => (
            <FilterBlurCard key={name} name={name} value={value} desc={desc} />
          ))}
        </div>
      </div>

      {/* Backdrop blurs */}
      <div
        className="rounded-xl shadow-xs mt-6 overflow-hidden border border-gray-200"
        style={{ background: "linear-gradient(135deg, #FACC15 0%, #FF7918 50%, #EE46BC 100%)" }}
      >
        <div className="px-6 py-5 border-b border-white/20 bg-white/10 backdrop-blur-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-white/90">Backdrop blurs · glass morphism</div>
          <div className="text-sm text-white/80 mt-1">
            Applied via <code className="font-mono text-xs">backdrop-filter: blur(…)</code> — blurs the layer
            behind the element. Background shown is intentionally vibrant so the effect is visible.
          </div>
        </div>
        <div className="px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
          {BLUR_SCALE.map(([name, value, desc]) => (
            <BackdropBlurCard key={name} name={name} value={value} desc={desc} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Gradients page ---------------- */

type GradientCategory = { label: string; description: string; keys: readonly string[] };

const GRADIENT_CATEGORIES: readonly GradientCategory[] = [
  {
    label: "Brand",
    description: "Single-hue progressions of brand orange — hero CTAs, badges, and the marketing opt-in `primary-brand` button",
    keys: ["brand-vertical", "brand-horizontal", "brand-diagonal", "brand-soft", "brand-deep", "brand-fade"],
  },
  {
    label: "Multi-color · warm",
    description: "Warm mixes that sit next to brand orange — hero backgrounds, illustration washes",
    keys: ["sunset", "sunrise", "ember", "peach"],
  },
  {
    label: "Multi-color · cool",
    description: "Complementary cool mixes — AI thinking states, data-viz chrome, premium surfaces",
    keys: ["aurora", "ocean", "twilight", "midnight"],
  },
  {
    label: "Mesh",
    description: "Multi-stop radial washes — long hero backgrounds, empty-state canvases",
    keys: ["mesh-warm", "mesh-cool", "mesh-mono"],
  },
  {
    label: "Spotlight · radial",
    description: "Soft tonal spots for cards, section tops, decorative halos",
    keys: ["spot-brand", "spot-cool", "halo-brand"],
  },
  {
    label: "Background fades",
    description: "Subtle top-to-bottom tints for page surfaces — pair with white content cards",
    keys: ["bg-warm", "bg-cool", "bg-neutral"],
  },
  {
    label: "Conic",
    description: "Loader rings, decorative discs, animated chrome",
    keys: ["conic-brand", "conic-warm"],
  },
];

function GradientCard({ name, css }: { name: string; css: string }) {
  const tailwindToken = `bg-[image:var(--none)] bg-gradient-${name}`;
  const cssDecl = `background-image: ${css};`;
  return (
    <button
      type="button"
      className="group flex flex-col text-left transition-transform hover:-translate-y-0.5 focus:outline-none"
      onClick={() => navigator.clipboard?.writeText(cssDecl)}
      title={`Copy: ${cssDecl}`}
    >
      <span
        className="block h-28 w-full rounded-xl ring-1 ring-black/5 shadow-xs"
        style={{ backgroundImage: css, backgroundRepeat: "no-repeat", backgroundSize: "cover" }}
      />
      <span className="mt-3 px-0.5 space-y-1">
        <span className="block text-sm font-mono font-semibold text-gray-800 leading-none">{name}</span>
        <span className="block text-[11px] font-mono text-gray-500 leading-tight truncate" title={tailwindToken}>
          bg-gradient-{name}
        </span>
      </span>
    </button>
  );
}

function GradientsPage() {
  return (
    <section data-page="gradients">
      <PageHeader
        title="Gradients"
        subtitle="25 tokens · 7 categories · brand-anchored on #FF7918 · click any swatch to copy CSS"
      />

      <div className="bg-white border border-gray-200 rounded-xl shadow-xs p-6 mb-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Design principle</div>
        <p className="text-base text-gray-700 max-w-3xl">
          Gradients carry <strong>brand identity</strong> on marketing and hero surfaces — never inside dense product UI,
          where they fight status colors. The brand set stays close to orange; multi-color sets borrow from the warm side first.
          Reach for <strong>mesh</strong> and <strong>spotlight</strong> when a surface needs softness without a solid wash.
        </p>
      </div>

      {GRADIENT_CATEGORIES.map((cat) => (
        <div key={cat.label} className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6 first:mt-0">
          <div className="px-6 py-5 border-b border-gray-200">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">{cat.label}</div>
            <div className="text-sm text-gray-600 mt-1">{cat.description}</div>
          </div>
          <div className="px-8 py-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-8">
            {cat.keys.map((key) => (
              <GradientCard key={key} name={key} css={(gradients as Record<string, string>)[key]} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

/* ---------------- Icons page ---------------- */

type IconColor = {
  key: string;
  label: string;
  value: string; // CSS color
  swatch: string; // Tailwind bg class for the swatch chip
};

const ICON_COLORS: readonly IconColor[] = [
  { key: "gray-900",    label: "Gray 900",    value: "#121926",            swatch: "bg-gray-900" },
  { key: "gray-700",    label: "Gray 700",    value: "#364152",            swatch: "bg-gray-700" },
  { key: "gray-500",    label: "Gray 500",    value: "#697586",            swatch: "bg-gray-500" },
  { key: "gray-400",    label: "Gray 400",    value: "#9AA4B2",            swatch: "bg-gray-400" },
  { key: "brand-500",   label: "Brand",       value: "#FF7918",            swatch: "bg-brand-500" },
  { key: "success-600", label: "Success",     value: "#079455",            swatch: "bg-success-600" },
  { key: "warning-600", label: "Warning",     value: "#DC6803",            swatch: "bg-warning-600" },
  { key: "error-600",   label: "Error",       value: "#D92D20",            swatch: "bg-error-600" },
  { key: "white",       label: "White",       value: "#FFFFFF",            swatch: "bg-white border border-gray-200" },
];

const ICON_SIZE_PRESETS = [16, 20, 24, 28, 32, 40, 48];

/**
 * Pulse's recommended stroke for a given icon size. Smaller icons need a
 * larger relative stroke to stay legible; larger icons need a smaller
 * relative stroke so they don't read as chunky. The curve below is tuned
 * against Lucide's 24/2 anchor.
 */
function recommendedStroke(size: number): number {
  if (size <= 14) return 1.5;
  if (size <= 18) return 1.75;
  if (size <= 32) return 2;
  if (size <= 48) return 1.75;
  return 1.5;
}

function IconsPage() {
  const [query, setQuery] = React.useState("");
  const [size, setSize] = React.useState(24);
  const [autoStroke, setAutoStroke] = React.useState(true);
  const [manualStroke, setManualStroke] = React.useState(2);
  const stroke = autoStroke ? recommendedStroke(size) : manualStroke;
  const setStroke = (v: number) => { setAutoStroke(false); setManualStroke(v); };
  const [color, setColor] = React.useState<IconColor>(ICON_COLORS[1]); // gray-700 default

  const q = query.trim().toLowerCase();
  const names = (Object.keys(iconRegistry) as IconName[]).filter((n) =>
    q === "" ? true : n.toLowerCase().includes(q)
  );
  const brandMarks: readonly { name: string; Cmp: React.ComponentType<React.SVGProps<SVGSVGElement>> }[] = [
    { name: "GoogleColor",    Cmp: GoogleColor },
    { name: "AppleColor",     Cmp: AppleColor },
    { name: "GitHubColor",    Cmp: GitHubColor },
    { name: "XColor",         Cmp: XColor },
    { name: "FacebookColor",  Cmp: FacebookColor },
    { name: "MicrosoftColor", Cmp: MicrosoftColor },
    { name: "LinkedInColor",  Cmp: LinkedInColor },
  ];
  const filteredBrand = brandMarks.filter((b) => (q === "" ? true : b.name.toLowerCase().includes(q)));

  const previewStyle: React.CSSProperties = { width: size, height: size, color: color.value };
  const previewSvgProps = { strokeWidth: stroke };

  return (
    <section data-page="icons">
      <PageHeader
        title="Icons"
        subtitle={`Lucide (MIT) · ${Object.keys(iconRegistry).length} curated + ${brandMarks.length} brand marks · all 1,500 Lucide icons available via @/icons`}
      />

      {/* Defaults — the rule stated before the playground invites deviation */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs p-5 mb-6">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Defaults</div>
            <div className="text-sm text-gray-700 mt-1 max-w-prose">
              Every Pulse icon ships at these values unless a surface explicitly needs otherwise. Prefer the default over a one-off size or color — the system holds together when icons read as one family.
            </div>
          </div>
          <button
            type="button"
            onClick={() => { setSize(24); setAutoStroke(true); setManualStroke(2); setColor(ICON_COLORS[1]); }}
            className="shrink-0 h-8 px-3 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            Reset playground
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {/* Size */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
            <span className="flex items-center justify-center h-10 w-10 rounded-md bg-white border border-gray-200 text-gray-700">
              <Stars01 className="h-6 w-6" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Size</div>
              <div className="text-sm font-semibold text-gray-900 mt-0.5">24 × 24 px</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Optical match to 16px body</div>
            </div>
          </div>
          {/* Stroke */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
            <span className="flex items-center justify-center h-10 w-10 rounded-md bg-white border border-gray-200 text-gray-700">
              <Stars01 className="h-6 w-6" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Stroke</div>
              <div className="text-sm font-semibold text-gray-900 mt-0.5">2 px at 24</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Scales with size · see table below</div>
            </div>
          </div>
          {/* Color */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
            <span className="flex items-center justify-center h-10 w-10 rounded-md bg-white border border-gray-200" style={{ color: "#364152" }}>
              <Stars01 className="h-6 w-6" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Color</div>
              <div className="text-sm font-semibold text-gray-900 mt-0.5">gray-700 <span className="font-mono text-gray-500 font-normal">#364152</span></div>
              <div className="text-[11px] text-gray-500 mt-0.5">WCAG 2.2 AAA on white · inherits currentColor</div>
            </div>
          </div>
        </div>

        {/* Size → stroke recommendation curve */}
        <div className="mt-5 pt-5 border-t border-gray-100">
          <div className="flex items-baseline justify-between mb-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">Recommended stroke by size</div>
            <div className="text-[11px] text-gray-500">Playground uses this when <span className="font-mono text-gray-700">Auto</span> is on</div>
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-9 gap-2">
            {[12, 14, 16, 18, 20, 24, 32, 40, 48].map((s) => {
              const rs = recommendedStroke(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setSize(s); setAutoStroke(true); }}
                  className="group flex flex-col items-center gap-1.5 p-2.5 rounded-lg border border-gray-100 bg-white hover:border-gray-300 hover:shadow-xs transition"
                >
                  <span className="flex items-center justify-center h-10 w-10 text-gray-700">
                    <Stars01 style={{ width: s, height: s }} strokeWidth={rs} />
                  </span>
                  <span className="text-[11px] font-mono text-gray-900">{s}</span>
                  <span className="text-[10px] font-mono text-brand-700">stroke {rs}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Playground — size, stroke, color drive every icon in the grid */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs p-5 mb-6">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Playground</div>
          <code className="font-mono text-[11px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">
            {`<Icon size={${size}} strokeWidth={${stroke}} color="${color.key}" />`}
          </code>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_auto] gap-5 items-start">
          {/* Size */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label htmlFor="icon-size" className="text-xs font-semibold text-gray-700">Size</label>
              <code className="font-mono text-[11px] text-gray-500">{size}px</code>
            </div>
            <input
              id="icon-size"
              type="range"
              min={12}
              max={64}
              step={2}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full accent-gray-900"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {ICON_SIZE_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSize(p)}
                  className={cn(
                    "h-6 px-2 rounded text-[11px] font-mono border transition-colors",
                    size === p
                      ? "bg-gray-900 text-white border-gray-900"
                      : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Stroke — Auto by default, follows the size → stroke curve */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <label htmlFor="icon-stroke" className="text-xs font-semibold text-gray-700">Stroke</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoStroke((v) => !v)}
                  aria-pressed={autoStroke}
                  className={cn(
                    "h-5 px-1.5 rounded text-[10px] font-semibold uppercase tracking-wider transition-colors",
                    autoStroke
                      ? "bg-gray-900 text-white"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  )}
                  title="Auto-pick stroke based on size"
                >
                  Auto
                </button>
                <code className="font-mono text-[11px] text-gray-500">{stroke}</code>
              </div>
            </div>
            <input
              id="icon-stroke"
              type="range"
              min={1}
              max={3}
              step={0.25}
              value={stroke}
              onChange={(e) => setStroke(Number(e.target.value))}
              disabled={autoStroke}
              className={cn("w-full accent-gray-900", autoStroke && "opacity-50 cursor-not-allowed")}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[1, 1.5, 2, 2.5, 3].map((p) => {
                const isRecommended = Math.abs(p - recommendedStroke(size)) < 0.01;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setStroke(p)}
                    className={cn(
                      "h-6 px-2 rounded text-[11px] font-mono border transition-colors relative",
                      Math.abs(stroke - p) < 0.01
                        ? "bg-gray-900 text-white border-gray-900"
                        : "bg-white text-gray-700 border-gray-200 hover:border-gray-300",
                      isRecommended && Math.abs(stroke - p) > 0.01 && "ring-1 ring-brand-300"
                    )}
                    title={isRecommended ? `Recommended for ${size}px` : undefined}
                  >
                    {p}
                  </button>
                );
              })}
              {!autoStroke && (
                <span className="text-[10px] text-gray-500 self-center ml-1">
                  Recommended for {size}px: <span className="font-mono text-brand-700">{recommendedStroke(size)}</span>
                </span>
              )}
            </div>
          </div>

          {/* Preview */}
          <div className="justify-self-start lg:justify-self-end flex items-center justify-center min-w-[120px] h-[120px] rounded-lg border border-gray-200 bg-gray-50">
            <Stars01 style={previewStyle} {...previewSvgProps} />
          </div>
        </div>

        {/* Color swatches */}
        <div className="mt-5 pt-5 border-t border-gray-100">
          <div className="text-xs font-semibold text-gray-700 mb-2">Color</div>
          <div className="flex flex-wrap gap-2">
            {ICON_COLORS.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setColor(c)}
                aria-label={c.label}
                title={c.label}
                className={cn(
                  "flex items-center gap-1.5 h-7 pl-1.5 pr-2.5 rounded-md border text-[11px] font-mono transition-colors",
                  color.key === c.key
                    ? "border-gray-900 bg-gray-50 text-gray-900"
                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                )}
              >
                <span className={cn("h-4 w-4 rounded-full shrink-0", c.swatch)} />
                {c.key}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
        <input
          type="search"
          placeholder={`Search ${Object.keys(iconRegistry).length} icons`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 outline-none focus:border-brand-200 focus:shadow-[0_0_0_3px_rgba(255,121,24,0.18)] transition-shadow"
        />
      </div>

      {/* Curated set */}
      <Card className="mb-6">
        <CardContent>
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-4">Curated set · {names.length} icons</div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-3">
            {names.map((name) => {
              const Cmp = iconRegistry[name];
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(name)}
                  title={`Click to copy: ${name}`}
                  className="group flex flex-col items-center gap-2 p-3 rounded-md border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors outline-none focus-visible:border-brand-300"
                >
                  <Cmp style={previewStyle} {...previewSvgProps} />
                  <span className="text-[10px] text-gray-500 font-mono truncate w-full text-center">{name}</span>
                </button>
              );
            })}
          </div>
          {names.length === 0 && (
            <div className="py-10 text-center text-sm text-gray-500">No icons match &quot;{query}&quot;.</div>
          )}
        </CardContent>
      </Card>

      {/* Brand / OAuth marks — color is inherent, size applies */}
      {filteredBrand.length > 0 && (
        <Card className="mb-6">
          <CardContent>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-4">Brand marks · full color · size follows the playground</div>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-3">
              {filteredBrand.map(({ name, Cmp }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(name)}
                  title={`Click to copy: ${name}`}
                  className="group flex flex-col items-center gap-2 p-3 rounded-md border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors outline-none focus-visible:border-brand-300"
                >
                  <Cmp style={{ width: size, height: size }} />
                  <span className="text-[10px] text-gray-500 font-mono truncate w-full text-center">{name}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-gray-500 max-w-prose">
        Need something not listed? All 1,500+ Lucide icons are tree-shakeable via <code className="font-mono text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">@/icons</code>. Prefer the curated set — adding an alias keeps the system consistent and gives engineers one place to look.
      </p>
    </section>
  );
}

const BTN_SIZES = ["sm", "md", "lg", "xl", "2xl"] as const;
const BTN_SIZE_LABEL: Record<(typeof BTN_SIZES)[number], string> = {
  sm: "Small", md: "Medium", lg: "Large", xl: "Extra Large", "2xl": "2XL",
};

type BtnUsage = { doItems: string[]; dontItems: string[] };

const CheckMini = () => (
  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
);
const XMini = () => (
  <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12" /></svg>
);

function UsageGuide({ doItems, dontItems }: BtnUsage) {
  return (
    <details className="mt-5 group">
      <summary className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 select-none list-none [&::-webkit-details-marker]:hidden">
        <svg className="h-3.5 w-3.5 shrink-0 transition-transform group-open:rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
        Usage guidance
        <span className="text-gray-400 font-normal">· {doItems.length} use · {dontItems.length} avoid</span>
      </summary>
      <div className="grid md:grid-cols-2 gap-3 mt-3">
        <div className="rounded-lg bg-success-25 border border-success-200 px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-success-700 mb-2">
            <CheckMini /> Use when
          </div>
          <ul className="space-y-1.5 text-xs text-gray-700 leading-relaxed">
            {doItems.map((t, i) => (
              <li key={i} className="flex gap-2">
                <span className="bg-success-500 mt-1.5 h-1 w-1 rounded-full shrink-0" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg bg-error-25 border border-error-200 px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-error-700 mb-2">
            <XMini /> Avoid when
          </div>
          <ul className="space-y-1.5 text-xs text-gray-700 leading-relaxed">
            {dontItems.map((t, i) => (
              <li key={i} className="flex gap-2">
                <span className="bg-error-500 mt-1.5 h-1 w-1 rounded-full shrink-0" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}

function NumberedSection({ num, title, description, usage, children }: {
  num: number; title: string; description: string; usage?: BtnUsage; children: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xs px-6 py-6">
      <div className="flex items-baseline gap-3 mb-4 pb-3 border-b border-gray-100">
        <span className="font-mono text-xs font-semibold text-brand-600">{num.toString().padStart(2, "0")}</span>
        <span className="text-base font-semibold text-gray-900">{title}</span>
        <span className="text-xs text-gray-500 ml-auto text-right">{description}</span>
      </div>
      {children}
      {usage && <UsageGuide {...usage} />}
    </div>
  );
}

function BtnRow({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

function SubGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 last:mb-0">
      <div className="text-xs font-medium text-gray-500 mb-2">{label}</div>
      <BtnRow>{children}</BtnRow>
    </div>
  );
}

const BTN_USAGE: Record<number, BtnUsage> = {
  1: {
    doItems: [
      "Solid: Save, Submit, Continue in tables, forms, dialogs",
      "Gradient: hero CTAs on landing / marketing pages only",
      'One primary per view — reserve for the "go" action',
    ],
    dontItems: [
      "Two primaries side-by-side (they weaken each other)",
      "Gradient inside data tables or dense forms",
      "Destructive actions — use destructive-primary instead",
    ],
  },
  2: {
    doItems: [
      "Alternate to a primary (Cancel next to Save)",
      "Toolbar actions with equal weight",
      "secondary-color inside brand-heavy panels",
    ],
    dontItems: [
      "As the main call-to-action",
      "Multiple secondary-color in the same row (visual noise)",
      "Destructive actions — use destructive-secondary",
    ],
  },
  3: {
    doItems: [
      "Low-stakes actions in dense tables",
      "Row-level actions (Edit, Duplicate, More)",
      "Alongside a primary when hierarchy matters",
    ],
    dontItems: [
      "The single/main affordance in a critical flow",
      "Destructive actions — use destructive-tertiary",
      "Places where the user needs high visibility",
    ],
  },
  4: {
    doItems: [
      'Inline text actions ("Learn more", "View details")',
      "Promotional or highlighted secondary paths",
      "Inside cards/rows as a subtle CTA",
    ],
    dontItems: [
      "Critical or irreversible actions",
      "Chaining several in a row (looks like navigation)",
      "When the surrounding text is already brand-colored",
    ],
  },
  5: {
    doItems: [
      "Cancel next to a link-color action",
      "Footer or help-text links",
      "Skip · Not now · Maybe later flows",
    ],
    dontItems: [
      "Where the action needs to catch attention",
      "As the confirming action in a form",
      "Against gray backgrounds (contrast too low)",
    ],
  },
  6: {
    doItems: [
      'Create/add flows (Plus + "New project")',
      "Import/export with recognizable glyphs",
      "Actions where the icon reinforces the label",
    ],
    dontItems: [
      "Decorative icons unrelated to the action",
      "Very long labels — icon impact drops",
      "Two leading icons on the same button",
    ],
  },
  7: {
    doItems: [
      'Navigation or progression ("Continue" + arrow)',
      "Reveal patterns (dropdown chevron, expand)",
      "External links (arrow-up-right)",
    ],
    dontItems: [
      "Save/Submit — hints at a next step that isn't there",
      "Destructive actions — trailing arrow implies continuity",
      "Combining with a leading icon (visually cluttered)",
    ],
  },
  8: {
    doItems: [
      "Toolbar controls with universal glyphs (Search, Menu)",
      "Dense table row actions (Edit, Delete, More)",
      "When space is limited and meaning is obvious",
    ],
    dontItems: [
      "Without an aria-label (screen readers can't parse)",
      "Ambiguous glyphs (Gear, Layers) — use a text button",
      "Destructive icon-only without a confirmation dialog",
    ],
  },
  9: {
    doItems: [
      "Async actions that exceed ~200 ms",
      "Form submissions with API calls",
      "Bulk operations (Export CSV, Send invites)",
    ],
    dontItems: [
      "Button width shifting between states",
      'Hiding the label — use "Saving…" not just a spinner',
      "Loading state that never times out",
    ],
  },
  10: {
    doItems: [
      "Action blocked by an unmet requirement",
      "Paired with helper text explaining why",
      "On step-forward when required fields are empty",
    ],
    dontItems: [
      "To permanently hide a feature — remove it instead",
      "Disabled-only feedback without an explanation",
      "On the primary CTA without a validation hint",
    ],
  },
  11: {
    doItems: [
      "Confirming an irreversible action inside a modal",
      '"Delete permanently" · "Wipe data" · "Erase account"',
      "Once per confirmation flow, paired with Cancel",
    ],
    dontItems: [
      "As the entry point to a delete flow",
      "Outside of a confirmation dialog",
      "For soft deletes — use destructive-secondary",
    ],
  },
  12: {
    doItems: [
      "Reversible dangerous actions (Archive, Remove, Unpublish)",
      "Table row actions where delete is optional",
      "Entry point that opens a confirm modal",
    ],
    dontItems: [
      "Irreversible actions — use destructive-primary",
      "Same row as a destructive-primary (mixed signals)",
      "Where a plain secondary would suffice",
    ],
  },
  13: {
    doItems: [
      "Trash icon in every row of a table",
      "Ghost delete inside a card or list item",
      "Alongside other ghost row-level actions",
    ],
    dontItems: [
      "As the only path to an irreversible action",
      "Without a confirmation dialog",
      'Where the icon alone isn\'t universally read as "delete"',
    ],
  },
};

/* -- Docs shell primitives (Spectrum HQ docs shape) -- */

function DocSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="text-2xl font-semibold text-gray-900 mb-4">{title}</h2>
      {children}
    </section>
  );
}

function CodeBlock({ cmd }: { cmd: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <div className="relative rounded-lg bg-gray-900 text-gray-100 px-4 py-3 font-mono text-sm overflow-x-auto">
      <code>{cmd}</code>
      <button
        type="button"
        onClick={() => { navigator.clipboard?.writeText(cmd); setCopied(true); setTimeout(() => setCopied(false), 1200); }}
        className="absolute right-2 top-2 h-7 px-2 text-xs rounded-md bg-gray-800 hover:bg-gray-700 text-gray-200 inline-flex items-center gap-1"
      >
        <Copy className="h-3 w-3" /> {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function UsageRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-gray-100 py-5 last:border-b-0">
      <div className="flex items-baseline justify-between gap-4 mb-3">
        <div className="text-sm font-semibold text-gray-900">{label}</div>
        {hint && <code className="font-mono text-[11px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">{hint}</code>}
      </div>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-sm text-gray-700">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2">
          <span className="text-gray-400 mt-1.5 shrink-0 h-1 w-1 rounded-full bg-gray-400" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

const BTN_FAQ = [
  { q: "When should I use the gradient primary over the gray-900 primary?", a: "Reach for the gradient on marketing, landing, pricing, and signup entry points — one per screen. Everywhere inside the product (forms, dialogs, toolbars, table footers), use the gray-900 primary so the brand doesn't fight status colors." },
  { q: "Why does the destructive button have three variants?", a: "The three hierarchies let the component express the confidence of the action: destructive-primary for the final commit, destructive-secondary for a confirm-first screen, destructive-tertiary for an inline delete that should recede until hovered." },
  { q: "Where do icon-only buttons apply?", a: "Toolbars, table rows, chip-trailing closes, and any dense UI where a label would waste space. Always pair with `aria-label` so screen-reader users still know the action." },
  { q: "How does the loading state work?", a: "`<Button loading>` swaps the leading icon for a spinner, disables the button (prevents double-submit), and keeps the label visible so the user knows which action is running." },
  { q: "Can I use a Button as a link?", a: "Yes — pass `asChild` and nest an `<a>` or router `<Link>`. The styles stay the same; the semantics become anchor." },
  { q: "What's the focus ring behaviour?", a: "`focus-visible` only. Mouse users get the hover bloom; keyboard users get the 4px brand-tinted ring — the brand's single appearance on system surfaces." },
];

function ButtonsPage() {
  return (
    <section data-page="buttons" className="max-w-4xl">
      <PageHeader
        title="Button"
        subtitle="A pre-designed set of buttons — gray-900 commit, brand gradient marketing CTA, outlined secondary, ghost tertiary, link inline, destructive trio, loading, and icon variants."
      />

      <div className="space-y-12">
        <DocSection id="usage" title="Usage">
          <div className="rounded-xl border border-gray-200 bg-white">
            <div className="px-6">
              <UsageRow label="Primary · gray-900 (system default)" hint='hierarchy="primary"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="primary" size={s}>{BTN_SIZE_LABEL[s]}</Button>)}
              </UsageRow>
              <UsageRow label="Primary · brand gradient (marketing opt-in)" hint='hierarchy="primary-brand"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="primary-brand" size={s}>{BTN_SIZE_LABEL[s]}</Button>)}
              </UsageRow>
              <UsageRow label="Secondary · navy" hint='hierarchy="secondary-navy"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="secondary-navy" size={s}>{BTN_SIZE_LABEL[s]}</Button>)}
              </UsageRow>
              <UsageRow label="Secondary · gray" hint='hierarchy="secondary-gray"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="secondary-gray" size={s}>{BTN_SIZE_LABEL[s]}</Button>)}
              </UsageRow>
              <UsageRow label="Secondary · color" hint='hierarchy="secondary-color"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="secondary-color" size={s}>{BTN_SIZE_LABEL[s]}</Button>)}
              </UsageRow>
              <UsageRow label="Tertiary · gray (ghost)" hint='hierarchy="tertiary-gray"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="tertiary-gray" size={s}>{BTN_SIZE_LABEL[s]}</Button>)}
              </UsageRow>
              <UsageRow label="Tertiary · color (ghost brand)" hint='hierarchy="tertiary-color"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="tertiary-color" size={s}>{BTN_SIZE_LABEL[s]}</Button>)}
              </UsageRow>
              <UsageRow label="Link · color" hint='hierarchy="link-color"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="link-color" size={s}>{BTN_SIZE_LABEL[s]}</Button>)}
              </UsageRow>
              <UsageRow label="Link · gray" hint='hierarchy="link-gray"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="link-gray" size={s}>{BTN_SIZE_LABEL[s]}</Button>)}
              </UsageRow>
              <UsageRow label="Destructive · primary" hint='hierarchy="destructive-primary"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="destructive-primary" size={s}>Delete</Button>)}
              </UsageRow>
              <UsageRow label="Destructive · secondary" hint='hierarchy="destructive-secondary"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="destructive-secondary" size={s}>Delete</Button>)}
              </UsageRow>
              <UsageRow label="Destructive · tertiary" hint='hierarchy="destructive-tertiary"'>
                {BTN_SIZES.map((s) => <Button key={s} hierarchy="destructive-tertiary" size={s}>Delete</Button>)}
              </UsageRow>
              <UsageRow label="With leading icon">
                <Button hierarchy="primary" leadingIcon={<Plus />}>New application</Button>
                <Button hierarchy="secondary-gray" leadingIcon={<Download />}>Export CSV</Button>
                <Button hierarchy="secondary-color" leadingIcon={<Stars01 />}>Run AI decision</Button>
                <Button hierarchy="link-color" leadingIcon={<Plus />}>Add project</Button>
              </UsageRow>
              <UsageRow label="With trailing icon">
                <Button hierarchy="primary" trailingIcon={<ArrowRight />}>Continue</Button>
                <Button hierarchy="secondary-gray" trailingIcon={<ExternalLink />}>View report</Button>
                <Button hierarchy="link-color" trailingIcon={<ArrowRight />}>Learn more</Button>
              </UsageRow>
              <UsageRow label="Icon only">
                <Button hierarchy="primary" iconOnly aria-label="Add"><Plus /></Button>
                <Button hierarchy="secondary-gray" iconOnly aria-label="Copy"><Copy /></Button>
                <Button hierarchy="tertiary-gray" iconOnly aria-label="More"><Menu /></Button>
                <Button hierarchy="destructive-tertiary" iconOnly aria-label="Delete"><Trash /></Button>
              </UsageRow>
              <UsageRow label="Loading">
                <Button hierarchy="primary" loading>Saving…</Button>
                <Button hierarchy="secondary-gray" loading>Fetching…</Button>
                <Button hierarchy="destructive-primary" loading>Deleting…</Button>
              </UsageRow>
              <UsageRow label="Disabled">
                <Button hierarchy="primary" disabled>Save</Button>
                <Button hierarchy="secondary-gray" disabled>Cancel</Button>
                <Button hierarchy="destructive-primary" disabled>Delete</Button>
              </UsageRow>
            </div>
          </div>
        </DocSection>

        <DocSection id="code" title="Code">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Source</div>
              <CodeBlock cmd="src/components/Button.tsx" />
              <p className="text-xs text-gray-500 mt-2">Public API exported from <code className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-[11px]">@/components</code>. Variants live in a single <code className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-[11px]">cva()</code> definition at the top of the file.</p>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Import</div>
              <CodeBlock cmd={`import { Button } from "@/components";`} />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Example</div>
              <CodeBlock cmd={`<Button hierarchy="primary" size="md" leadingIcon={<Plus />}>\n  New application\n</Button>`} />
            </div>
          </div>
        </DocSection>

        <DocSection id="overview" title="Overview">
          <p className="text-base text-gray-700 leading-relaxed max-w-prose">
            The Pulse Button is the primary action primitive across the design system. It covers every commit path on
            system surfaces — gray-900 by default, brand gradient when the surface is marketing — plus the secondary,
            tertiary, link, and destructive escalations. Every variant ships with a tactile shadow, 100ms hover,
            keyboard-only focus ring, loading state, and disabled state baked in.
          </p>
        </DocSection>

        <DocSection id="technologies" title="Technologies">
          <BulletList items={[
            "React 18 · TypeScript",
            "Tailwind CSS · class-variance-authority (cva) for the 13 variants",
            "@radix-ui/react-slot to support `asChild` for anchor / router-link composition",
            "Lucide icons (re-exported from the Pulse icon registry)",
            "No runtime dependencies beyond React + Radix Slot",
          ]} />
        </DocSection>

        <DocSection id="use-cases" title="Use cases">
          <BulletList items={[
            "Form commit actions (Save, Submit, Publish) — gray-900 primary",
            "Marketing hero CTAs — gradient primary-brand or primary-hero",
            "Cancel / Back — secondary-gray",
            "Destructive confirmations in AlertDialog — destructive-primary",
            "Inline actions in a table row — tertiary-gray or icon-only",
            "Text-only links inside body copy — link-color / link-gray",
          ]} />
        </DocSection>

        <DocSection id="features" title="Features">
          <BulletList items={[
            "13 hierarchies × 5 sizes = every commit scenario covered",
            "Keyboard-only focus ring (focus-visible, 4px, brand-tinted)",
            "Gray-900 hover bloom (never brand orange) — honors the three-color rule",
            "Built-in loading state with aria-busy and disabled coupling",
            "`asChild` for anchor / router-link rendering without losing styles",
            "Theme-agnostic — resolves every value through semantic tokens",
          ]} />
        </DocSection>

        <DocSection id="accessibility" title="Accessibility">
          <BulletList items={[
            "Every icon-only button requires `aria-label` — enforced by TypeScript when iconOnly is set",
            "Loading state sets aria-busy and disables the button to prevent double-submit",
            "Focus ring only appears on keyboard navigation (focus-visible), not after a mouse click",
            "Contrast meets WCAG 2.2 AA at every size and hierarchy under both light and dark themes",
            "Touch target meets 44×44 AAA at size md and above",
          ]} />
        </DocSection>

        <DocSection id="customization" title="Customization">
          <BulletList items={[
            "Use `className` to append Tailwind utilities — tailwind-merge resolves collisions with the variant's classes",
            "Add a new hierarchy by extending the cva variants map in Button.tsx — the public API stays the same",
            "Swap the brand gradient by changing a token in src/tokens/primitives/gradients.ts — every primary-brand button updates in lockstep",
          ]} />
        </DocSection>

        <DocSection id="faq" title="FAQ">
          <div className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100">
            {BTN_FAQ.map((f, i) => (
              <details key={i} className="group p-4">
                <summary className="flex items-center justify-between cursor-pointer text-sm font-semibold text-gray-900 list-none">
                  <span>{f.q}</span>
                  <ChevronDown className="h-4 w-4 text-gray-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm text-gray-700 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </DocSection>
      </div>
    </section>
  );
}


function ButtonGroupPage() {
  return (
    <section data-page="button-group">
      <PageHeader title="Button group" subtitle="Joined / segmented buttons — for view toggles, filters, date ranges" />
      <Card>
        <CardContent className="space-y-8">
          <Block title="Text labels">
            <ButtonGroup defaultValue="month">
              <ButtonGroupItem value="day">Day</ButtonGroupItem>
              <ButtonGroupItem value="week">Week</ButtonGroupItem>
              <ButtonGroupItem value="month">Month</ButtonGroupItem>
              <ButtonGroupItem value="quarter">Quarter</ButtonGroupItem>
              <ButtonGroupItem value="year">Year</ButtonGroupItem>
            </ButtonGroup>
          </Block>
          <Block title="With leading icons">
            <ButtonGroup defaultValue="grid">
              <ButtonGroupItem value="grid" leadingIcon={<Grid />}>Grid</ButtonGroupItem>
              <ButtonGroupItem value="list" leadingIcon={<Menu />}>List</ButtonGroupItem>
              <ButtonGroupItem value="chart" leadingIcon={<BarChart />}>Chart</ButtonGroupItem>
            </ButtonGroup>
          </Block>
          <Block title="Icon-only">
            <ButtonGroup defaultValue="grid">
              <ButtonGroupItem value="grid" iconOnly aria-label="Grid"><Grid /></ButtonGroupItem>
              <ButtonGroupItem value="list" iconOnly aria-label="List"><Menu /></ButtonGroupItem>
              <ButtonGroupItem value="chart" iconOnly aria-label="Chart"><BarChart /></ButtonGroupItem>
            </ButtonGroup>
          </Block>
        </CardContent>
      </Card>
    </section>
  );
}

function SocialButtonsPage() {
  return (
    <section data-page="social-buttons">
      <PageHeader title="Social buttons" subtitle="For OAuth sign-in flows · brand icons preserved in color" />
      <Card>
        <CardContent className="space-y-8">
          <Block title="Default mode">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
              {(["google","apple","github","microsoft","x","facebook","linkedin"] as const).map((p) => (
                <SocialButton key={p} provider={p} />
              ))}
            </div>
          </Block>
          <Block title="Brand mode">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
              {(["google","apple","github","microsoft","x","facebook","linkedin"] as const).map((p) => (
                <SocialButton key={p} mode="brand" provider={p} />
              ))}
            </div>
          </Block>
        </CardContent>
      </Card>
    </section>
  );
}

function CloseButtonPage() {
  return (
    <section data-page="close-button">
      <PageHeader title="Close button" subtitle="Dedicated X for modals, drawers, toasts, dismissible badges" />
      <Card>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <CloseButton size="sm" />
            <CloseButton size="md" />
            <CloseButton size="lg" />
            <CloseButton size="xl" />
            <span className="text-sm text-gray-500 mx-3">/</span>
            <CloseButton theme="brand" />
            <CloseButton theme="ghost" />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

/* ============================================================
   Avatars page
   ============================================================ */

const SAMPLE_PEOPLE = [
  { name: "Olivia Reyna",    title: "Product Designer",  src: "https://i.pravatar.cc/120?img=47" },
  { name: "Marcus Chen",     title: "Engineering Lead",  src: "https://i.pravatar.cc/120?img=12" },
  { name: "Priya Sharma",    title: "Data Scientist",    src: "https://i.pravatar.cc/120?img=49" },
  { name: "Liam Anderson",   title: "Customer Success",  src: "https://i.pravatar.cc/120?img=33" },
  { name: "Zara Okonkwo",    title: "Marketing",         src: "https://i.pravatar.cc/120?img=44" },
  { name: "Hiroshi Tanaka",  title: "Backend Engineer",  src: "https://i.pravatar.cc/120?img=68" },
  { name: "Sofia Russo",     title: "QA Engineer",       src: "https://i.pravatar.cc/120?img=45" },
  { name: "Kai Patel",       title: "DevOps",            src: "https://i.pravatar.cc/120?img=14" },
];

const AVATAR_SIZES: ReadonlyArray<{ size: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl"; px: number }> = [
  { size: "xs",  px: 24 },
  { size: "sm",  px: 32 },
  { size: "md",  px: 40 },
  { size: "lg",  px: 48 },
  { size: "xl",  px: 56 },
  { size: "2xl", px: 64 },
  { size: "3xl", px: 96 },
];

function AvatarsPage() {
  return (
    <section data-page="avatars">
      <PageHeader
        title="Avatars"
        subtitle="7 sizes · 3-tier fallback (image → initials → icon) · status dots · groups · profile"
      />

      {/* Sizes */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Sizes</CardTitle>
          <CardDescription>From 24px (xs) compact lists to 96px (3xl) profile hero</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-end flex-wrap gap-x-8 gap-y-4">
            {AVATAR_SIZES.map(({ size, px }) => (
              <div key={size} className="flex flex-col items-center gap-2">
                <Avatar size={size} src={SAMPLE_PEOPLE[0]!.src} name={SAMPLE_PEOPLE[0]!.name} />
                <div className="text-xs font-mono font-semibold text-gray-800 leading-none">{size}</div>
                <div className="text-xs text-gray-500 leading-none">{px}px</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Fallback waterfall */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Fallback waterfall</CardTitle>
          <CardDescription>
            <code className="font-mono text-xs">src</code> loads → image · loading fails OR no src → initials with
            stable color from name hash · no name → user icon
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex flex-col items-center gap-2">
              <Avatar size="xl" src={SAMPLE_PEOPLE[1]!.src} name={SAMPLE_PEOPLE[1]!.name} />
              <div className="text-xs font-mono text-gray-700">image</div>
              <div className="text-xs text-gray-500">src loads</div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Avatar size="xl" name="Olivia Reyna" />
              <div className="text-xs font-mono text-gray-700">initials</div>
              <div className="text-xs text-gray-500">"OR" · stable color</div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Avatar size="xl" src="https://broken-url.example/x.jpg" name="Liam Anderson" />
              <div className="text-xs font-mono text-gray-700">image fails</div>
              <div className="text-xs text-gray-500">→ falls to initials</div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Avatar size="xl" />
              <div className="text-xs font-mono text-gray-700">anonymous</div>
              <div className="text-xs text-gray-500">no name → icon</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Shapes */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Shapes</CardTitle>
          <CardDescription>Circle (default for people) · square (rounded-md, for orgs/teams)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-8">
            <div className="flex flex-col items-center gap-2">
              <Avatar size="xl" src={SAMPLE_PEOPLE[2]!.src} name={SAMPLE_PEOPLE[2]!.name} shape="circle" />
              <div className="text-xs font-mono text-gray-700">circle</div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Avatar size="xl" src={SAMPLE_PEOPLE[2]!.src} name={SAMPLE_PEOPLE[2]!.name} shape="square" />
              <div className="text-xs font-mono text-gray-700">square</div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Avatar size="xl" name="Acme Inc" shape="square" />
              <div className="text-xs font-mono text-gray-700">square · initials</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status dots */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Status dots</CardTitle>
          <CardDescription>Bottom-right indicator with 2px white ring · sized proportionally</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-8">
            {(["online", "busy", "away", "offline"] as const).map((status) => (
              <div key={status} className="flex flex-col items-center gap-2">
                <Avatar
                  size="xl"
                  src={SAMPLE_PEOPLE[0]!.src}
                  name={SAMPLE_PEOPLE[0]!.name}
                  status={status}
                />
                <div className="text-xs font-mono text-gray-700 capitalize">{status}</div>
              </div>
            ))}
            <div className="flex flex-col items-center gap-2">
              <Avatar size="xl" name="Marcus Chen" status="online" />
              <div className="text-xs font-mono text-gray-700">initials + status</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Avatar Group */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Avatar group</CardTitle>
          <CardDescription>
            Stack with negative-margin overlap + 2px white ring · automatic "+N" overflow pill
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              4 visible
            </div>
            <AvatarGroup size="md">
              {SAMPLE_PEOPLE.slice(0, 4).map((p) => (
                <Avatar key={p.name} src={p.src} name={p.name} />
              ))}
            </AvatarGroup>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              4 + 4 hidden = +4 pill
            </div>
            <AvatarGroup size="md" max={4} total={8}>
              {SAMPLE_PEOPLE.map((p) => (
                <Avatar key={p.name} src={p.src} name={p.name} />
              ))}
            </AvatarGroup>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Sizes — sm / md / lg
            </div>
            <div className="flex items-center gap-8">
              <AvatarGroup size="sm" max={3} total={6}>
                {SAMPLE_PEOPLE.map((p) => (
                  <Avatar key={p.name} src={p.src} name={p.name} />
                ))}
              </AvatarGroup>
              <AvatarGroup size="md" max={3} total={6}>
                {SAMPLE_PEOPLE.map((p) => (
                  <Avatar key={p.name} src={p.src} name={p.name} />
                ))}
              </AvatarGroup>
              <AvatarGroup size="lg" max={3} total={6}>
                {SAMPLE_PEOPLE.map((p) => (
                  <Avatar key={p.name} src={p.src} name={p.name} />
                ))}
              </AvatarGroup>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AvatarProfile */}
      <Card>
        <CardHeader>
          <CardTitle>Avatar profile</CardTitle>
          <CardDescription>
            Avatar + name + subtitle composition — for menu dropdowns, headers, comment lines
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SAMPLE_PEOPLE.slice(0, 4).map((p) => (
              <AvatarProfile
                key={p.name}
                size="md"
                title={p.name}
                subtitle={`${p.title} · ${p.name.toLowerCase().replace(/\s+/g, ".")}@scienaptic.com`}
                avatarProps={{ src: p.src, name: p.name, status: "online" }}
              />
            ))}
          </div>
          <div className="pt-6 border-t border-gray-200">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
              Sizes — sm / md / lg
            </div>
            <div className="space-y-4">
              <AvatarProfile
                size="sm"
                title="Olivia Reyna"
                subtitle="Product Designer"
                avatarProps={{ src: SAMPLE_PEOPLE[0]!.src, name: SAMPLE_PEOPLE[0]!.name }}
              />
              <AvatarProfile
                size="md"
                title="Olivia Reyna"
                subtitle="Product Designer · olivia@scienaptic.com"
                avatarProps={{ src: SAMPLE_PEOPLE[0]!.src, name: SAMPLE_PEOPLE[0]!.name }}
              />
              <AvatarProfile
                size="lg"
                title="Olivia Reyna"
                subtitle="Product Designer · olivia@scienaptic.com"
                avatarProps={{ src: SAMPLE_PEOPLE[0]!.src, name: SAMPLE_PEOPLE[0]!.name }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function BadgesPage() {
  const tones = ["gray","brand","success","warning","error","blue","indigo","purple","pink","ai"] as const;
  return (
    <section data-page="badges">
      <PageHeader title="Badges" subtitle="4 variants × 10 tones × 3 sizes" />
      <Card>
        <CardContent className="space-y-6">
          <Block title="Pill · color">
            <div className="flex flex-wrap gap-2">
              {tones.map((t) => <Badge key={t} tone={t} dot>{t}</Badge>)}
            </div>
          </Block>
          <Block title="Pill · outline">
            <div className="flex flex-wrap gap-2">
              {tones.map((t) => <Badge key={t} variant="pill-outline" tone={t}>{t}</Badge>)}
            </div>
          </Block>
          <Block title="Badge · color (squared)">
            <div className="flex flex-wrap gap-2">
              {tones.map((t) => <Badge key={t} variant="badge-color" tone={t}>{t}</Badge>)}
            </div>
          </Block>
          <Block title="Badge · modern (white surface + dot)">
            <div className="flex flex-wrap gap-2">
              {tones.map((t) => <Badge key={t} variant="badge-modern" tone={t} dot>{t}</Badge>)}
            </div>
          </Block>
        </CardContent>
      </Card>
    </section>
  );
}

function BadgeGroupsPage() {
  return (
    <section data-page="badge-groups">
      <PageHeader title="Badge groups" subtitle="Composite badge with leading pill + trailing message" />
      <Card>
        <CardContent className="space-y-6">
          <Block title="Pill · color">
            <div className="flex flex-wrap gap-3">
              <BadgeGroup theme="brand" addonText="New" trailingIcon={<ArrowRight />}>
                AI Decisioning v2 just shipped
              </BadgeGroup>
              <BadgeGroup theme="success" addonText="Live" trailingIcon={<ArrowRight />}>
                Real-time scoring is GA
              </BadgeGroup>
              <BadgeGroup theme="warning" addonText="Action" trailingIcon={<ArrowRight />}>
                7 applications need review
              </BadgeGroup>
              <BadgeGroup theme="ai" addonText="AI" trailingIcon={<ArrowRight />}>
                Try the new fraud model
              </BadgeGroup>
            </div>
          </Block>
          <Block title="Modern · with colored dot">
            <div className="flex flex-wrap gap-3">
              <BadgeGroup variant="modern" theme="brand" addonText="New" dot trailingIcon={<ArrowRight />}>
                Faster decisioning is here
              </BadgeGroup>
              <BadgeGroup variant="modern" theme="success" addonText="Live" dot>
                Auto-scoring 1,932 applications today
              </BadgeGroup>
              <BadgeGroup variant="modern" theme="ai" addonText="AI" dot trailingIcon={<ArrowRight />}>
                Run an AI-powered audit
              </BadgeGroup>
            </div>
          </Block>
        </CardContent>
      </Card>
    </section>
  );
}

function StatusPillsPage() {
  return (
    <section data-page="status-pills">
      <PageHeader title="Status pills" subtitle="Domain-specific for credit / decisioning workflows" />
      <Card>
        <CardContent className="space-y-4">
          <Block title="Modern · white surface with colored dot">
            <div className="flex flex-wrap gap-3">
              <StatusPill status="approved" />
              <StatusPill status="declined" />
              <StatusPill status="review" />
              <StatusPill status="ai" />
              <StatusPill status="neutral" />
            </div>
          </Block>
          <Block title="Soft">
            <div className="flex flex-wrap gap-3">
              <StatusPill status="approved" variant="soft" />
              <StatusPill status="declined" variant="soft" />
              <StatusPill status="review" variant="soft" />
              <StatusPill status="ai" variant="soft" />
              <StatusPill status="neutral" variant="soft" />
            </div>
          </Block>
        </CardContent>
      </Card>
    </section>
  );
}

function FormsPage() {
  return (
    <section data-page="forms">
      <PageHeader title="Forms & inputs" subtitle="Labels, helper text, validation states, addons" />
      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Email" required helper="We'll never share your email." htmlFor="email">
              <Input id="email" type="email" placeholder="you@scienaptic.com" leadingIcon={<Mail />} />
            </Field>
            <Field label="Search" htmlFor="search">
              <Input id="search" placeholder="Search applications..." leadingIcon={<Search />} />
            </Field>
            <Field label="Website" htmlFor="website">
              <Input id="website" leadingAddon="https://" placeholder="scienaptic.com" />
            </Field>
            <Field label="API key" htmlFor="apikey" error="This key has expired.">
              <Input id="apikey" defaultValue="sk_live_••••••••••••" invalid />
            </Field>
            <Field label="Disabled" htmlFor="disabled" helper="Read-only field">
              <Input id="disabled" defaultValue="Locked value" disabled />
            </Field>
            <Field label="Small" htmlFor="small">
              <Input id="small" size="sm" placeholder="Small input" />
            </Field>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

/* Small "default" chip — consistent marker across every showcase section
   so readers can spot the baseline value at a glance. */
function DefaultChip() {
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-gray-200 text-gray-700 text-[10px] font-semibold uppercase tracking-wider">
      default
    </span>
  );
}

/* Reusable sample fill for elevation/radius swatches. The caption is
   centred under each specimen so the eye reads the surface first. */
function CardSpecimen({
  elevation, radius, caption, px, isDefault,
}: {
  elevation?: "flat" | "xs" | "sm" | "md" | "lg";
  radius?: "md" | "lg" | "xl" | "2xl";
  caption: string;
  px: string;
  isDefault?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <Card
        elevation={elevation}
        radius={radius}
        className="w-full h-32"
        aria-hidden="true"
      />
      <div className="text-center">
        <div className="font-mono text-sm text-gray-900 flex items-center justify-center gap-2">
          <span>{caption}</span>
          {isDefault && <DefaultChip />}
        </div>
        <div className="text-xs text-gray-600 mt-1">{px}</div>
      </div>
    </div>
  );
}

/* Hover-state specimen — renders with the target shadow APPLIED AT REST
   so readers can visually compare lift levels without hovering each one.
   The second-ring `ring-brand-500/0` is a no-op placeholder that keeps
   the surface identical to a real Card; interactivity is demo'd in the
   dedicated "Try hover" card above the grid. */
function HoverStateSpecimen({
  shadowClass, propValue, caption, hint, isDefault,
}: {
  shadowClass: string;
  propValue: string;
  caption: string;
  hint: string;
  isDefault?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={`w-full h-32 bg-white border border-gray-200 rounded-xl ${shadowClass}`}
        aria-hidden="true"
      />
      <div className="text-center">
        <div className="font-mono text-sm text-gray-900 flex items-center justify-center gap-2">
          <span>{caption} <span className="text-gray-500">· {hint}</span></span>
          {isDefault && <DefaultChip />}
        </div>
        <div className="font-mono text-xs text-brand-700 mt-1">{propValue}</div>
      </div>
    </div>
  );
}

function CardsPage() {
  return (
    <section data-page="cards">
      <PageHeader
        title="Cards"
        subtitle="Surface primitive · 5 elevations × 4 radii × interactive · composable Header / Content / Footer"
      />

      {/* Design principle — the illustration demonstrates the principle itself:
          a Card surface with its three composable slots called out.
          Tasteful brand hairline, no shadow stack (this is prose, not a section). */}
      <div className="relative mb-6 overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-brand-50/60 via-white to-white">
        {/* thin brand rule along the top */}
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brand-500 via-brand-400 to-transparent" />

        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-8 p-6 md:p-7">

          {/* Left · a working Card with labelled slots */}
          <div className="flex items-center justify-center">
            <div className="relative w-full max-w-[160px]">
              {/* the card */}
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden" aria-hidden="true">
                <div className="h-6 border-b border-gray-200 bg-white" />
                <div className="h-10 bg-white" />
                <div className="h-6 border-t border-gray-200 bg-gray-50" />
              </div>
              {/* slot callouts */}
              <div className="absolute -left-2 top-[9px] -translate-x-full font-mono text-[9px] text-gray-500 whitespace-nowrap hidden md:block">Header</div>
              <div className="absolute -left-2 top-[32px] -translate-x-full font-mono text-[9px] text-gray-500 whitespace-nowrap hidden md:block">Content</div>
              <div className="absolute -left-2 bottom-[7px] -translate-x-full font-mono text-[9px] text-gray-500 whitespace-nowrap hidden md:block">Footer</div>
            </div>
          </div>

          {/* Right · prose */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-brand-500 text-white">
                <Stars01 className="w-3 h-3" aria-hidden="true" />
              </span>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Design principle</div>
            </div>
            <p className="text-[15px] text-gray-800 leading-relaxed max-w-2xl">
              Pulse treats the card as a <strong className="text-gray-900">surface</strong>, not a layout.
              It carries elevation, a radius, a 1-px border, and a white ground — nothing else. Content
              shape comes from the slots you compose inside:
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              <code className="font-mono text-xs bg-white px-2 py-1 rounded border border-gray-200 text-gray-800">CardHeader</code>
              <code className="font-mono text-xs bg-white px-2 py-1 rounded border border-gray-200 text-gray-800">CardContent</code>
              <code className="font-mono text-xs bg-white px-2 py-1 rounded border border-gray-200 text-gray-800">CardFooter</code>
            </div>
            <p className="text-sm text-gray-600 mt-3 italic">
              Pick the lowest elevation that reads — bump up one level only on hover.
            </p>
          </div>
        </div>
      </div>

      {/* Elevation */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Elevation</div>
            <div className="text-sm text-gray-600 mt-1">
              From <code className="font-mono text-xs">flat</code> for in-page tables to <code className="font-mono text-xs">lg</code> for floating overlays
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">elevation</code>
        </div>
        <div className="px-8 py-12 bg-gray-100 grid grid-cols-2 md:grid-cols-5 gap-x-8 gap-y-10">
          <CardSpecimen elevation="flat" caption="flat" px="shadow-none" />
          <CardSpecimen elevation="xs"   caption="xs"   px="shadow-xs" isDefault />
          <CardSpecimen elevation="sm"   caption="sm"   px="shadow-sm" />
          <CardSpecimen elevation="md"   caption="md"   px="shadow-md" />
          <CardSpecimen elevation="lg"   caption="lg"   px="shadow-lg" />
        </div>
      </div>

      {/* Radius */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Radius</div>
            <div className="text-sm text-gray-600 mt-1">
              Match the card radius to the hierarchy it anchors — bigger cards wear bigger corners
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">radius</code>
        </div>
        <div className="px-8 py-12 bg-gray-100 grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10">
          <CardSpecimen radius="md"  caption="md"  px="6px" />
          <CardSpecimen radius="lg"  caption="lg"  px="8px" />
          <CardSpecimen radius="xl"  caption="xl"  px="12px" isDefault />
          <CardSpecimen radius="2xl" caption="2xl" px="16px" />
        </div>
      </div>

      {/* Interactive · hover elevations */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Interactive</div>
            <div className="text-sm text-gray-600 mt-1">
              Every target resolves to a token in <a href="#shadows-blurs" className="text-brand-700 underline underline-offset-2">Shadows &amp; blurs</a> — the grid shows each card AT its hover state so you can compare at rest
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">hoverElevation</code>
        </div>

        {/* Try-hover live demo */}
        <div className="px-8 pt-10 pb-6 bg-gray-100">
          <div className="max-w-md mx-auto">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 text-center mb-3">
              Try hover
            </div>
            <Card interactive hoverElevation="md" className="cursor-pointer">
              <CardContent className="py-8 text-center">
                <div className="text-sm font-semibold text-gray-900">Hover me</div>
                <div className="text-xs text-gray-600 mt-1">Live transition · 150ms · motion-safe</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Static comparison grid */}
        <div className="px-8 pb-12 pt-6 bg-gray-100 grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10">
          <HoverStateSpecimen
            shadowClass="shadow-sm" propValue='hoverElevation="sm"'
            caption="Subtle" hint="shadow-xs → shadow-sm"
          />
          <HoverStateSpecimen
            shadowClass="shadow-md" propValue='hoverElevation="md"'
            caption="Standard" hint="shadow-xs → shadow-md" isDefault
          />
          <HoverStateSpecimen
            shadowClass="shadow-lg" propValue='hoverElevation="lg"'
            caption="Prominent" hint="shadow-xs → shadow-lg"
          />
          <HoverStateSpecimen
            shadowClass="shadow-glow-brand" propValue='hoverElevation="glow-brand"'
            caption="Brand glow" hint="shadow-xs → shadow-glow-brand"
          />
        </div>

        {/* Usage guidance */}
        <div className="px-6 py-5 border-t border-gray-200 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-success-700 mb-2">Do</div>
              <ul className="space-y-1.5 text-gray-700">
                <li>· Use when the whole card is the click target</li>
                <li>· Pick one step above resting elevation (xs → md)</li>
                <li>· Reserve <code className="font-mono text-xs">glow-brand</code> for AI entry points and marketing CTAs</li>
              </ul>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-error-700 mb-2">Don't</div>
              <ul className="space-y-1.5 text-gray-700">
                <li>· Make a card interactive if it only contains a button or link inside</li>
                <li>· Jump more than two elevation steps on hover — reads as a bounce, not a lift</li>
                <li>· Combine <code className="font-mono text-xs">interactive</code> with <code className="font-mono text-xs">pressed</code> — pick one</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Explicit state */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Explicit state</div>
            <div className="text-sm text-gray-600 mt-1">
              Not a hover transition — a prop you set when the card is selected, pinned, or active
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">pressed</code>
        </div>
        <div className="px-8 py-12 bg-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <div className="flex flex-col items-center gap-3">
            <Card className="w-full" aria-hidden="true">
              <CardContent className="py-10 text-center">
                <div className="text-sm font-semibold text-gray-900">Default</div>
                <div className="text-xs text-gray-600 mt-1">Resting surface</div>
              </CardContent>
            </Card>
            <div className="font-mono text-xs text-gray-700">&lt;Card&gt;</div>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Card pressed className="w-full" aria-hidden="true">
              <CardContent className="py-10 text-center">
                <div className="text-sm font-semibold text-gray-900">Pressed</div>
                <div className="text-xs text-gray-600 mt-1">shadow-inner-sm · bg-gray-50</div>
              </CardContent>
            </Card>
            <div className="font-mono text-xs text-brand-700">&lt;Card pressed&gt;</div>
          </div>
        </div>
      </div>

      {/* Surface tokens */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Surface tokens</div>
            <div className="text-sm text-gray-600 mt-1">
              Everything above resolves to one of these — no other values are hard-coded on the card surface
            </div>
          </div>
          <a
            href="#shadows-blurs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800 transition-colors"
          >
            All shadow tokens
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        <div className="px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-1 text-sm">
          {[
            ["Background",      "bg-white",                 "White surface"],
            ["Border",          "border border-gray-200",   "1px hairline"],
            ["Header padding",  "px-6 pt-5 pb-5",           "24 horizontal · 20 vertical"],
            ["Header divider",  "border-b border-gray-200", "Separates header from content"],
            ["Content padding", "px-6 py-5",                "24 horizontal · 20 vertical"],
            ["Footer padding",  "px-6 py-4",                "24 horizontal · 16 vertical"],
            ["Footer surface",  "bg-gray-50",               "Tinted zone for actions"],
            ["Footer gap",      "gap-3",                    "12 between footer actions"],
          ].map(([label, cls, role]) => (
            <div key={label} className="flex items-center justify-between gap-4 py-2 border-b border-gray-100 last:border-0">
              <span className="text-gray-700">{label}</span>
              <div className="flex items-center gap-3">
                <code className="font-mono text-xs text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded">{cls}</code>
                <span className="text-xs text-gray-600">{role}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   Tooltips
   ========================================================================= */

const TT_USAGE: BtnUsage = {
  doItems: [
    "Explain the purpose of an icon-only button",
    "Reveal a keyboard shortcut or hidden detail",
    "Add a short label to a non-obvious control",
  ],
  dontItems: [
    "Convey critical or must-see information",
    "Hide primary content that should always be visible",
    "On mobile touch devices (there's no reliable hover)",
  ],
};

function TooltipDemoBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[80px] flex flex-wrap items-center justify-center gap-6 px-4 py-8 bg-gray-50 border border-gray-100 rounded-lg">
      {children}
    </div>
  );
}

function TooltipsPage() {
  return (
    <section data-page="tooltips">
      <PageHeader
        title="Tooltips"
        subtitle="8 patterns · dark + light · 12 positions (4 sides × 3 alignments) · sm/md/lg · rich mode with title / description / shortcut · Radix-backed"
      />
      <div className="space-y-4">

        {/* 01 · Basic */}
        <NumberedSection num={1} title="Basic tooltip" description='Hover to reveal · single-line hint' usage={TT_USAGE}>
          <TooltipDemoBox>
            <Tooltip content="Save your changes">
              <Button hierarchy="secondary-gray">Save</Button>
            </Tooltip>
            <Tooltip content="Duplicate this record">
              <Button hierarchy="tertiary-gray" iconOnly aria-label="Duplicate"><Plus /></Button>
            </Tooltip>
            <Tooltip content="Learn more about this metric">
              <span className="inline-flex items-center gap-1 text-xs text-gray-600 border-b border-dotted border-gray-400 cursor-help">
                Approval rate <InfoCircle className="h-3.5 w-3.5" />
              </span>
            </Tooltip>
          </TooltipDemoBox>
        </NumberedSection>

        {/* 02 · Positions */}
        <NumberedSection num={2} title="Positions" description="side · top · bottom · left · right">
          <TooltipDemoBox>
            <Tooltip content="Appears on top" side="top">
              <Button hierarchy="secondary-gray" size="sm">Top</Button>
            </Tooltip>
            <Tooltip content="Appears on bottom" side="bottom">
              <Button hierarchy="secondary-gray" size="sm">Bottom</Button>
            </Tooltip>
            <Tooltip content="Appears on left" side="left">
              <Button hierarchy="secondary-gray" size="sm">Left</Button>
            </Tooltip>
            <Tooltip content="Appears on right" side="right">
              <Button hierarchy="secondary-gray" size="sm">Right</Button>
            </Tooltip>
          </TooltipDemoBox>
        </NumberedSection>

        {/* 03 · Alignment — align within a side (start / center / end) */}
        <NumberedSection num={3} title="Alignment" description="Within each side · align=start · center · end · 12 positions total">
          <SubGroup label="Top (align start · center · end)">
            <TooltipDemoBox>
              <Tooltip content="align=start" side="top" align="start">
                <Button hierarchy="secondary-gray" className="min-w-[200px]">A wider top button</Button>
              </Tooltip>
              <Tooltip content="align=center (default)" side="top" align="center">
                <Button hierarchy="secondary-gray" className="min-w-[200px]">A wider top button</Button>
              </Tooltip>
              <Tooltip content="align=end" side="top" align="end">
                <Button hierarchy="secondary-gray" className="min-w-[200px]">A wider top button</Button>
              </Tooltip>
            </TooltipDemoBox>
          </SubGroup>
          <SubGroup label="Bottom (align start · center · end)">
            <TooltipDemoBox>
              <Tooltip content="align=start" side="bottom" align="start">
                <Button hierarchy="secondary-gray" className="min-w-[200px]">A wider bottom button</Button>
              </Tooltip>
              <Tooltip content="align=center" side="bottom" align="center">
                <Button hierarchy="secondary-gray" className="min-w-[200px]">A wider bottom button</Button>
              </Tooltip>
              <Tooltip content="align=end" side="bottom" align="end">
                <Button hierarchy="secondary-gray" className="min-w-[200px]">A wider bottom button</Button>
              </Tooltip>
            </TooltipDemoBox>
          </SubGroup>
          <SubGroup label="Right · Left (align start · center · end)">
            <TooltipDemoBox>
              <Tooltip content="right · start" side="right" align="start">
                <Button hierarchy="secondary-gray" size="lg">Right</Button>
              </Tooltip>
              <Tooltip content="right · end" side="right" align="end">
                <Button hierarchy="secondary-gray" size="lg">Right</Button>
              </Tooltip>
              <Tooltip content="left · start" side="left" align="start">
                <Button hierarchy="secondary-gray" size="lg">Left</Button>
              </Tooltip>
              <Tooltip content="left · end" side="left" align="end">
                <Button hierarchy="secondary-gray" size="lg">Left</Button>
              </Tooltip>
            </TooltipDemoBox>
          </SubGroup>
        </NumberedSection>

        {/* 04 · Dark vs Light */}
        <NumberedSection num={4} title="Variants" description="Dark for content · light for marketing / airy surfaces">
          <SubGroup label="Dark (default)">
            <TooltipDemoBox>
              <Tooltip content="Dark tooltip on gray-900" variant="dark">
                <Button hierarchy="secondary-gray">Hover me</Button>
              </Tooltip>
              <Tooltip content="Also dark" variant="dark">
                <Button hierarchy="primary">Save</Button>
              </Tooltip>
            </TooltipDemoBox>
          </SubGroup>
          <SubGroup label="Light">
            <TooltipDemoBox>
              <Tooltip content="Light tooltip with border + shadow" variant="light">
                <Button hierarchy="secondary-gray">Hover me</Button>
              </Tooltip>
              <Tooltip content="Also light" variant="light">
                <Button hierarchy="primary">Save</Button>
              </Tooltip>
            </TooltipDemoBox>
          </SubGroup>
        </NumberedSection>

        {/* 05 · Sizes */}
        <NumberedSection num={5} title="Sizes" description="sm · compact · md · default · lg · marketing / critical hints">
          <TooltipDemoBox>
            <Tooltip content="Small tooltip" size="sm">
              <Button hierarchy="secondary-gray" size="sm">sm</Button>
            </Tooltip>
            <Tooltip content="Medium tooltip (default)" size="md">
              <Button hierarchy="secondary-gray">md</Button>
            </Tooltip>
            <Tooltip content="Larger tooltip · more padding · body text size" size="lg">
              <Button hierarchy="secondary-gray" size="lg">lg</Button>
            </Tooltip>
          </TooltipDemoBox>
        </NumberedSection>

        {/* 06 · Arrow toggle */}
        <NumberedSection num={6} title="Arrow" description="On by default · turn off for a floating pill look">
          <TooltipDemoBox>
            <Tooltip content="With arrow (default)">
              <Button hierarchy="secondary-gray">With arrow</Button>
            </Tooltip>
            <Tooltip content="No arrow — free-floating" arrow={false}>
              <Button hierarchy="secondary-gray">No arrow</Button>
            </Tooltip>
          </TooltipDemoBox>
        </NumberedSection>

        {/* 07 · Rich — title + description + shortcut */}
        <NumberedSection num={7} title="Rich content" description="Title · optional description · optional shortcut chips">
          <SubGroup label="Title + description">
            <TooltipDemoBox>
              <TooltipRich
                title="Save changes"
                description="Persists to draft. You can still discard before publishing."
              >
                <Button hierarchy="primary">Save</Button>
              </TooltipRich>
              <TooltipRich
                title="Auto-refresh disabled"
                description="Click to enable live updates every 30 seconds."
                variant="light"
              >
                <Button hierarchy="secondary-gray" iconOnly aria-label="Refresh"><ArrowRight /></Button>
              </TooltipRich>
            </TooltipDemoBox>
          </SubGroup>
          <SubGroup label="With keyboard shortcut">
            <TooltipDemoBox>
              <TooltipRich
                title="Save changes"
                shortcut={["⌘", "S"]}
              >
                <Button hierarchy="primary">Save</Button>
              </TooltipRich>
              <TooltipRich
                title="Search"
                description="Find files, actions, or people"
                shortcut={["⌘", "K"]}
              >
                <Button hierarchy="secondary-gray" leadingIcon={<Search />}>Search</Button>
              </TooltipRich>
              <TooltipRich
                title="Delete"
                description="Permanently removes this record. This cannot be undone."
                shortcut={["⇧", "⌫"]}
                variant="light"
              >
                <Button hierarchy="destructive-secondary" iconOnly aria-label="Delete"><Trash /></Button>
              </TooltipRich>
            </TooltipDemoBox>
          </SubGroup>
        </NumberedSection>

        {/* 07 · In-context */}
        <NumberedSection num={8} title="In-context" description="Real UI · icon-only toolbar · metric explainer · disabled action">
          <TooltipDemoBox>
            <div className="inline-flex items-center gap-0.5 p-1 bg-white rounded-md border border-gray-200 shadow-xs">
              <Tooltip content="Bold" size="sm"><Button hierarchy="tertiary-gray" size="sm" iconOnly aria-label="Bold"><span className="text-sm font-bold">B</span></Button></Tooltip>
              <Tooltip content="Italic" size="sm"><Button hierarchy="tertiary-gray" size="sm" iconOnly aria-label="Italic"><span className="text-sm italic">I</span></Button></Tooltip>
              <Tooltip content="Underline" size="sm"><Button hierarchy="tertiary-gray" size="sm" iconOnly aria-label="Underline"><span className="text-sm underline">U</span></Button></Tooltip>
              <div className="w-px h-5 bg-gray-200 mx-1" />
              <Tooltip content="Add link" size="sm"><Button hierarchy="tertiary-gray" size="sm" iconOnly aria-label="Add link"><ExternalLink /></Button></Tooltip>
            </div>
            <TooltipRich
              title="Auto-approve threshold"
              description="Applications scoring above this value skip manual review and go straight to funding."
            >
              <span className="inline-flex items-center gap-1 text-sm text-gray-700 border-b border-dotted border-gray-400 cursor-help">
                Threshold <InfoCircle className="h-3.5 w-3.5 text-gray-500" />
              </span>
            </TooltipRich>
            <Tooltip content="You need admin permission to delete this record">
              <span className="inline-block"><Button hierarchy="destructive-secondary" disabled>Delete</Button></span>
            </Tooltip>
          </TooltipDemoBox>
        </NumberedSection>

      </div>
    </section>
  );
}

/* =========================================================================
   Toasts page
   ========================================================================= */

function ToastDemoBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[88px] flex items-center justify-center px-4 py-5 bg-gray-50 border border-gray-100 rounded-lg">
      {children}
    </div>
  );
}

function ToastsPage() {
  return (
    <section data-page="toasts">
      <PageHeader
        title="Toasts"
        subtitle="Non-blocking status messages · 14 edge cases from the Pulse spec · compact (240–560px) + full-width variants"
      />

      <div className="space-y-4">
        {/* 01 · Very short message */}
        <NumberedSection
          num={1}
          title="Very short message"
          description="Min width 240px, so a one-word toast never shrinks into a chip."
        >
          <ToastDemoBox>
            <Toast intent="success" subject="Saved" onClose={() => {}} />
          </ToastDemoBox>
        </NumberedSection>

        {/* 02 · Long message — truncate */}
        <NumberedSection
          num={2}
          title="Long message — truncate"
          description="Max width 560px, one line. Overflow ends in an ellipsis; full text shows on hover."
        >
          <ToastDemoBox>
            <Toast
              intent="info"
              subject="Bulk decision"
              message="sent for 248 applications across 6 branches; members get an email and SMS within the hour"
              action="View"
              onAction={() => {}}
              title="Bulk decision sent for 248 applications across 6 branches; members get an email and SMS within the hour"
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 03 · Long message — wrap */}
        <NumberedSection
          num={3}
          title="Long message — wrap"
          description="When the full sentence matters, wrap to 2 lines max. Icon pins to the first line; action stays centered."
        >
          <ToastDemoBox>
            <Toast
              intent="warning"
              subject="Credit report"
              message="is over 30 days old. Re-pull it before giving a final decision on this application."
              action="Re-pull"
              onAction={() => {}}
              wrap
              className="max-w-[460px]"
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 04 · Long subject */}
        <NumberedSection
          num={4}
          title="Long subject"
          description="Names and IDs truncate first, at 200px, so the verb — what happened — always stays visible."
        >
          <ToastDemoBox>
            <Toast
              intent="success"
              subject="Jonathan Alexander Whitfield-Ramirez"
              message="moved to manual review"
              action="Open"
              onAction={() => {}}
              title="Jonathan Alexander Whitfield-Ramirez moved to manual review"
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 05 · Long action label */}
        <NumberedSection
          num={5}
          title="Long action label"
          description="2 words, ~16 characters max. Never truncate the action — shorten the copy instead."
        >
          <ToastDemoBox>
            <Toast
              intent="info"
              subject="Income verification"
              message="is pending"
              action="View application"
              onAction={() => {}}
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 06 · No icon */}
        <NumberedSection
          num={6}
          title="No icon"
          description="Neutral confirmations may drop the icon. Status toasts (success, warning, error) always keep it."
        >
          <ToastDemoBox>
            <Toast
              intent="neutral"
              subject="Draft"
              message="saved"
              action="Undo"
              onAction={() => {}}
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 07 · Persistent — action + close */}
        <NumberedSection
          num={7}
          title="Persistent — action + close"
          description="Errors that block work don't auto-close. They show the fix action and a close button."
        >
          <ToastDemoBox>
            <Toast
              intent="error"
              subject="Bureau pull"
              message="failed, connection timed out"
              action="Retry"
              onAction={() => {}}
              onClose={() => {}}
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 08 · Loading */}
        <NumberedSection
          num={8}
          title="Loading"
          description="Long tasks: spinner, no timer, no close. It swaps in place to success or error when done."
        >
          <ToastDemoBox>
            <Toast
              state="loading"
              subject="Exporting"
              message="1,240 applications…"
              action="Cancel"
              onAction={() => {}}
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 09 · Action in progress */}
        <NumberedSection
          num={9}
          title="Action in progress"
          description="After a tap the action shows a spinner and disables, so a slow network can't trigger it twice."
        >
          <ToastDemoBox>
            <Toast
              intent="info"
              subject="Amount range"
              message="filter removed"
              action="Undoing…"
              state="busy"
              onAction={() => {}}
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 10 · Same event repeats */}
        <NumberedSection
          num={10}
          title="Same event repeats"
          description="Identical messages merge into one toast with a count, and the timer restarts. No duplicate stack."
        >
          <ToastDemoBox>
            <Toast
              intent="error"
              subject="Bureau pull"
              message="failed"
              count={3}
              action="Retry"
              onAction={() => {}}
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 11 · Keyboard & hover */}
        <NumberedSection
          num={11}
          title="Keyboard & hover"
          description="Toasts never steal focus. Tabbed action gets the 4px brand ring. Hover or focus pauses the timer; Esc closes."
        >
          <ToastDemoBox>
            {/* The design spec shows the action pre-focused — we inline a
                static mock here so the ring is visible without actually
                stealing focus. */}
            <div className="inline-flex items-stretch min-h-[48px] bg-white border border-gray-200 rounded-xl shadow-lg">
              <div className="flex items-center gap-2.5 px-4 py-3">
                <InfoCircle className="h-5 w-5 text-info-600 shrink-0" aria-hidden />
                <div className="text-sm leading-5 text-gray-600 whitespace-nowrap">
                  <strong className="font-semibold text-gray-900">Amount range</strong> filter removed
                </div>
              </div>
              <div className="flex items-center p-1.5 border-l border-gray-200">
                <button
                  type="button"
                  className="h-9 px-3 rounded-md bg-gray-50 text-sm font-semibold text-gray-900 shadow-ring-brand"
                >
                  Undo
                </button>
              </div>
            </div>
          </ToastDemoBox>
        </NumberedSection>

        {/* 12 · Primary CTA */}
        <NumberedSection
          num={12}
          title="Primary CTA"
          description="Gradient button only for time-sensitive, high-value actions. One per screen, never on errors."
        >
          <ToastDemoBox>
            <Toast
              intent="warning"
              subject="Rate sheet"
              message="expires on [DATE]"
              action="Update rates"
              actionVariant="primary"
              onAction={() => {}}
            />
          </ToastDemoBox>
        </NumberedSection>

        {/* 13 · Too many at once */}
        <NumberedSection
          num={13}
          title="Too many at once"
          description="Max 3 visible (compact) / 2 visible (full-width), newest at the bottom. Older fold into a '+N more' pill."
        >
          <div className="min-h-[88px] flex flex-col items-center gap-2 px-4 py-5 bg-gray-50 border border-gray-100 rounded-lg">
            <button
              type="button"
              className="h-7 px-3 rounded-full bg-white border border-gray-200 shadow-xs text-xs font-semibold text-gray-700 hover:bg-gray-100"
            >
              +2 more
            </button>
            <Toast intent="success" subject="Application 3" message="approved" />
            <Toast intent="success" subject="Application 4" message="approved" />
            <Toast intent="success" subject="Application 5" message="approved" />
          </div>
        </NumberedSection>

        {/* 14 · Small screens (360px) */}
        <NumberedSection
          num={14}
          title="Small screens (360px)"
          description="Full width minus 16px margins, at the bottom above any nav. Text may wrap to 2 lines; the action never wraps."
        >
          <div className="min-h-[88px] flex items-center justify-center px-4 py-5 bg-gray-50 border border-gray-100 rounded-lg">
            <div
              className="box-border flex flex-col justify-end p-4 bg-gray-100 border border-gray-200 rounded-2xl"
              style={{ width: 360, height: 240 }}
            >
              <Toast
                layout="full"
                intent="warning"
                subject="Amount range"
                message="filter removed from this view"
                action="Undo"
                onAction={() => {}}
                wrap
              />
            </div>
          </div>
        </NumberedSection>

        {/* 15 · Placement in a page (full-width only) */}
        <NumberedSection
          num={15}
          title="Placement in a page"
          description="Spans the content column, not the viewport: 24px in from its edges, clear of the side nav, above any sticky footer."
        >
          <div className="min-h-[88px] flex items-center justify-center px-4 py-5 bg-gray-50 border border-gray-100 rounded-lg">
            <div className="w-full h-[240px] box-border flex border border-gray-200 rounded-xl overflow-hidden bg-white">
              {/* Faux side nav */}
              <div className="shrink-0 w-[120px] box-border px-3 py-4 flex flex-col gap-2.5 border-r border-gray-200 bg-gray-50">
                <div className="h-2.5 w-3/5 rounded bg-gray-300" />
                <div className="h-2 w-4/5 rounded bg-gray-200" />
                <div className="h-2 w-[70%] rounded bg-gray-200" />
                <div className="h-2 w-3/4 rounded bg-gray-200" />
              </div>
              {/* Faux content area with the toast floating above the sticky footer */}
              <div className="flex-1 min-w-0 relative px-6 py-4 flex flex-col gap-2 bg-gray-50">
                <div className="h-3 w-2/5 rounded bg-gray-300" />
                <div className="h-7 rounded-md bg-white border border-gray-200" />
                <div className="h-7 rounded-md bg-white border border-gray-200" />
                <div className="absolute left-6 right-6 bottom-4">
                  <Toast
                    layout="full"
                    intent="success"
                    subject="Rule set v4"
                    message="published"
                    action="View"
                    onAction={() => {}}
                  />
                </div>
              </div>
            </div>
          </div>
        </NumberedSection>
      </div>
    </section>
  );
}

/* =========================================================================
   Alert dialogs
   ========================================================================= */

const INTENT_META: Record<
  AlertIntent,
  { label: string; icon: React.ComponentType<{ className?: string }>; confirmLabel: string }
> = {
  info:        { label: "Info",        icon: InfoCircle,    confirmLabel: "Continue" },
  warning:     { label: "Warning",     icon: AlertTriangle, confirmLabel: "Proceed anyway" },
  destructive: { label: "Destructive", icon: Trash,         confirmLabel: "Delete" },
  success:     { label: "Success",     icon: CheckCircle,   confirmLabel: "Done" },
};

/** Static, non-interactive specimen that looks exactly like an open AlertDialog.
 *  Rendered on the page as a card so viewers see the surface without opening a modal. */
function AlertSpecimen({
  intent,
  title,
  description,
  confirmLabel,
  isDefault,
  requireConfirm,
}: {
  intent: AlertIntent;
  title: string;
  description: string;
  confirmLabel?: string;
  isDefault?: boolean;
  requireConfirm?: string;
}) {
  const meta = INTENT_META[intent];
  const Icon = meta.icon;
  const confirmHierarchy =
    intent === "destructive" ? ("destructive-primary" as const) : ("primary" as const);

  return (
    <div className="flex flex-col gap-3">
      {/* The dialog surface — matches live AlertDialog: FeaturedIcon · side-by-side header · 2xl radius · lifted shadow */}
      <div
        className="w-full bg-white border border-gray-100 rounded-2xl overflow-hidden"
        style={{ boxShadow: "0 24px 48px -12px rgba(16,24,40,0.18), 0 0 0 1px rgba(16,24,40,0.04)" }}
        role="presentation"
        aria-hidden="true"
      >
        <div className="flex gap-4 px-6 pt-6 pr-6">
          <FeaturedIcon icon={Icon} intent={intent} theme="modern" pattern="circles" size="md" />
          <div className="flex flex-col gap-1 pt-1 min-w-0 flex-1">
            <div className="text-lg font-semibold leading-7 text-gray-900">{title}</div>
            <div className="text-sm text-gray-600 leading-5">{description}</div>
          </div>
        </div>
        {requireConfirm && (
          <div className="flex flex-col gap-3 px-6 pt-5">
            <div className="flex flex-col gap-1.5">
              <div className="text-sm text-gray-700">
                To confirm, type{" "}
                <span className="font-mono font-semibold text-gray-900">{requireConfirm}</span>{" "}
                below.
              </div>
              <div className="h-10 rounded-lg border border-gray-300 bg-white shadow-xs" />
            </div>
          </div>
        )}
        <div className="flex gap-3 px-6 pt-8 pb-6 justify-end">
          <Button hierarchy="secondary-gray" className="min-w-[104px]">Cancel</Button>
          <Button hierarchy={confirmHierarchy} className="min-w-[104px]">{confirmLabel ?? meta.confirmLabel}</Button>
        </div>
      </div>

      {/* Caption */}
      <div className="text-center">
        <div className="font-mono text-sm text-gray-900 flex items-center justify-center gap-2">
          <span>{meta.label}</span>
          {isDefault && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-gray-200 text-gray-700 text-[10px] font-semibold uppercase tracking-wider">
              Default
            </span>
          )}
        </div>
        <div className="font-mono text-xs text-brand-700 mt-1">intent="{intent}"</div>
      </div>
    </div>
  );
}

/** A live button that opens an AlertDialog for each intent. */
function AlertLiveTrigger({ intent }: { intent: AlertIntent }) {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const meta = INTENT_META[intent];

  const handleConfirm = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    setLoading(false);
    setOpen(false);
  };

  const buttonHierarchy =
    intent === "destructive" ? ("destructive-secondary" as const) : ("secondary-gray" as const);

  return (
    <>
      <Button hierarchy={buttonHierarchy} onClick={() => setOpen(true)}>
        Open {meta.label.toLowerCase()}
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        intent={intent}
        title={
          intent === "destructive"
            ? "Delete workspace?"
            : intent === "warning"
            ? "Unsaved changes"
            : intent === "success"
            ? "Changes published"
            : "Continue to checkout?"
        }
        description={
          intent === "destructive"
            ? "This will permanently delete the Acme workspace and all of its decision flows. This action cannot be undone."
            : intent === "warning"
            ? "You have unsaved changes to this rule set. Leaving this page will discard them."
            : intent === "success"
            ? "Rule set v4 is now live. All downstream decisions will pick up the new logic on the next request."
            : "You'll be redirected to Stripe to complete the payment for 12 additional seats."
        }
        confirmLabel={meta.confirmLabel}
        loading={loading}
        onConfirm={handleConfirm}
        requireConfirmText={intent === "destructive" ? "acme-workspace" : undefined}
      />
    </>
  );
}

const SIZE_META: Record<AlertDialogSize, { width: string; use: string }> = {
  sm: { width: "400px", use: "Confirms and results" },
  md: { width: "560px", use: "Short forms, horizontal layout" },
  lg: { width: "720px", use: "Review screens, tables" },
};

function AlertLiveTriggerSize({ size }: { size: AlertDialogSize }) {
  const [open, setOpen] = React.useState(false);
  const meta = SIZE_META[size];
  return (
    <>
      <Button hierarchy="secondary-gray" onClick={() => setOpen(true)}>
        {size} · {meta.width}
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        intent="info"
        size={size}
        title={`Size ${size} · ${meta.width}`}
        description={`${meta.use}. Height grows with content, up to the screen height minus 32px, then the body scrolls.`}
        confirmLabel="Got it"
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}

function AlertLiveTriggerIllustrated({ size = "sm" }: { size?: AlertDialogSize }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button hierarchy="secondary-color" leadingIcon={<Stars01 />} onClick={() => setOpen(true)}>
        Illustrated {size}
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        intent="success"
        size={size}
        illustration="lending-approved"
        title="Loan approved"
        description="Funds of $18,500 will land in your Acme Federal Credit Union checking account within 24 hours."
        confirmLabel="Done"
        cancelLabel="View letter"
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}

function AlertDialogPlayground() {
  const [headerStyle, setHeaderStyle] = React.useState<"icon" | "illustration">("icon");
  const [shape, setShape] = React.useState<"rounded" | "pill">("rounded");
  const [actionsVariant, setActionsVariant] = React.useState<"split" | "single">("split");
  const [ctaTone, setCtaTone] = React.useState<
    "intent" | "solid-brand" | "solid-dark" | "glossy-brand" | "glossy-dark"
  >("intent");
  const [size, setSize] = React.useState<AlertDialogSize>("sm");
  const [intent, setIntent] = React.useState<AlertIntent>("info");
  const [open, setOpen] = React.useState(false);

  const titles: Record<AlertIntent, string> = {
    info:        "Continue to checkout?",
    warning:     "Unsaved changes",
    destructive: "Delete workspace?",
    success:     "Loan approved",
  };
  const descriptions: Record<AlertIntent, string> = {
    info:        "You'll be redirected to Stripe to complete payment for 12 additional seats.",
    warning:     "You have unsaved changes to this rule set. Leaving this page will discard them.",
    destructive: "This will permanently delete the Acme workspace and all 24 of its decision flows. This action cannot be undone.",
    success:     "Funds of $18,500 will land in your Acme Federal Credit Union checking account within 24 hours.",
  };
  const confirmLabels: Record<AlertIntent, string> = {
    info: "Continue", warning: "Proceed anyway", destructive: "Delete workspace", success: "Done",
  };
  const illustrationByIntent: Record<AlertIntent, Parameters<typeof AlertDialog>[0]["illustration"]> = {
    info:        "lending-curating-offers",
    warning:     "lending-under-review",
    destructive: "lending-declined",
    success:     "lending-approved",
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xs mb-6">
      <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Playground</div>
          <div className="text-sm text-gray-600 mt-1">
            Flip the header between icon and illustration · switch size and intent · open to see the real dialog
          </div>
        </div>
        <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">live</code>
      </div>
      <div className="p-6 flex flex-col md:flex-row flex-wrap gap-6 items-start">
        {/* Controls */}
        <div className="flex flex-col gap-4 min-w-[220px]">
          {/* Header style segmented */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">Header</div>
            <div className="inline-flex p-0.5 bg-gray-100 rounded-lg">
              {([
                { v: "icon", label: "Icon" },
                { v: "illustration", label: "Illustration" },
              ] as const).map(({ v, label }) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setHeaderStyle(v)}
                  className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                    headerStyle === v
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {/* Shape segmented */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">Shape</div>
            <div className="inline-flex p-0.5 bg-gray-100 rounded-lg">
              {(["rounded", "pill"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setShape(s)}
                  className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                    shape === s
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          {/* Actions variant segmented */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">Actions</div>
            <div className="inline-flex p-0.5 bg-gray-100 rounded-lg">
              {([
                { v: "split",  label: "Split" },
                { v: "single", label: "Single CTA" },
              ] as const).map(({ v, label }) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setActionsVariant(v)}
                  className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                    actionsVariant === v
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {/* CTA tone segmented */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">CTA tone</div>
            <div className="inline-flex p-0.5 bg-gray-100 rounded-lg">
              {([
                { v: "intent",        label: "Intent" },
                { v: "solid-brand",   label: "Solid brand" },
                { v: "solid-dark",    label: "Solid dark" },
                { v: "glossy-brand",  label: "Glossy brand" },
                { v: "glossy-dark",   label: "Glossy dark" },
              ] as const).map(({ v, label }) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setCtaTone(v)}
                  className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                    ctaTone === v
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {/* Size segmented */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">Size</div>
            <div className="inline-flex p-0.5 bg-gray-100 rounded-lg">
              {(["sm", "md", "lg"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`px-3 py-1.5 text-sm rounded-md font-medium font-mono transition-colors ${
                    size === s
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          {/* Intent segmented */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">Intent</div>
            <div className="inline-flex p-0.5 bg-gray-100 rounded-lg flex-wrap">
              {(["info", "warning", "destructive", "success"] as const).map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIntent(i)}
                  className={`px-3 py-1.5 text-sm rounded-md font-medium transition-colors ${
                    intent === i
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-800"
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
          <Button hierarchy="primary" onClick={() => setOpen(true)} leadingIcon={<Stars01 />} className="mt-2">
            Open dialog
          </Button>
        </div>

        {/* Live summary */}
        <div className="flex-1 min-w-[260px] bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">Code</div>
          <pre className="font-mono text-[12px] text-gray-800 leading-6 overflow-x-auto">
{`<AlertDialog
  intent="${intent}"
  size="${size}"
  shape="${shape}"${headerStyle === "icon" ? "" : `
  headerStyle="${headerStyle}"`}${actionsVariant === "split" ? "" : `
  actionsVariant="single"`}${ctaTone === "intent" ? "" : `
  ctaTone="solid"`}${headerStyle === "illustration" ? `
  illustration="${illustrationByIntent[intent]}"` : ""}
  title="${titles[intent]}"
  description="${descriptions[intent].slice(0, 54)}…"
  confirmLabel="${confirmLabels[intent]}"
  onConfirm={handle}
/>`}
          </pre>
        </div>
      </div>

      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        intent={intent}
        size={size}
        shape={shape}
        headerStyle={headerStyle}
        actionsVariant={actionsVariant}
        ctaTone={ctaTone}
        illustration={headerStyle === "illustration" ? illustrationByIntent[intent] : undefined}
        title={titles[intent]}
        description={descriptions[intent]}
        confirmLabel={actionsVariant === "single" ? "See details" : confirmLabels[intent]}
        onConfirm={() => setOpen(false)}
      />
    </div>
  );
}

function AlertDialogsPage() {
  return (
    <section data-page="alert-dialogs">
      <PageHeader
        title="Alert dialogs"
        subtitle="Decision primitive · 4 intents · non-dismissable by default · type-to-confirm for destructive"
      />

      <AlertDialogPlayground />

      {/* Design principle */}
      <div className="relative mb-6 overflow-hidden rounded-xl border border-gray-200 bg-gradient-to-br from-brand-50/60 via-white to-white">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brand-500 via-brand-400 to-transparent" />

        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-8 p-6 md:p-7">
          {/* Left · a working alert dialog diagram */}
          <div className="flex items-center justify-center">
            <div className="relative w-full max-w-[180px]">
              <div
                className="bg-white border border-gray-100 rounded-2xl overflow-hidden"
                style={{ boxShadow: "0 16px 32px -8px rgba(16,24,40,0.18), 0 0 0 1px rgba(16,24,40,0.04)" }}
                aria-hidden="true"
              >
                <div className="flex gap-2 px-3 pt-3">
                  <FeaturedIcon icon={Trash} intent="destructive" theme="modern" pattern="circles" size="sm" />
                  <div className="flex-1 pt-0.5">
                    <div className="h-2 w-5/6 rounded bg-gray-900" />
                    <div className="h-1.5 w-full rounded bg-gray-300 mt-1.5" />
                    <div className="h-1.5 w-4/6 rounded bg-gray-300 mt-1" />
                  </div>
                </div>
                <div className="flex gap-1.5 px-3 pt-3 pb-3 justify-end">
                  <div className="h-5 w-10 rounded-md bg-white border border-gray-200" />
                  <div className="h-5 w-10 rounded-md bg-error-600" />
                </div>
              </div>
              <div className="absolute -left-2 top-[14px] -translate-x-full font-mono text-[9px] text-gray-500 whitespace-nowrap hidden md:block">Featured icon</div>
              <div className="absolute -left-2 top-[32px] -translate-x-full font-mono text-[9px] text-gray-500 whitespace-nowrap hidden md:block">Title</div>
              <div className="absolute -left-2 bottom-[10px] -translate-x-full font-mono text-[9px] text-gray-500 whitespace-nowrap hidden md:block">Actions</div>
            </div>
          </div>

          {/* Right · prose */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-brand-500 text-white">
                <AlertCircle className="w-3 h-3" aria-hidden="true" />
              </span>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-700">Design principle</div>
            </div>
            <p className="text-[15px] text-gray-800 leading-relaxed max-w-2xl">
              An alert dialog <strong className="text-gray-900">blocks the flow</strong> until the user decides.
              Unlike a plain dialog, it is non-dismissable by default — no X, no Esc, no overlay click —
              because every one of them exists to force a conscious yes or no.
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              <code className="font-mono text-xs bg-white px-2 py-1 rounded border border-gray-200 text-gray-800">intent</code>
              <code className="font-mono text-xs bg-white px-2 py-1 rounded border border-gray-200 text-gray-800">loading</code>
              <code className="font-mono text-xs bg-white px-2 py-1 rounded border border-gray-200 text-gray-800">requireConfirmText</code>
            </div>
            <p className="text-sm text-gray-600 mt-3 italic">
              Reach for AlertDialog only when the choice matters — use Dialog for forms and Toast for confirmations.
            </p>
          </div>
        </div>
      </div>

      {/* Featured icon — the premium decorative treatment */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Featured icon</div>
            <div className="text-sm text-gray-600 mt-1">
              Three themes × four intents × an optional radiating backdrop — the dialog's premium lift comes from this one primitive
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">FeaturedIcon</code>
        </div>
        <div className="px-8 py-10 bg-gray-50">
          {/* Theme row */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            {([
              { theme: "light",  label: "Light",  sub: "Single tonal ring" },
              { theme: "modern", label: "Modern", sub: "Nested rings · dialog default" },
              { theme: "dark",   label: "Dark",   sub: "Solid intent + glow" },
            ] as const).map(({ theme, label, sub }) => (
              <div key={theme} className="flex flex-col items-center gap-3">
                <div className="h-28 flex items-center justify-center">
                  <FeaturedIcon icon={AlertTriangle} intent="warning" theme={theme} size="md" />
                </div>
                <div className="text-center">
                  <div className="font-mono text-sm text-gray-900">{label}</div>
                  <div className="text-xs text-gray-600 mt-0.5">{sub}</div>
                  <div className="font-mono text-xs text-brand-700 mt-1">theme="{theme}"</div>
                </div>
              </div>
            ))}
          </div>

          {/* Pattern row */}
          <div className="grid grid-cols-4 gap-6 pt-8 border-t border-gray-200">
            {([
              { pattern: "none",    label: "None",    isDefault: false },
              { pattern: "circles", label: "Circles", isDefault: true  },
              { pattern: "grid",    label: "Grid",    isDefault: false },
              { pattern: "dots",    label: "Dots",    isDefault: false },
            ] as const).map(({ pattern, label, isDefault }) => (
              <div key={pattern} className="flex flex-col items-center gap-3">
                <div className="h-28 flex items-center justify-center">
                  <FeaturedIcon icon={InfoCircle} intent="info" theme="modern" pattern={pattern} size="md" />
                </div>
                <div className="text-center">
                  <div className="font-mono text-sm text-gray-900 flex items-center justify-center gap-2">
                    <span>{label}</span>
                    {isDefault && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-gray-200 text-gray-700 text-[10px] font-semibold uppercase tracking-wider">
                        Default
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-xs text-brand-700 mt-1">pattern="{pattern}"</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Intents */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Intent</div>
            <div className="text-sm text-gray-600 mt-1">
              Each intent tunes the FeaturedIcon palette, the confirm button tone, and the halo pattern as one unit
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">intent</code>
        </div>
        <div className="px-8 py-12 bg-gray-100 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
          <AlertSpecimen
            intent="info"
            title="Continue to checkout?"
            description="You'll be redirected to Stripe to complete payment for 12 additional seats."
            isDefault
          />
          <AlertSpecimen
            intent="warning"
            title="Unsaved changes"
            description="You have unsaved changes to this rule set. Leaving this page will discard them."
            confirmLabel="Discard changes"
          />
          <AlertSpecimen
            intent="destructive"
            title="Delete project?"
            description="This will permanently delete the acme-api project and all of its data. This action cannot be undone."
            confirmLabel="Delete project"
          />
          <AlertSpecimen
            intent="success"
            title="Changes published"
            description="Rule set v4 is now live. All downstream decisions will pick up the new logic on the next request."
            confirmLabel="Done"
          />
        </div>
      </div>

      {/* Sizes */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Sizes</div>
            <div className="text-sm text-gray-600 mt-1">
              Three widths — sm for confirms, md for short forms, lg for review screens. Height grows with content, capped at the screen height minus 32px
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">size</code>
        </div>
        {/* Scale specimens — each box is drawn at its true dialog width so the step reads at a glance */}
        <div className="px-8 py-10 bg-gray-100 flex items-end gap-6 overflow-x-auto">
          {(["sm", "md", "lg"] as const).map((sz) => {
            const meta = SIZE_META[sz];
            const px = parseInt(meta.width, 10);
            // Scale down 0.45× so even 720 fits comfortably in the panel
            const scaled = Math.round(px * 0.45);
            return (
              <div key={sz} className="flex flex-col items-center gap-3 shrink-0">
                <div
                  className="bg-white border border-gray-100 rounded-2xl overflow-hidden flex flex-col"
                  style={{
                    width: scaled,
                    boxShadow: "0 24px 48px -12px rgba(16,24,40,0.18), 0 0 0 1px rgba(16,24,40,0.04)",
                  }}
                  aria-hidden="true"
                >
                  <div className="h-3 bg-gradient-to-r from-brand-50 to-transparent" />
                  <div className="px-4 pt-4">
                    <div className="h-2 w-3/5 rounded bg-gray-900" />
                    <div className="h-1.5 w-full rounded bg-gray-300 mt-1.5" />
                    <div className="h-1.5 w-4/5 rounded bg-gray-300 mt-1" />
                  </div>
                  <div className="flex gap-1.5 px-4 pt-4 pb-4 justify-end">
                    <div className="h-4 w-10 rounded-md bg-white border border-gray-200" />
                    <div className="h-4 w-10 rounded-md bg-brand-600" />
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-mono text-sm text-gray-900 flex items-center justify-center gap-2">
                    <span>{sz} · {meta.width}</span>
                    {sz === "sm" && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-gray-200 text-gray-700 text-[10px] font-semibold uppercase tracking-wider">
                        Default
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-600 mt-0.5">{meta.use}</div>
                  <div className="font-mono text-xs text-brand-700 mt-1">size="{sz}"</div>
                </div>
              </div>
            );
          })}
        </div>
        {/* Live triggers */}
        <div className="px-8 py-6 bg-white border-t border-gray-200 flex flex-wrap gap-3 justify-center">
          <AlertLiveTriggerSize size="sm" />
          <AlertLiveTriggerSize size="md" />
          <AlertLiveTriggerSize size="lg" />
        </div>
      </div>

      {/* Type to confirm */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Type to confirm</div>
            <div className="text-sm text-gray-600 mt-1">
              Add an inline input that must match a magic string before the confirm button enables — reserve for irreversible destructive actions
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">requireConfirmText</code>
        </div>
        <div className="px-8 py-12 bg-gray-100 flex justify-center">
          <div className="w-full max-w-md">
            <AlertSpecimen
              intent="destructive"
              title="Delete workspace?"
              description="This will permanently delete the Acme workspace, 24 decision flows, and 1.2M historical decisions."
              confirmLabel="Delete workspace"
              requireConfirm="acme-workspace"
            />
          </div>
        </div>
      </div>

      {/* Illustrated dialogs — pulls from the Pulse illustration library */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Illustrated header</div>
            <div className="text-sm text-gray-600 mt-1">
              For high-consequence or celebratory moments, replace the FeaturedIcon with a full illustration — pull from the <a href="#illustrations" className="text-brand-700 underline underline-offset-2">47-piece Pulse library</a>
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">illustration</code>
        </div>
        <div className="px-8 py-12 bg-gray-100 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
          {/* Success — loan approved */}
          <div className="flex flex-col gap-3">
            <div
              className="w-full bg-white border border-gray-100 rounded-2xl overflow-hidden"
              style={{ boxShadow: "0 24px 48px -12px rgba(16,24,40,0.18), 0 0 0 1px rgba(16,24,40,0.04)" }}
              role="presentation"
              aria-hidden="true"
            >
              <div className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white border-b border-gray-100">
                <div className="relative flex items-center justify-center py-5">
                  <Illustration name="lending-approved" size="sm" />
                </div>
              </div>
              <div className="flex flex-col gap-1 px-6 pt-5 pr-6">
                <div className="text-lg font-semibold leading-7 text-gray-900">Loan approved</div>
                <div className="text-sm text-gray-600 leading-5">
                  Funds of $18,500 will land in your Acme Federal Credit Union checking account within 24 hours.
                </div>
              </div>
              <div className="flex gap-3 px-6 pt-8 pb-6 justify-end">
                <Button hierarchy="secondary-gray" className="min-w-[104px]">View letter</Button>
                <Button hierarchy="primary" className="min-w-[104px]">Done</Button>
              </div>
            </div>
            <div className="text-center">
              <div className="font-mono text-sm text-gray-900">Success · celebration</div>
              <div className="font-mono text-xs text-brand-700 mt-1">illustration="lending-approved"</div>
            </div>
          </div>

          {/* Error — payment failed */}
          <div className="flex flex-col gap-3">
            <div
              className="w-full bg-white border border-gray-100 rounded-2xl overflow-hidden"
              style={{ boxShadow: "0 24px 48px -12px rgba(16,24,40,0.18), 0 0 0 1px rgba(16,24,40,0.04)" }}
              role="presentation"
              aria-hidden="true"
            >
              <div className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white border-b border-gray-100">
                <div className="relative flex items-center justify-center py-5">
                  <Illustration name="payments-payment-failed" size="sm" />
                </div>
              </div>
              <div className="flex flex-col gap-1 px-6 pt-5 pr-6">
                <div className="text-lg font-semibold leading-7 text-gray-900">Payment failed</div>
                <div className="text-sm text-gray-600 leading-5">
                  Your bank declined the $420.00 payment. Try a different method to avoid a missed payment on Dec 12.
                </div>
              </div>
              <div className="flex gap-3 px-6 pt-8 pb-6 justify-end">
                <Button hierarchy="secondary-gray" className="min-w-[104px]">Later</Button>
                <Button hierarchy="primary" className="min-w-[104px]">Try again</Button>
              </div>
            </div>
            <div className="text-center">
              <div className="font-mono text-sm text-gray-900">Error · recovery</div>
              <div className="font-mono text-xs text-brand-700 mt-1">illustration="payments-payment-failed"</div>
            </div>
          </div>
        </div>
      </div>

      {/* Live triggers */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Try it</div>
            <div className="text-sm text-gray-600 mt-1">
              Each button opens a real AlertDialog — the destructive one asks you to type <code className="font-mono text-xs">acme-workspace</code>, confirm fakes an async request
            </div>
          </div>
          <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">open · onConfirm</code>
        </div>
        <div className="px-8 py-10 bg-gray-100 flex flex-wrap gap-3 justify-center">
          <AlertLiveTrigger intent="info" />
          <AlertLiveTrigger intent="warning" />
          <AlertLiveTrigger intent="destructive" />
          <AlertLiveTrigger intent="success" />
        </div>
        {/* Illustrated row — click through sm/md/lg to compare the illustration header at each width */}
        <div className="px-8 pb-10 bg-gray-100">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 text-center mb-3">
            Illustrated · across sizes
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            <AlertLiveTriggerIllustrated size="sm" />
            <AlertLiveTriggerIllustrated size="md" />
            <AlertLiveTriggerIllustrated size="lg" />
          </div>
        </div>
      </div>

      {/* Usage */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs mt-6">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Usage</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          <div className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex w-5 h-5 rounded-full bg-success-100 text-success-700 items-center justify-center">
                <CheckCircle className="w-3 h-3" />
              </span>
              <div className="text-sm font-semibold text-gray-900">Do</div>
            </div>
            <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
              <li>Use for irreversible or high-consequence actions: delete, discard, publish.</li>
              <li>Keep the title a plain question, the description the actual consequence.</li>
              <li>Pair destructive intent with type-to-confirm when real data is at stake.</li>
              <li>Use <code className="font-mono text-xs">loading</code> while the confirm action is in flight.</li>
            </ul>
          </div>
          <div className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex w-5 h-5 rounded-full bg-error-100 text-error-700 items-center justify-center">
                <XClose className="w-3 h-3" />
              </span>
              <div className="text-sm font-semibold text-gray-900">Don't</div>
            </div>
            <ul className="space-y-2 text-sm text-gray-700 list-disc pl-5">
              <li>Don't use AlertDialog for a form — use Dialog with FormDialog composition instead.</li>
              <li>Don't use it to deliver information the user can act on later — use Toast.</li>
              <li>Don't make the cancel button the primary — the destructive action owns its intent.</li>
              <li>Don't stack alert dialogs — the second one is almost always a Toast.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   Dialogs — the base Dialog component, composition-based, no icon header.
   For intent-tagged confirmations and warnings, use AlertDialog instead.
   ========================================================================= */

const DIALOG_USAGE: Record<"sizes" | "form" | "details" | "status", BtnUsage> = {
  sizes: {
    doItems: [
      "Pick size by content density — sm for a single field, md for a short form, lg for multi-column, xl for data-dense panels",
      "Keep the dialog body scrollable; header and footer stay visible",
    ],
    dontItems: [
      "Don't size by importance — a dialog is not more important because it's wider",
      "Don't stretch a small-content dialog to xl for presence",
    ],
  },
  form: {
    doItems: [
      "Use for a short editable task that interrupts the page — rename, edit, invite, settings",
      "Primary CTA is gray-900 (the system default)",
      "Autofocus the first editable field",
    ],
    dontItems: [
      "Don't use a dialog for a long form — route to a dedicated page if it needs more than one scroll",
      "Don't put a destructive action in a form dialog — confirm it in AlertDialog first",
    ],
  },
  details: {
    doItems: [
      "Use for read-first content with one commit action — record preview, audit entry, meta",
      "A single full-width primary CTA (Done / Close) is acceptable when there's no alternative action",
    ],
    dontItems: [
      "Don't use a dialog for a view the user needs to reference while acting on something else — that's a Popover or a Drawer",
      "Don't open a details dialog on hover — only on click",
    ],
  },
  status: {
    doItems: [
      "Use the DialogHeader icon slot for a post-action moment that pairs status with one follow-up action — publish + share link, approve + download report",
      "Pick `iconIntent` to match the tone — success for completion, brand/info for neutral status, warning for soft caution",
      "Keep the follow-up to one action — this is not a form",
    ],
    dontItems: [
      "Don't use this for an intent-tagged confirmation (yes/no with consequences) — that's AlertDialog",
      "Don't stack multiple status icons — one per dialog",
    ],
  },
};

/* ---------- Dialog Playground shared primitives ---------- */

type PgIconKey = "none" | "folder" | "user" | "check" | "edit";
const PG_ICON_MAP: Record<PgIconKey, React.ComponentType<React.SVGProps<SVGSVGElement>> | null> = {
  none:   null,
  folder: Folder,
  user:   User,
  check:  CheckCircle,
  edit:   Edit,
};
type PgIconTheme = "outline" | "light" | "modern";
type PgIntent = "gray" | "brand" | "success" | "warning" | "destructive";

function PgSegment<T extends string>({
  label, value, options, onChange,
}: {
  label: string;
  value: T;
  options: readonly { v: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="min-w-0">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">{label}</div>
      <div className="inline-flex p-0.5 bg-gray-100 rounded-lg flex-nowrap w-full">
        {options.map(({ v, label }) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={
              "flex-1 px-2 py-1 text-xs rounded-md font-medium transition-colors whitespace-nowrap " +
              (value === v
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-600 hover:text-gray-800")
            }
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

const PG_SIZE_MAX: Record<DialogSize, string> = {
  sm: "max-w-[400px]", md: "max-w-[480px]", lg: "max-w-[600px]", xl: "max-w-[720px]",
};

function DialogPreviewCard({
  size, icon, iconIntent, iconTheme, withDescription, withBody, children,
}: {
  size: DialogSize;
  icon: PgIconKey;
  iconIntent: PgIntent;
  iconTheme: PgIconTheme;
  withDescription: boolean;
  withBody: boolean;
  children?: React.ReactNode;
}) {
  const Icon = PG_ICON_MAP[icon];
  return (
    <div
      aria-hidden
      className={
        "relative w-full " + PG_SIZE_MAX[size] +
        " mx-auto bg-white rounded-xl shadow-xl border border-gray-200 transition-all duration-200"
      }
    >
      <button
        type="button"
        aria-label="Close (preview)"
        tabIndex={-1}
        className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 pointer-events-none"
      >
        <XClose className="h-5 w-5" />
      </button>
      <div className="flex flex-col gap-1 px-6 pt-6 pb-4 pr-14">
        {Icon && (
          <div className="mb-4">
            <FeaturedIcon icon={Icon} intent={iconIntent as FeaturedIconIntent} theme={iconTheme as FeaturedIconTheme} size="md" />
          </div>
        )}
        <div className="text-lg font-semibold leading-7 text-gray-900">
          {iconIntent === "destructive" ? "Delete workspace" :
           iconIntent === "success"     ? "Flow deployed" :
           iconIntent === "warning"     ? "Review pending" :
           iconIntent === "brand"       ? "Rename rule set" :
                                          "Preview applicant"}
        </div>
        {withDescription && (
          <div className="text-sm text-gray-600 leading-5">
            {iconIntent === "destructive" ? "This will permanently delete the Acme workspace and every decision flow inside it." :
             iconIntent === "success"     ? "Prime borrower auto-approve is live. New applications will use this flow immediately." :
             iconIntent === "warning"     ? "This rule set is pending approval from a second reviewer." :
             iconIntent === "brand"       ? "The new name will show in the decisioning log and in every flow that references this set." :
                                            "Auto-approved by rule set \"Prime borrower\" · 2 min ago"}
          </div>
        )}
      </div>
      {withBody && (
        <div className="px-6 py-2 text-sm text-gray-700">
          {children ?? (
            <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-xs font-mono text-gray-500">
              DialogBody — form fields, record meta, or read-only content
            </div>
          )}
        </div>
      )}
      <div className="flex gap-3 px-6 pt-4 pb-6 justify-end">
        <Button hierarchy="secondary-gray" tabIndex={-1} aria-hidden>Cancel</Button>
        <Button
          hierarchy={iconIntent === "destructive" ? "destructive-primary" : "primary"}
          tabIndex={-1}
          aria-hidden
        >
          {iconIntent === "destructive" ? "Delete" :
           iconIntent === "success"     ? "View flow" :
           iconIntent === "warning"     ? "Proceed" :
                                          "Save"}
        </Button>
      </div>
    </div>
  );
}

function DialogPlayground() {
  const [size, setSize] = React.useState<DialogSize>("md");
  const [icon, setIcon] = React.useState<PgIconKey>("edit");
  const [iconIntent, setIconIntent] = React.useState<PgIntent>("brand");
  const [iconTheme, setIconTheme] = React.useState<PgIconTheme>("outline");
  const [withDescription, setWithDescription] = React.useState(true);
  const [withBody, setWithBody] = React.useState(true);
  const [showClose, setShowClose] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const Icon = PG_ICON_MAP[icon];

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xs mb-6">
      <div className="px-6 py-5 border-b border-gray-200 flex items-baseline justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Playground</div>
          <div className="text-sm text-gray-600 mt-1">
            Live preview reflects every control. Open to see the real modal with focus trap and overlay dismiss.
          </div>
        </div>
        <code className="font-mono text-xs text-gray-700 bg-gray-100 px-2 py-1 rounded">live</code>
      </div>
      <div className="p-6 grid lg:grid-cols-[320px_1fr] gap-6 items-start">
        {/* Controls */}
        <div className="flex flex-col gap-4 min-w-0">
          <PgSegment
            label="Size"
            value={size}
            options={[
              { v: "sm", label: "sm" }, { v: "md", label: "md" },
              { v: "lg", label: "lg" }, { v: "xl", label: "xl" },
            ]}
            onChange={setSize}
          />
          <PgSegment
            label="Description"
            value={withDescription ? "on" : "off"}
            options={[{ v: "on", label: "On" }, { v: "off", label: "Off" }]}
            onChange={(v) => setWithDescription(v === "on")}
          />
          <PgSegment
            label="Body"
            value={withBody ? "on" : "off"}
            options={[{ v: "on", label: "On" }, { v: "off", label: "Off" }]}
            onChange={(v) => setWithBody(v === "on")}
          />
          <PgSegment
            label="Icon"
            value={icon}
            options={[
              { v: "none",   label: "None" },
              { v: "folder", label: "Folder" },
              { v: "user",   label: "User" },
              { v: "edit",   label: "Edit" },
              { v: "check",  label: "Check" },
            ]}
            onChange={setIcon}
          />
          <PgSegment
            label="Icon intent"
            value={iconIntent}
            options={[
              { v: "gray",        label: "Gray" },
              { v: "brand",       label: "Brand" },
              { v: "success",     label: "Success" },
              { v: "warning",     label: "Warning" },
              { v: "destructive", label: "Danger" },
            ]}
            onChange={setIconIntent}
          />
          <PgSegment
            label="Icon theme"
            value={iconTheme}
            options={[
              { v: "outline", label: "Outline" },
              { v: "light",   label: "Light" },
              { v: "modern",  label: "Modern" },
            ]}
            onChange={setIconTheme}
          />
          <PgSegment
            label="Close X"
            value={showClose ? "on" : "off"}
            options={[{ v: "on", label: "On" }, { v: "off", label: "Off" }]}
            onChange={(v) => setShowClose(v === "on")}
          />
          <Button hierarchy="primary" onClick={() => setOpen(true)} leadingIcon={<Stars01 />} className="mt-2">
            Open real modal
          </Button>
          <p className="text-[11px] leading-relaxed text-gray-500 mt-1">
            Demo only: changing <code className="font-mono text-[10px] bg-gray-100 px-1 rounded">iconIntent</code> also swaps the title, description, and CTA copy so each tone shows a plausible scenario. In production you set title and description yourself.
          </p>
        </div>

        {/* Live preview */}
        <div className="bg-gray-100 rounded-lg p-6 min-h-[360px] flex items-center justify-center">
          <DialogPreviewCard
            size={size}
            icon={icon}
            iconIntent={iconIntent}
            iconTheme={iconTheme}
            withDescription={withDescription}
            withBody={withBody}
          />
        </div>
      </div>

      {/* The real modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size={size} intent={iconIntent === "destructive" ? "destructive" : "default"} hideClose={!showClose}>
          <DialogHeader
            {...(Icon ? { icon: Icon, iconIntent: iconIntent as FeaturedIconIntent, iconTheme: iconTheme as FeaturedIconTheme } : {})}
          >
            <DialogTitle>
              {iconIntent === "destructive" ? "Delete workspace" :
               iconIntent === "success"     ? "Flow deployed" :
               iconIntent === "warning"     ? "Review pending" :
               iconIntent === "brand"       ? "Rename rule set" :
                                              "Preview applicant"}
            </DialogTitle>
            {withDescription && (
              <DialogDescription>
                {iconIntent === "destructive" ? "This will permanently delete the Acme workspace and every decision flow inside it." :
                 iconIntent === "success"     ? "Prime borrower auto-approve is live. New applications will use this flow immediately." :
                 iconIntent === "warning"     ? "This rule set is pending approval from a second reviewer." :
                 iconIntent === "brand"       ? "The new name will show in the decisioning log and in every flow that references this set." :
                                                "Auto-approved by rule set \"Prime borrower\" · 2 min ago"}
              </DialogDescription>
            )}
          </DialogHeader>
          {withBody && (
            <DialogBody>
              <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-xs font-mono text-gray-500">
                DialogBody — form fields, record meta, or read-only content
              </div>
            </DialogBody>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button hierarchy="secondary-gray">Cancel</Button>
            </DialogClose>
            <Button
              hierarchy={iconIntent === "destructive" ? "destructive-primary" : "primary"}
              onClick={() => setOpen(false)}
            >
              {iconIntent === "destructive" ? "Delete" :
               iconIntent === "success"     ? "View flow" :
               iconIntent === "warning"     ? "Proceed" :
                                              "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------------- Popovers page ----------------
 *
 * Five Pattern variants that match the Figma library:
 *   combobox · multi-select · toggles · account · workspace
 *
 * All 288px wide (size="md"). Row styles come from listItemTone so the
 * popover rows and dropdown rows share one visual language.
 */

/** Figma popover switch — 32×18, 14px knob. gray-900 when on, gray-300 when off.
 *  Three-color rule: gray-900 owns commitment (checkboxes, radios, switches,
 *  CTAs). Brand orange stays reserved for identity, data, and direction. */
function PgSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-[18px] w-[32px] shrink-0 items-center rounded-full px-[2px] transition-colors",
        checked ? "bg-gray-900 justify-end" : "bg-gray-300 justify-start"
      )}
    >
      <span className="inline-block h-[14px] w-[14px] rounded-full bg-white shadow-xs" />
    </button>
  );
}

/** Visual-only checkbox indicator — matches the Figma checkbox spec.
 *
 *  16×16, border-radius 3.25, 1.5px border, filled with gray-900 (#121926)
 *  when checked or indeterminate. The checkmark is a real SVG path with a
 *  1.667px round-capped white stroke (not a text glyph), so it stays crisp
 *  at every zoom level.
 *
 *  Renders as a <span> so it can safely sit inside a button-row — state
 *  changes are handled by the outer row's click handler. */
function PgCheckbox({ state }: { state: boolean | "indeterminate" }) {
  const isOn = state === true || state === "indeterminate";
  return (
    <span
      role="checkbox"
      aria-checked={state === "indeterminate" ? "mixed" : state}
      className="relative flex h-4 w-4 shrink-0 items-center justify-center"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path
          d="M4 0.75H12C13.7949 0.75 15.25 2.20507 15.25 4V12C15.25 13.7949 13.7949 15.25 12 15.25H4C2.20507 15.25 0.75 13.7949 0.75 12V4C0.75 2.20507 2.20507 0.75 4 0.75Z"
          fill={isOn ? colors.gray[900] : "#FFFFFF"}
          stroke={isOn ? colors.gray[900] : colors.gray[300]}
          strokeWidth="1.5"
        />
        {state === true && (
          <path
            d="M11.3333 5.5L6.74999 10.0833L4.66666 8"
            stroke="white"
            strokeWidth="1.66667"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        )}
        {state === "indeterminate" && (
          <path
            d="M4.66666 8H11.3333"
            stroke="white"
            strokeWidth="1.66667"
            strokeLinecap="round"
            fill="none"
          />
        )}
      </svg>
    </span>
  );
}

/** Figma popover radio — 16px, 1.5px border, gray-900 ring + 8px dot when on. */
function PgRadio({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "relative flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px]",
        checked ? "border-gray-900" : "border-gray-300"
      )}
    >
      {checked && <span className="h-2 w-2 rounded-full bg-gray-900" />}
    </span>
  );
}

/* -- Pattern 1 · Combobox -- */
const COMBOBOX_CONTACTS = [
  { initials: "PN", name: "Priya Nair",    email: "priya@scienaptic.ai" },
  { initials: "AS", name: "Arjun Shah",    email: "arjun@scienaptic.ai" },
  { initials: "MI", name: "Meera Iyer",    email: "meera@scienaptic.ai" },
  { initials: "VM", name: "Vikram Menon",  email: "vikram@scienaptic.ai" },
];

/** Soft-gray initials chip — matches Figma's `avatar` node (gray-100 fill,
 *  gray-700 letters, 11px semibold w/ 0.22px tracking). Sizes map to the
 *  Figma node sizes: combobox/switch-account rows = 32px, switch-account
 *  mini = 28px, account header = 40px. */
function InitialsChip({ letters, size = 32 }: { letters: string; size?: 28 | 32 | 40 }) {
  const dim = size === 28 ? "h-7 w-7" : size === 40 ? "h-10 w-10" : "h-8 w-8";
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-full bg-gray-100 text-[11px] font-semibold text-gray-700 tracking-[0.22px]", dim)}>
      {letters}
    </span>
  );
}

function ComboboxPopover() {
  const [q, setQ] = React.useState("");
  const rows = COMBOBOX_CONTACTS.filter(
    (c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.email.toLowerCase().includes(q.toLowerCase())
  );
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button hierarchy="secondary-gray" leadingIcon={<Search />} trailingIcon={<ChevronDown />}>
          Assign reviewer
        </Button>
      </PopoverTrigger>
      {/* Figma: p-[10px], rounded-md, border gray-200, w-288 */}
      <PopoverContent size="md" className="!p-[10px] !rounded-[8px]">
        {/* Search — Figma: h-34, px-10, border gray-200, rounded-6, gap-6 */}
        <div className="flex items-center gap-[6px] h-[34px] px-[10px] w-full border border-gray-200 rounded-[6px]">
          <Search className="h-[14px] w-[14px] text-gray-500 shrink-0" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or email"
            className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[13px] leading-[19.5px] text-gray-900 placeholder:text-gray-500"
          />
        </div>
        {/* Contact options — Figma: pt-8, gap-2 between rows */}
        <div className="flex flex-col gap-[2px] w-full pt-[8px]">
          {rows.map((c) => (
            <button
              key={c.initials}
              className="flex items-center gap-[12px] w-full px-[10px] py-[8px] rounded-[8px] text-left hover:bg-gray-50 focus:bg-gray-50 outline-none"
            >
              <InitialsChip letters={c.initials} />
              <span className="flex-1 min-w-0 flex flex-col gap-px">
                <span className="truncate text-[14px] leading-[18.2px] font-semibold text-gray-900">{c.name}</span>
                <span className="truncate text-[13px] leading-[16.9px] text-gray-500">{c.email}</span>
              </span>
            </button>
          ))}
          {rows.length === 0 && (
            <div className="px-[10px] py-6 text-center text-xs text-gray-500">No matches</div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* -- Pattern 2 · Multi-select -- */
const STATUS_OPTIONS = [
  { key: "active",  label: "Active" },
  { key: "pending", label: "Pending review" },
  { key: "archived", label: "Archived" },
  { key: "rejected", label: "Rejected" },
] as const;

function MultiSelectPopover() {
  const [state, setState] = React.useState<Record<string, boolean>>({ active: true, pending: true, archived: false, rejected: false });
  const count = Object.values(state).filter(Boolean).length;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button hierarchy="secondary-gray" trailingIcon={<ChevronDown />}>
          Status
          {count > 0 && (
            <span className="ml-1 rounded-full bg-gray-100 px-1.5 text-[11px] font-mono text-gray-700">{count}</span>
          )}
        </Button>
      </PopoverTrigger>
      {/* Figma: p-[16px], rounded-md */}
      <PopoverContent size="md" align="start" className="!p-[16px] !rounded-[8px]">
        {/* Section label — Figma: pt-8 pb-4 px-10, 11px semibold w/ 0.55px tracking */}
        <div className="pt-[8px] pb-[4px] px-[10px] w-full">
          <p className="text-[11px] leading-[16.5px] font-semibold text-gray-500 tracking-[0.55px]">Status</p>
        </div>
        {STATUS_OPTIONS.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={() => setState((s) => ({ ...s, [o.key]: !s[o.key] }))}
            className="flex items-center gap-[10px] w-full px-[10px] py-[7px] rounded-[6px] text-left hover:bg-gray-50 focus:bg-gray-50 outline-none"
          >
            <PgCheckbox state={state[o.key]} />
            <span className="flex-1 text-[14px] leading-[21px] text-gray-700">{o.label}</span>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

/* -- Pattern 3 · Toggles -- */
const TOGGLE_ROWS = [
  { key: "autosave",  label: "Auto-save",          desc: "Save every 30 seconds" },
  { key: "shortcuts", label: "Keyboard shortcuts", desc: "Show hints in menus" },
  { key: "beta",      label: "Beta features",      desc: "Opt in to experiments" },
] as const;

function TogglesPopover() {
  const [vals, setVals] = React.useState<Record<string, boolean>>({ autosave: true, shortcuts: true, beta: false });
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button hierarchy="secondary-gray" leadingIcon={<Settings />}>
          Editor preferences
        </Button>
      </PopoverTrigger>
      {/* Figma: p-[16px] */}
      <PopoverContent size="md" className="!p-[16px] !rounded-[8px]">
        {TOGGLE_ROWS.map((r) => (
          <div
            key={r.key}
            className="flex items-center gap-[10px] w-full px-[10px] py-[7px] rounded-[6px]"
          >
            <div className="flex-1 min-w-0 flex flex-col gap-px">
              <div className="text-[14px] leading-[21px] text-gray-700">{r.label}</div>
              <div className="text-[12px] leading-[18px] text-gray-500">{r.desc}</div>
            </div>
            <PgSwitch checked={vals[r.key]} onChange={(v) => setVals((s) => ({ ...s, [r.key]: v }))} />
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}

/* -- Pattern 4 · Account -- */
function AccountRow({ icon: Icon, label }: { icon: React.ComponentType<React.SVGProps<SVGSVGElement>>; label: string }) {
  return (
    <button className="flex items-center gap-[10px] w-full px-[10px] py-[7px] rounded-[6px] hover:bg-gray-50 focus:bg-gray-50 outline-none">
      <Icon className="h-4 w-4 text-gray-500 shrink-0" />
      <span className="flex-1 text-left text-[14px] leading-[21px] text-gray-700">{label}</span>
    </button>
  );
}

/** Divider that extends slightly into the section padding — matches Figma's
 *  `Divider spacing` node (h-13 wrapper, line left -4, w-262). */
function AccountDivider() {
  return (
    <div className="relative h-[13px] w-full">
      <div className="absolute top-[6px] -left-[4px] right-[-4px] h-px bg-gray-200" />
    </div>
  );
}

function AccountPopover() {
  const [dark, setDark] = React.useState(false);
  const [account, setAccount] = React.useState<"sk" | "priya">("sk");
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button hierarchy="secondary-gray">
          <InitialsChip letters="SK" size={28} />
          <span>PRO account</span>
          <ChevronDown />
        </Button>
      </PopoverTrigger>
      {/* Figma: no p, gap-8 between sections */}
      <PopoverContent size="md" align="end" className="!p-0 !rounded-[8px] flex flex-col gap-[8px]">
        {/* account-header — Figma: pt-14 pb-12 px-14, border-b gray-200 */}
        <div className="flex items-center gap-[12px] pt-[14px] pb-[12px] px-[14px] border-b border-gray-200">
          <InitialsChip letters="SK" size={40} />
          <div className="flex-1 min-w-0">
            <div className="text-[14px] leading-[21px] font-semibold text-gray-900 truncate">PRO account</div>
            <div className="text-[12px] leading-[18px] text-gray-500 truncate">Renews 10 August 2028</div>
          </div>
        </div>
        {/* Account actions — Figma: pb-16 px-16 */}
        <div className="flex flex-col pb-[16px] px-[16px] w-full">
          <AccountRow icon={User} label="View profile" />
          <AccountRow icon={Settings} label="Settings" />
          {/* Dark mode row — Figma row-toggle. Row is a div so the inner
              switch-button isn't nested in another button. */}
          <div className="flex items-center gap-[10px] w-full px-[10px] py-[7px] rounded-[6px]">
            <Moon className="h-4 w-4 text-gray-500 shrink-0" />
            <span className="flex-1 text-[14px] leading-[21px] text-gray-700">Dark mode</span>
            <PgSwitch checked={dark} onChange={setDark} />
          </div>

          <AccountDivider />

          {/* Section label "Switch account" */}
          <div className="pt-[8px] pb-[4px] px-[10px]">
            <p className="text-[11px] leading-[16.5px] font-semibold text-gray-500 tracking-[0.55px]">Switch account</p>
          </div>

          {/* row-account 1 — 28px avatar, 14px medium, 11px regular email */}
          <button
            onClick={() => setAccount("sk")}
            className="flex items-center gap-[10px] w-full px-[10px] py-[7px] rounded-[6px] hover:bg-gray-50 focus:bg-gray-50 outline-none"
          >
            <InitialsChip letters="SK" size={28} />
            <span className="flex-1 min-w-0 text-left">
              <span className="block truncate text-[14px] leading-[21px] font-medium text-gray-900">Sathish Kumar</span>
              <span className="block truncate text-[11px] leading-[16.5px] text-gray-500">sathish@scienaptic.ai</span>
            </span>
            <PgRadio checked={account === "sk"} />
          </button>
          <button
            onClick={() => setAccount("priya")}
            className="flex items-center gap-[10px] w-full px-[10px] py-[7px] rounded-[6px] hover:bg-gray-50 focus:bg-gray-50 outline-none"
          >
            <InitialsChip letters="PN" size={28} />
            <span className="flex-1 min-w-0 text-left">
              <span className="block truncate text-[14px] leading-[21px] font-medium text-gray-900">Priya Nair</span>
              <span className="block truncate text-[11px] leading-[16.5px] text-gray-500">priya@scienaptic.ai</span>
            </span>
            <PgRadio checked={account === "priya"} />
          </button>
          <AccountRow icon={Plus} label="Add account" />

          <AccountDivider />

          {/* footer-button — Figma: h-36 border gray-300 shadow-xs, 13px semibold */}
          <button className="flex items-center justify-center gap-[8px] h-[36px] w-full px-[12px] rounded-[8px] border border-gray-300 bg-white shadow-xs hover:bg-gray-50 focus:bg-gray-50 outline-none">
            <LogOut className="h-4 w-4 text-gray-700 shrink-0" />
            <span className="text-[13px] leading-[19.5px] font-semibold text-gray-700">Sign out</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* -- Pattern 5 · Workspace -- */
type TeamState = boolean | "indeterminate";
const WORKSPACE_TEAMS: readonly { name: string; state: TeamState; hasSubNav: boolean }[] = [
  { name: "Scienaptic Research", state: "indeterminate", hasSubNav: true },
  { name: "Shared team",         state: true,            hasSubNav: false },
  { name: "Personal workspace",  state: false,           hasSubNav: false },
];

function WorkspacePopover() {
  const [teams, setTeams] = React.useState(WORKSPACE_TEAMS.map((t) => ({ ...t })));
  const toggleAt = (i: number) =>
    setTeams((ts) =>
      ts.map((t, idx) => (idx === i ? { ...t, state: t.state === true ? false : true as TeamState } : t))
    );
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button hierarchy="secondary-gray" leadingIcon={<Folder />} trailingIcon={<ChevronDown />}>
          Teams
        </Button>
      </PopoverTrigger>
      {/* Figma: p-[16px] */}
      <PopoverContent size="md" className="!p-[16px] !rounded-[8px]">
        {/* Section label — "Teams" */}
        <div className="pt-[8px] pb-[4px] px-[10px] w-full">
          <p className="text-[11px] leading-[16.5px] font-semibold text-gray-500 tracking-[0.55px]">Teams</p>
        </div>
        {teams.map((t, i) => (
          <button
            key={t.name}
            onClick={() => toggleAt(i)}
            className="flex items-center gap-[10px] w-full px-[10px] py-[7px] rounded-[6px] text-left hover:bg-gray-50 focus:bg-gray-50 outline-none"
          >
            <PgCheckbox state={t.state} />
            <span className="flex-1 truncate text-[14px] leading-[21px] text-gray-700">{t.name}</span>
            {t.hasSubNav && <ChevronRight className="h-[14px] w-[14px] text-gray-500" />}
          </button>
        ))}
        <AccountDivider />
        <button className="flex items-center gap-[10px] w-full px-[10px] py-[7px] rounded-[6px] hover:bg-gray-50 focus:bg-gray-50 outline-none">
          <Plus className="h-4 w-4 text-gray-500 shrink-0" />
          <span className="flex-1 text-left text-[14px] leading-[21px] text-gray-700">Create team</span>
        </button>
      </PopoverContent>
    </Popover>
  );
}

const POPOVER_PATTERNS: readonly {
  key: string; title: string; desc: string; render: () => React.ReactElement;
}[] = [
  { key: "combobox",     title: "Combobox",     desc: "Search input + row results · typeahead · the pattern for picker-style selection", render: () => <ComboboxPopover /> },
  { key: "multi-select", title: "Multi-select", desc: "Label + checkbox rows · the pattern for column/table filters",                       render: () => <MultiSelectPopover /> },
  { key: "toggles",      title: "Toggles",      desc: "Label + description + switch · the pattern for inline settings panels",             render: () => <TogglesPopover /> },
  { key: "account",      title: "Account",      desc: "Header · action rows · dark-mode toggle · switch-account radios · Sign out",        render: () => <AccountPopover /> },
  { key: "workspace",    title: "Workspace",    desc: "Section label with indeterminate parent · sub-nav rows · Create action footer",     render: () => <WorkspacePopover /> },
];

function PopoversPage() {
  return (
    <section data-page="popovers">
      <PageHeader
        title="Popovers"
        subtitle="5 patterns · all 288px · anchored floating surface · for forms, filters, and inline detail — not action menus (use Dropdown)"
      />

      <div className="bg-white border border-gray-200 rounded-xl shadow-xs p-6 mb-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">The five patterns</div>
        <p className="text-base text-gray-700 max-w-3xl">
          Pulse popovers ship as a <strong>Pattern dimension</strong>, not a generic shell. Designers drag a real pattern
          into a design, not a blank 288px rectangle to fill in. Each pattern below is live — open it and interact to feel the
          anchor, flip, focus, and keyboard behavior.
        </p>
      </div>

      <div className="space-y-4">
        {POPOVER_PATTERNS.map((p, i) => (
          <NumberedSection
            key={p.key}
            num={i + 1}
            title={p.title}
            description={p.desc}
          >
            <div className="flex flex-wrap items-center gap-3">{p.render()}</div>
          </NumberedSection>
        ))}
      </div>
    </section>
  );
}

function DialogsPage() {
  const [sizeOpen, setSizeOpen] = React.useState<DialogSize | null>(null);
  return (
    <section data-page="dialogs">
      <PageHeader
        title="Dialogs"
        subtitle="Composition-based modal · 4 sizes · optional icon slot · gray-900 primary · 16px focus trap · Esc + overlay to dismiss"
      />

      <DialogPlayground />

      <div className="space-y-4">

        {/* 01 · Sizes */}
        <NumberedSection
          num={1}
          title="Sizes"
          description="sm 400 · md 480 · lg 600 · xl 720 · pick by content density, not importance"
          usage={DIALOG_USAGE.sizes}
        >
          <SubGroup label="Open each size · same body, different width">
            {(["sm", "md", "lg", "xl"] as const).map((s) => (
              <React.Fragment key={s}>
                <Button hierarchy="secondary-gray" size="md" onClick={() => setSizeOpen(s)}>
                  Open {s}
                </Button>
                <Dialog open={sizeOpen === s} onOpenChange={(open) => !open && setSizeOpen(null)}>
                  <DialogContent size={s}>
                    <DialogHeader icon={Folder} iconIntent="gray">
                      <DialogTitle>Size preview — {s}</DialogTitle>
                      <DialogDescription>
                        {s === "sm" && "Single field or a one-line confirmation."}
                        {s === "md" && "A short form — rename, edit, invite one member."}
                        {s === "lg" && "A two-column layout or a form with 4–6 fields."}
                        {s === "xl" && "Data-dense panel — a record preview with meta and a table."}
                      </DialogDescription>
                    </DialogHeader>
                    <DialogBody>
                      <p className="text-gray-700">
                        The body scrolls when content overflows. Header and footer stay visible.
                      </p>
                    </DialogBody>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button hierarchy="secondary-gray">Cancel</Button>
                      </DialogClose>
                      <Button hierarchy="primary" onClick={() => setSizeOpen(null)}>Save</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </React.Fragment>
            ))}
          </SubGroup>
        </NumberedSection>

        {/* 02 · Form dialog */}
        <NumberedSection
          num={2}
          title="Form dialog"
          description="Editable task on top of the page · outline brand icon · Cancel/Save · gray-900 primary"
          usage={DIALOG_USAGE.form}
        >
          <SubGroup label="Rename rule set · real Iris shape">
            <RenameRuleDialog />
          </SubGroup>
        </NumberedSection>

        {/* 03 · Details dialog */}
        <NumberedSection
          num={3}
          title="Details dialog"
          description="Read-first content with one commit action · record preview, audit entry, meta"
          usage={DIALOG_USAGE.details}
        >
          <SubGroup label="Applicant preview · lg width · single Done CTA">
            <ApplicantPreviewDialog />
          </SubGroup>
        </NumberedSection>

        {/* 04 · Status dialog with icon slot */}
        <NumberedSection
          num={4}
          title="Status dialog"
          description="Post-action moment · DialogHeader icon slot · status + one follow-up action"
          usage={DIALOG_USAGE.status}
        >
          <SubGroup label="Flow deployed · success icon + share link + copy">
            <FlowDeployedDialog />
          </SubGroup>
        </NumberedSection>

      </div>
    </section>
  );
}

function RenameRuleDialog({ withDescription = true }: { withDescription?: boolean }) {
  const INITIAL = "Prime borrower auto-approve";
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState(INITIAL);
  const [shake, setShake] = React.useState(false);
  const [hint, setHint] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const isDirty = name.trim() !== INITIAL;

  // Reset dirty + hint + submitting when the dialog opens or closes clean.
  React.useEffect(() => {
    if (open) {
      setName(INITIAL);
      setShake(false);
      setHint(false);
      setSubmitting(false);
    }
  }, [open]);

  const flashHint = () => {
    setShake(true);
    setHint(true);
    window.setTimeout(() => setShake(false), 420);
    window.setTimeout(() => setHint(false), 2400);
  };

  const handleSave = () => {
    setSubmitting(true);
    // Simulate an async POST. Real consumers await their mutation here.
    window.setTimeout(() => {
      setSubmitting(false);
      setOpen(false);
    }, 1400);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button hierarchy="secondary-gray" size="md">Open rename dialog</Button>
      </DialogTrigger>
      <DialogContent
        size="md"
        preventClose={isDirty}
        onClosePrevented={flashHint}
        isSubmitting={submitting}
        className={shake ? "pulse-dialog-shake" : undefined}
      >
        <DialogHeader icon={Edit} iconIntent="brand">
          <DialogTitle>Rename rule set</DialogTitle>
          {withDescription && (
            <DialogDescription>
              The new name will show in the decisioning log and in every flow that references this set.
            </DialogDescription>
          )}
        </DialogHeader>
        <DialogBody>
          <Field label="Rule set name" required>
            <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus disabled={submitting} />
          </Field>
          {hint && !submitting && (
            <div className="mt-3 flex items-start gap-2 text-xs text-warning-700 bg-warning-50 border border-warning-200 rounded-md px-3 py-2">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden />
              <span>You have unsaved changes. Save or press the X to close.</span>
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button hierarchy="secondary-gray" disabled={submitting}>Cancel</Button>
          </DialogClose>
          <Button hierarchy="primary" loading={submitting} onClick={handleSave}>
            {submitting ? "Saving…" : "Save name"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FlowDeployedDialog({ withDescription = true }: { withDescription?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const link = "iris.scienaptic.com/flows/prime-borrower";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard refused — surface would retry via a Toast in production */
    }
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button hierarchy="secondary-gray" size="md">Open flow deployed dialog</Button>
      </DialogTrigger>
      <DialogContent size="md">
        <DialogHeader icon={CheckCircle} iconIntent="success">
          <DialogTitle>Flow deployed</DialogTitle>
          {withDescription && (
            <DialogDescription>
              Prime borrower auto-approve is live. Decisions on new applications will use this flow immediately.
            </DialogDescription>
          )}
        </DialogHeader>
        <DialogBody>
          <Field label="Shareable link">
            <div className="flex items-center gap-2">
              <Input value={link} readOnly className="flex-1" />
              <Button
                hierarchy="secondary-gray"
                size="md"
                iconOnly
                aria-label={copied ? "Link copied" : "Copy link"}
                leadingIcon={copied ? <CheckCircle /> : <Copy />}
                onClick={copy}
              />
            </div>
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button hierarchy="secondary-gray">Close</Button>
          </DialogClose>
          <Button hierarchy="primary" onClick={() => setOpen(false)}>View flow</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ApplicantPreviewDialog({ withDescription = true }: { withDescription?: boolean }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button hierarchy="secondary-gray" size="md">Open applicant preview</Button>
      </DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader icon={User} iconIntent="gray">
          <DialogTitle>Elena Rivera · $42,000</DialogTitle>
          {withDescription && (
            <DialogDescription>Auto-approved by rule set &quot;Prime borrower&quot; · 2 min ago</DialogDescription>
          )}
        </DialogHeader>
        <DialogBody>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-0.5">Credit score</dt>
              <dd className="text-gray-900 font-medium">782</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-0.5">Debt-to-income</dt>
              <dd className="text-gray-900 font-medium">18%</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-0.5">Loan purpose</dt>
              <dd className="text-gray-900 font-medium">Auto refinance</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-0.5">Term</dt>
              <dd className="text-gray-900 font-medium">60 months</dd>
            </div>
          </dl>
        </DialogBody>
        <DialogFooter>
          <Button hierarchy="primary" fullWidth onClick={() => setOpen(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* =========================================================================
   Illustrations
   ========================================================================= */

const STATUS_DOT: Record<IllustrationStatus, string> = {
  none:    "bg-gray-300",
  success: "bg-success-500",
  pending: "bg-warning-500",
  error:   "bg-error-500",
  info:    "bg-brand-500",
};

const STATUS_LABEL: Record<IllustrationStatus, string> = {
  none:    "Neutral",
  success: "Success",
  pending: "Pending",
  error:   "Error",
  info:    "Info",
};

function IllustrationsPage() {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();

  const grouped = React.useMemo(() => {
    const out: Record<string, typeof ILLUSTRATIONS> = {};
    ILLUSTRATIONS.filter(
      (i) =>
        !q ||
        i.name.toLowerCase().includes(q) ||
        i.use.toLowerCase().includes(q) ||
        i.id.includes(q),
    ).forEach((i) => {
      (out[i.category] = out[i.category] ?? []).push(i);
    });
    return out;
  }, [q]);

  const totalShown = Object.values(grouped).reduce((n, arr) => n + arr.length, 0);

  return (
    <section data-page="illustrations">
      <PageHeader
        title="Illustrations"
        subtitle="Soft-shadow UI · 47 illustrations · 24 with a status badge · built on PULSE tokens and Lucide"
      />

      {/* Principles */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          <div className="p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Colour</div>
            <div className="flex gap-1.5 mt-2">
              {["#EEF4FF", "#C7D7FE", "#A4BCFD", "#444CE7", "#E3E8EF"].map((c) => (
                <span key={c} className="w-4 h-4 rounded-full" style={{ background: c, boxShadow: "inset 0 0 0 1px rgba(16,24,40,0.06)" }} />
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-2 leading-5">Indigo for the art, gray-200 for content. No brand orange — that's for buttons.</p>
          </div>
          <div className="p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Badges</div>
            <div className="flex gap-1.5 mt-2">
              {["bg-success-500", "bg-warning-500", "bg-error-500", "bg-brand-500"].map((c, i) => (
                <span key={i} className={`w-4 h-4 rounded-full ${c}`} />
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-2 leading-5">Only on results: success, pending, error, info. Steps get none.</p>
          </div>
          <div className="p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Tokens</div>
            <div className="flex flex-wrap gap-1 mt-2">
              {["shadow-illus", "glow-*", "radius-xl"].map((t) => (
                <code key={t} className="font-mono text-[11px] bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded">{t}</code>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-2 leading-5">Every value maps to a PULSE token.</p>
          </div>
          <div className="p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">Size</div>
            <div className="flex flex-wrap gap-1 mt-2">
              <code className="font-mono text-[11px] bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded">S 168×140</code>
              <code className="font-mono text-[11px] bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded">L 320×240</code>
            </div>
            <p className="text-sm text-gray-600 mt-2 leading-5">Never below 120px wide. Keep 24px clear space, heading 16–24px below.</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mt-6 flex items-center gap-3 bg-white border border-gray-200 rounded-xl shadow-xs px-4 py-2.5">
        <Search className="h-4 w-4 text-gray-500 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, use case, or id"
          className="flex-1 bg-transparent border-0 outline-none text-sm text-gray-900 placeholder:text-gray-500"
        />
        <span className="font-mono text-xs text-gray-500">{totalShown} of {ILLUSTRATIONS.length}</span>
      </div>

      {/* Gallery */}
      {Object.entries(ILLUSTRATION_CATEGORIES).map(([cat, meta]) => {
        const items = grouped[cat as IllustrationCategory];
        if (!items || items.length === 0) return null;
        return (
          <div key={cat} className="mt-8">
            <div className="flex items-baseline gap-2 mb-4">
              <h2 className="text-lg font-semibold text-gray-900">{meta.label}</h2>
              <span className="text-sm text-gray-500">{items.length}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden group hover:shadow-md transition-shadow"
                >
                  <div className="bg-gray-50 h-[160px] flex items-center justify-center">
                    <Illustration name={it.id} size="sm" className="!w-[168px] !h-[140px]" />
                  </div>
                  <div className="p-3 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT[it.status]}`} title={STATUS_LABEL[it.status]} />
                      <div className="text-sm font-medium text-gray-900 truncate">{it.name}</div>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5 truncate">{it.use}</div>
                    <code className="font-mono text-[10px] text-gray-400 mt-1 block truncate">{it.id}</code>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
      {totalShown === 0 && (
        <div className="mt-12 text-center text-sm text-gray-500 py-16 bg-gray-50 border border-gray-200 rounded-xl">
          No illustrations match "{query}".
        </div>
      )}
    </section>
  );
}

/* =========================================================================
   Brand A/B — orange vs clay, same dense decisioning screen
   Hex values are inlined (not token refs) so each panel can carry a different
   brand without touching global tokens. This is a judgment tool, not a ship.
   ========================================================================= */

type BrandScale = {
  name: string;
  caption: string;
  25: string; 50: string; 100: string; 200: string; 300: string;
  400: string; 500: string; 600: string; 700: string; 800: string; 900: string;
};

const ORANGE_SCALE: BrandScale = {
  name: "Orange",
  caption: "Current Pulse brand · #E5610A at step 600 · saturated, high-attention",
  25: "#FFF7F0", 50: "#FFEEDD", 100: "#FFDFC2", 200: "#FFC094", 300: "#FFA168",
  400: "#FF8C45", 500: "#FF7918", 600: "#E5610A", 700: "#BB4D08", 800: "#913C0C", 900: "#6D2D0E",
};

const CLAY_SCALE: BrandScale = {
  name: "Clay-orange",
  caption: "Orange hue (~22°) pulled into a matte, earthy register · #C45B1A at 600 · keeps Pulse orange identity",
  25: "#FDF5EE", 50: "#FAEADA", 100: "#F5D4B4", 200: "#EDB383", 300: "#E29254",
  400: "#D47B35", 500: "#CB6820", 600: "#C45B1A", 700: "#A24814", 800: "#7E3810", 900: "#59260A",
};

function BrandABPanel({
  scale,
  ctaOverride,
}: {
  scale: BrandScale;
  /** When set, primary CTAs use this hex instead of scale[600]. The scale still
   *  drives every brand accent — focus ring, sparkline, link color, count badge —
   *  so the brand lives through the CTA, not AS the CTA. */
  ctaOverride?: { bg: string; label: string };
}) {
  // Deliberately uses inline `style` over Tailwind so each panel can carry its
  // own brand hexes without touching the global token layer.
  const rows = [
    { name: "Maria Alvarez",   amount: "$24,500", score: 742, status: "In review",   tone: "warning" as const,     action: "Review"       },
    { name: "James Chen",      amount: "$12,000", score: 681, status: "Flagged",     tone: "destructive" as const, action: "Decline"      },
    { name: "Priya Nair",      amount: "$38,000", score: 795, status: "Approved",    tone: "success" as const,     action: "Open"         },
    { name: "Devon Wilkes",    amount: "$5,500",  score: 718, status: "Pending docs",tone: "gray" as const,        action: "Request docs" },
    { name: "Lina Okonkwo",    amount: "$17,250", score: 760, status: "In review",   tone: "warning" as const,     action: "Review"       },
  ];

  const pillTone = (t: "warning" | "destructive" | "success" | "gray") => {
    switch (t) {
      case "warning":     return { bg: "#FEF6E7", fg: "#B54708", dot: "#F79009" };
      case "destructive": return { bg: "#FEF3F2", fg: "#B42318", dot: "#F04438" };
      case "success":     return { bg: "#ECFDF3", fg: "#027A48", dot: "#12B76A" };
      case "gray":        return { bg: "#F2F4F7", fg: "#344054", dot: "#667085" };
    }
  };

  // Mini sparkline — uses the panel's own brand for the accent line.
  const spark = [38, 42, 41, 48, 55, 51, 60, 64, 62, 71, 74, 78];
  const sparkPath = (() => {
    const w = 180, h = 44, max = 80, min = 30;
    return spark.map((v, i) => {
      const x = (i / (spark.length - 1)) * w;
      const y = h - ((v - min) / (max - min)) * h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  })();

  return (
    <div className="flex flex-col gap-4 min-w-0">
      {/* Panel header */}
      <div className="flex items-end justify-between">
        <div>
          <div className="text-xl font-semibold text-gray-900">{scale.name}</div>
          <div className="text-[13px] text-gray-500 mt-0.5 max-w-[320px]">{scale.caption}</div>
        </div>
        <div className="flex gap-1">
          {([25, 100, 300, 500, 600, 700, 900] as const).map((step) => (
            <div key={step} className="flex flex-col items-center gap-1">
              <div
                className="h-6 w-6 rounded"
                style={{ background: scale[step], border: step === 25 ? "1px solid #E3E8EF" : undefined }}
              />
              <div className="font-mono text-[10px] text-gray-500">{step}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Inline alert strip — brand-tinted */}
      <div
        className="flex items-start gap-3 px-4 py-3 rounded-lg border"
        style={{ background: scale[25], borderColor: scale[200] }}
      >
        <div
          className="mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0"
          style={{ background: scale[600], color: "white" }}
        >
          <InfoCircle className="h-3 w-3" />
        </div>
        <div className="flex-1 text-[13px]" style={{ color: scale[900] }}>
          <span className="font-semibold">3 flows</span> require approver sign-off before 5:00 pm today.
        </div>
        <button
          className="text-[13px] font-semibold"
          style={{ color: scale[700] }}
        >
          View all
        </button>
      </div>

      {/* Card with table */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        {/* Card header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200">
          <div className="flex items-center gap-2.5">
            <div className="text-[15px] font-semibold text-gray-900">Pending decisions</div>
            <span
              className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-semibold"
              style={{ background: scale[50], color: scale[700] }}
            >
              7
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* Secondary CTA — outline */}
            <button className="h-9 px-3.5 rounded-lg bg-white border border-gray-300 text-gray-700 text-[13px] font-semibold hover:bg-gray-50">
              Filter
            </button>
            {/* Primary CTA — solid brand (or override) */}
            <button
              className="h-9 px-3.5 rounded-lg text-white text-[13px] font-semibold"
              style={{ background: ctaOverride?.bg ?? scale[600] }}
            >
              New flow
            </button>
          </div>
        </div>

        {/* Table rows */}
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wider text-gray-500 bg-gray-50/70">
              <th className="px-5 py-2.5 font-semibold">Applicant</th>
              <th className="px-3 py-2.5 font-semibold">Amount</th>
              <th className="px-3 py-2.5 font-semibold">Score</th>
              <th className="px-3 py-2.5 font-semibold">Status</th>
              <th className="px-5 py-2.5 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const tone = pillTone(r.tone);
              return (
                <tr key={i} className="border-t border-gray-100 hover:bg-gray-50/60">
                  <td className="px-5 py-3 font-medium text-gray-900">{r.name}</td>
                  <td className="px-3 py-3 font-mono text-gray-700">{r.amount}</td>
                  <td className="px-3 py-3 font-mono text-gray-700">{r.score}</td>
                  <td className="px-3 py-3">
                    <span
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                      style={{ background: tone.bg, color: tone.fg }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: tone.dot }} />
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      className="text-[13px] font-semibold"
                      style={{ color: scale[700] }}
                    >
                      {r.action} →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Card footer — primary + secondary CTAs + sparkline */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-t border-gray-200 bg-gray-50/40">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0">
              <div className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold">Approval rate · 30d</div>
              <div className="text-[18px] font-semibold tabular-nums" style={{ color: scale[700] }}>
                78.2%
              </div>
            </div>
            <svg width="180" height="44" viewBox="0 0 180 44" className="shrink-0">
              <path d={sparkPath} fill="none" stroke={scale[500]} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d={`${sparkPath} L180 44 L0 44 Z`} fill={scale[500]} opacity="0.12" />
            </svg>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button className="h-10 px-4 rounded-lg bg-white border border-gray-300 text-gray-700 text-[13px] font-semibold hover:bg-gray-50">
              Decline all
            </button>
            <button
              className="h-10 px-4 rounded-lg text-white text-[13px] font-semibold"
              style={{ background: ctaOverride?.bg ?? scale[600] }}
            >
              Approve all (5)
            </button>
          </div>
        </div>
      </div>

      {/* Pure brand swatch strip for direct comparison */}
      <div
        className="rounded-lg px-4 py-3 flex items-center justify-between"
        style={{ background: ctaOverride?.bg ?? scale[600] }}
      >
        <div className="text-white text-[13px] font-semibold tracking-wide">
          {ctaOverride?.label ?? `Primary CTA · solid · #${scale[600].slice(1).toUpperCase()}`}
        </div>
        <div className="flex gap-1.5">
          <span className="font-mono text-[11px] text-white/80 px-2 py-0.5 bg-white/10 rounded">AA</span>
          <span className="font-mono text-[11px] text-white/80 px-2 py-0.5 bg-white/10 rounded">text white</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Where orange lives · annotated inventory screen ---------- */

const ORANGE = "#E5610A";
const ORANGE_50 = "#FFEEDD";
const ORANGE_200 = "#FFC094";
const ORANGE_700 = "#BB4D08";
const GRAY_900 = "#121926";

/** A small numbered dot that marks an orange surface on the mock screen.
 *  Keeps the inventory legible by anchoring every number to a real UI element. */
function Mark({ n, position = "br" }: { n: number; position?: "br" | "tr" | "tl" | "bl" }) {
  const posClass = {
    br: "-right-2 -bottom-2",
    tr: "-right-2 -top-2",
    tl: "-left-2 -top-2",
    bl: "-left-2 -bottom-2",
  }[position];
  return (
    <span
      aria-hidden="true"
      className={`absolute ${posClass} inline-flex items-center justify-center h-[18px] min-w-[18px] px-[5px] rounded-full font-mono text-[10px] font-bold text-white shadow-sm ring-2 ring-white`}
      style={{ background: ORANGE }}
    >
      {n}
    </span>
  );
}

const ORANGE_SURFACES: { n: number; group: string; label: string; detail: string }[] = [
  { n: 1,  group: "Identity",     label: "Logo mark + wordmark",              detail: "Scienaptic S + PULSE wordmark — always brand, never gray" },
  { n: 2,  group: "Identity",     label: "Active nav item",                   detail: "Warm pill behind active, orange text, brand icon" },
  { n: 3,  group: "Identity",     label: "Notification count badge",          detail: "Unread/pending count on nav items" },
  { n: 4,  group: "Identity",     label: "Section eyebrow",                   detail: "Small-caps overline above major sections" },
  { n: 5,  group: "Information",  label: "Info-brand alert strip",            detail: "Soft orange tint, brand icon in filled dot, orange link" },
  { n: 6,  group: "Data",         label: "KPI number tint",                   detail: "Headline number uses brand-700 for the primary metric" },
  { n: 7,  group: "Data",         label: "Sparkline + area fill",             detail: "Brand hue for primary trend line, brand at 12% opacity for fill" },
  { n: 8,  group: "Information",  label: "Count badge on card header",        detail: "Soft orange chip for inline counts (e.g. '7 pending')" },
  { n: 9,  group: "Interaction",  label: "Row action link",                   detail: "Every table-row action link is brand (Review →, Decline →, Open →)" },
  { n: 10, group: "Interaction",  label: "Focus ring",                        detail: "Orange ring on every focused control — the most-seen brand surface for keyboard users" },
  { n: 11, group: "Interaction",  label: "Hover gleam on gray CTA",           detail: "Subtle orange glow underlay on hover — brand kisses the CTA without owning it" },
  { n: 12, group: "Decisioning",  label: "Approval status accent",            detail: "Score arc, risk ring, AI reasoning underline — product-specific brand moments" },
  { n: 13, group: "Illustration", label: "Illustration tint",                 detail: "All 47 illustrations carry warm brand hues as their accent color" },
  { n: 14, group: "Marketing",    label: "Hero CTA (marketing only)",         detail: "Landing page, pricing, onboarding — the gradient/glossy variants live here" },
];

function WhereOrangeLivesSection() {
  return (
    <div className="mt-14">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <div
            className="text-[11px] font-semibold uppercase tracking-[0.14em] mb-1"
            style={{ color: ORANGE_700 }}
          >
            Brand inventory
          </div>
          <h2 className="text-[22px] font-semibold text-gray-900">Where orange lives · 14 surfaces</h2>
          <p className="text-[13px] text-gray-500 mt-1 max-w-[640px]">
            One realistic decisioning module, every brand surface marked. Gray-900 owns the one commitment moment; orange owns everything else. ~20 brand surfaces per screen · 1–3 gray CTAs.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-gray-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full" style={{ background: ORANGE }} />
            Orange · brand
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full" style={{ background: GRAY_900 }} />
            Gray-900 · CTA
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-[1fr_360px] gap-6">
        {/* ============ Mock app screen ============ */}
        <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-xs">
          <div className="grid grid-cols-[180px_1fr]">
            {/* --- Sidebar --- */}
            <aside className="bg-gray-50 border-r border-gray-200 p-3 flex flex-col gap-1">
              {/* 1. Logo */}
              <div className="relative inline-flex items-center gap-2 pl-2 pr-3 py-2 mb-3">
                <span
                  className="inline-flex items-center justify-center h-7 w-7 rounded-md text-white text-[13px] font-bold"
                  style={{ background: ORANGE }}
                >
                  S
                </span>
                <div className="leading-tight">
                  <div className="text-[13px] font-bold text-gray-900">PULSE</div>
                  <div className="text-[9px] uppercase tracking-wider text-gray-500 font-semibold">Scienaptic</div>
                </div>
                <Mark n={1} position="tr" />
              </div>

              {/* 4. Section eyebrow */}
              <div className="relative px-2 mb-1">
                <div
                  className="text-[9.5px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: ORANGE_700 }}
                >
                  Workflows
                </div>
                <Mark n={4} position="tr" />
              </div>

              {/* 2. Active nav item */}
              <div
                className="relative inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[13px] font-semibold"
                style={{ background: ORANGE_50, color: ORANGE_700 }}
              >
                <File className="h-3.5 w-3.5" />
                Decisioning
                <Mark n={2} position="br" />
              </div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1.5 text-[13px] text-gray-600">
                <Folder className="h-3.5 w-3.5 text-gray-400" />
                Rulesets
              </div>

              {/* 3. Count badge on nav item */}
              <div className="relative inline-flex items-center gap-2 px-2.5 py-1.5 text-[13px] text-gray-600">
                <Bell className="h-3.5 w-3.5 text-gray-400" />
                Inbox
                <span
                  className="ml-auto inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold text-white"
                  style={{ background: ORANGE }}
                >
                  12
                </span>
                <Mark n={3} position="br" />
              </div>

              <div className="inline-flex items-center gap-2 px-2.5 py-1.5 text-[13px] text-gray-600">
                <BarChart className="h-3.5 w-3.5 text-gray-400" />
                Reports
              </div>
            </aside>

            {/* --- Main --- */}
            <div className="p-5 min-w-0">
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-[12px] text-gray-500 mb-4">
                <span>Workflows</span>
                <span>/</span>
                <span className="font-medium" style={{ color: ORANGE_700 }}>Auto Lending</span>
              </div>

              {/* 5. Info-brand alert strip */}
              <div
                className="relative flex items-start gap-3 px-4 py-3 rounded-lg border mb-5"
                style={{ background: ORANGE_50, borderColor: ORANGE_200 }}
              >
                <div
                  className="mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: ORANGE, color: "white" }}
                >
                  <InfoCircle className="h-3 w-3" />
                </div>
                <div className="flex-1 text-[13px]" style={{ color: ORANGE_700 }}>
                  <span className="font-semibold">3 flows</span> require approver sign-off before 5:00 pm today.
                </div>
                <button className="text-[13px] font-semibold" style={{ color: ORANGE_700 }}>
                  View all
                </button>
                <Mark n={5} position="tr" />
              </div>

              {/* KPI row */}
              <div className="grid grid-cols-3 gap-3 mb-5">
                {/* 6 + 7. KPI with sparkline */}
                <div className="relative rounded-lg border border-gray-200 bg-white p-3">
                  <div
                    className="text-[10px] font-semibold uppercase tracking-wider mb-1"
                    style={{ color: ORANGE_700 }}
                  >
                    Approval rate
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="text-[22px] font-semibold tabular-nums" style={{ color: ORANGE_700 }}>
                      78.2%
                    </div>
                    <svg width="90" height="30" viewBox="0 0 90 30" className="mb-1">
                      <path
                        d="M0 22 L10 20 L20 21 L30 16 L40 13 L50 15 L60 10 L70 8 L80 6 L90 4"
                        fill="none"
                        stroke={ORANGE}
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <path
                        d="M0 22 L10 20 L20 21 L30 16 L40 13 L50 15 L60 10 L70 8 L80 6 L90 4 L90 30 L0 30 Z"
                        fill={ORANGE}
                        opacity="0.12"
                      />
                    </svg>
                  </div>
                  <Mark n={6} position="tl" />
                  <Mark n={7} position="br" />
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Avg decision time
                  </div>
                  <div className="text-[22px] font-semibold tabular-nums text-gray-900">3.4s</div>
                </div>
                <div className="rounded-lg border border-gray-200 bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Flagged today
                  </div>
                  <div className="text-[22px] font-semibold tabular-nums text-error-600">12</div>
                </div>
              </div>

              {/* Card with table */}
              <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                  <div className="relative flex items-center gap-2">
                    <div className="text-[14px] font-semibold text-gray-900">Pending decisions</div>
                    {/* 8. Count badge */}
                    <span
                      className="relative inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-[11px] font-semibold"
                      style={{ background: ORANGE_50, color: ORANGE_700 }}
                    >
                      7
                      <Mark n={8} position="tr" />
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="h-8 px-3 rounded-md bg-white border border-gray-300 text-gray-700 text-[12px] font-semibold">
                      Filter
                    </button>
                    {/* Gray-900 CTA · marked below in group */}
                    <button
                      className="h-8 px-3 rounded-md text-white text-[12px] font-semibold"
                      style={{ background: GRAY_900 }}
                    >
                      New flow
                    </button>
                  </div>
                </div>

                <table className="w-full text-[12.5px]">
                  <thead>
                    <tr className="text-left text-[10.5px] uppercase tracking-wider text-gray-500 bg-gray-50/60">
                      <th className="px-4 py-2 font-semibold">Applicant</th>
                      <th className="px-2 py-2 font-semibold">Amount</th>
                      <th className="px-2 py-2 font-semibold">Score</th>
                      <th className="px-2 py-2 font-semibold">Status</th>
                      <th className="px-4 py-2 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: "Maria Alvarez", amount: "$24,500", score: 742, status: "In review",   tone: "warning" as const,     action: "Review", withMark: true },
                      { name: "James Chen",    amount: "$12,000", score: 681, status: "Flagged",     tone: "destructive" as const, action: "Decline", withMark: false },
                      { name: "Priya Nair",    amount: "$38,000", score: 795, status: "Approved",    tone: "success" as const,     action: "Open",    withMark: false },
                      { name: "Devon Wilkes",  amount: "$5,500",  score: 718, status: "Pending docs",tone: "gray" as const,        action: "Request", withMark: false },
                    ].map((r, i) => {
                      const tone = (() => {
                        switch (r.tone) {
                          case "warning":     return { bg: "#FEF6E7", fg: "#B54708", dot: "#F79009" };
                          case "destructive": return { bg: "#FEF3F2", fg: "#B42318", dot: "#F04438" };
                          case "success":     return { bg: "#ECFDF3", fg: "#027A48", dot: "#12B76A" };
                          case "gray":        return { bg: "#F2F4F7", fg: "#344054", dot: "#667085" };
                        }
                      })();
                      return (
                        <tr key={i} className="border-t border-gray-100">
                          <td className="px-4 py-2.5 font-medium text-gray-900">{r.name}</td>
                          <td className="px-2 py-2.5 font-mono text-gray-700">{r.amount}</td>
                          <td className="px-2 py-2.5 font-mono text-gray-700">{r.score}</td>
                          <td className="px-2 py-2.5">
                            <span
                              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                              style={{ background: tone.bg, color: tone.fg }}
                            >
                              <span className="h-1.5 w-1.5 rounded-full" style={{ background: tone.dot }} />
                              {r.status}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <span className="relative inline-block">
                              <button
                                className="text-[12.5px] font-semibold"
                                style={{ color: ORANGE_700 }}
                              >
                                {r.action} →
                              </button>
                              {r.withMark && <Mark n={9} position="tr" />}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Card footer with gray CTA + orange focus state demo */}
                <div className="flex items-center justify-between gap-4 px-4 py-3 border-t border-gray-200 bg-gray-50/40">
                  <div className="flex items-center gap-2 text-[11px] text-gray-500">
                    <span className="font-semibold text-gray-700">5 selected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="h-9 px-3.5 rounded-md bg-white border border-gray-300 text-gray-700 text-[12.5px] font-semibold">
                      Decline all
                    </button>
                    {/* 10. Focus ring state (mocked as always-on for inventory) */}
                    <div className="relative">
                      <button
                        className="h-9 px-3.5 rounded-md text-white text-[12.5px] font-semibold outline-none"
                        style={{
                          background: GRAY_900,
                          boxShadow: `0 0 0 3px ${ORANGE}33, 0 0 0 1px ${ORANGE}`,
                        }}
                      >
                        Approve all (5)
                      </button>
                      <Mark n={10} position="tr" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hover + decisioning accents + illustration tile row */}
              <div className="grid grid-cols-3 gap-3 mt-5">
                {/* 11. Hover gleam */}
                <div className="relative rounded-lg border border-gray-200 bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
                    On hover
                  </div>
                  <div className="relative inline-block">
                    <button
                      className="h-10 px-4 rounded-lg text-white text-[12.5px] font-semibold"
                      style={{
                        background: GRAY_900,
                        boxShadow: `0 10px 24px -8px ${ORANGE}55`,
                      }}
                    >
                      Primary action
                    </button>
                    <Mark n={11} position="br" />
                  </div>
                </div>
                {/* 12. Decisioning accent */}
                <div className="relative rounded-lg border border-gray-200 bg-white p-3 flex items-center gap-3">
                  <svg width="46" height="46" viewBox="0 0 46 46">
                    <circle cx="23" cy="23" r="18" fill="none" stroke="#EEF2F6" strokeWidth="4" />
                    <circle
                      cx="23"
                      cy="23"
                      r="18"
                      fill="none"
                      stroke={ORANGE}
                      strokeWidth="4"
                      strokeDasharray={`${0.78 * 113.1} ${113.1}`}
                      strokeLinecap="round"
                      transform="rotate(-90 23 23)"
                    />
                  </svg>
                  <div>
                    <div className="text-[18px] font-semibold text-gray-900 tabular-nums">78</div>
                    <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Confidence</div>
                  </div>
                  <Mark n={12} position="tr" />
                </div>
                {/* 13. Illustration tile */}
                <div className="relative rounded-lg border border-gray-200 bg-white p-3 flex items-center justify-center overflow-hidden">
                  <Illustration name="lending-approved" size="md" />
                  <Mark n={13} position="tr" />
                </div>
              </div>

              {/* 14. Marketing hero CTA sample */}
              <div className="relative mt-5 rounded-lg p-4 flex items-center justify-between overflow-hidden"
                   style={{ background: "linear-gradient(135deg, #FFEEDD 0%, #FFFFFF 60%)", border: `1px solid ${ORANGE_200}` }}>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: ORANGE_700 }}>
                    Marketing surface
                  </div>
                  <div className="text-[14px] font-semibold text-gray-900">Start your free trial</div>
                </div>
                <button
                  className="h-10 px-4 rounded-lg text-white text-[13px] font-semibold"
                  style={{
                    background: `linear-gradient(180deg, #FF8C45 0%, ${ORANGE} 100%)`,
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), 0 10px 24px -6px ${ORANGE}55`,
                  }}
                >
                  Start free trial
                </button>
                <Mark n={14} position="tr" />
              </div>
            </div>
          </div>
        </div>

        {/* ============ Legend ============ */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-3">
            Orange surfaces · {ORANGE_SURFACES.length}
          </div>
          <div className="flex flex-col gap-3">
            {ORANGE_SURFACES.map((s) => (
              <div key={s.n} className="flex gap-2.5">
                <span
                  className="shrink-0 inline-flex items-center justify-center h-[18px] min-w-[18px] px-[5px] rounded-full font-mono text-[10px] font-bold text-white mt-0.5"
                  style={{ background: ORANGE }}
                >
                  {s.n}
                </span>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-gray-900 leading-tight">
                    {s.label}
                    <span className="ml-1.5 text-[10px] font-medium uppercase tracking-wider text-gray-500">
                      · {s.group}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-gray-600 leading-snug mt-0.5">{s.detail}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2.5">
              <span
                className="shrink-0 inline-flex items-center justify-center h-[18px] w-[18px] rounded-full text-white text-[10px] font-bold"
                style={{ background: GRAY_900 }}
              >
                ■
              </span>
              <div className="text-[12.5px] font-semibold text-gray-900">
                Gray-900 · commitment moment
              </div>
            </div>
            <div className="text-[11.5px] text-gray-600 mt-1 ml-7 leading-snug">
              Primary CTA on system surfaces — dialogs, forms, toolbars, table footers. 1–3 instances per screen. Nothing else is gray-900.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BrandABPage() {
  return (
    <section data-page="brand-ab">
      <PageHeader
        title="Brand A/B — two CTA systems"
        subtitle="Same dense decisioning screen, two primary-CTA strategies · judge at real density before committing"
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <BrandABPanel scale={ORANGE_SCALE} />
        {/* Gray CTA, orange brand accent — brand lives THROUGH the CTA, not AS it.
            Keeps ORANGE_SCALE as the accent so sparkline, count badge, link color,
            approval number and alert strip all still carry the Pulse brand. */}
        <div className="relative">
          <div className="absolute -top-2 right-0 text-[10px] font-semibold uppercase tracking-wider text-white bg-gray-900 px-2 py-0.5 rounded">
            Proposed
          </div>
          <BrandABPanel
            scale={{
              ...ORANGE_SCALE,
              name: "Gray-900 CTA · orange accent",
              caption: "Near-black primary CTA (#121926) · orange lives in sparkline, count badge, link color, alert strip · the Linear/Vercel pattern for enterprise",
            }}
            ctaOverride={{ bg: "#121926", label: "Primary CTA · solid · #121926  (brand still shows up everywhere else)" }}
          />
        </div>
      </div>

      <WhereOrangeLivesSection />

      <div className="mt-10 rounded-xl border border-gray-200 bg-gray-50/60 p-6">
        <div className="text-[13px] font-semibold text-gray-900 mb-3">What to look at, in order</div>
        <ol className="text-[13px] text-gray-700 space-y-2 list-decimal list-inside">
          <li>
            <span className="font-semibold">The CTA against the warning pill.</span> Does the primary still win the attention race, or does the amber pill start to compete?
          </li>
          <li>
            <span className="font-semibold">The sparkline + approval number in the footer.</span> Does the brand color still read as "data" there, or does it get lost?
          </li>
          <li>
            <span className="font-semibold">The tinted alert strip.</span> Does the scale feel internally coherent (25 → 200 → 600) or stretched?
          </li>
          <li>
            <span className="font-semibold">Fatigue.</span> Look away, come back after 30s. Which side do your eyes prefer for a 6-hour session?
          </li>
          <li>
            <span className="font-semibold">Brand recall.</span> Which side would you recognize in a screenshot without the Pulse logo?
          </li>
        </ol>
        <div className="mt-4 text-[12px] text-gray-500">
          If clay wins: the change is one edit in <code className="font-mono bg-gray-100 px-1 py-0.5 rounded">src/tokens/primitives/colors.ts</code>. Everything downstream — buttons, pills, focus rings, chart accents — rolls forward on its own. That's the point of the code-first chain.
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   Root
   ========================================================================= */

export function Showcase() {
  const [page, setPage] = usePageRoute();
  return (
    <TooltipProvider delayDuration={200} skipDelayDuration={0}>
      <div className="min-h-screen bg-white">
        {/* Top header removed — brand identity now lives in the sidebar. */}

        <div className="flex">
          <Sidebar active={page} onChange={setPage} />
          <main className="flex-1 px-10 py-10 min-w-0">
            {page === "overview" && <OverviewPage go={setPage} />}
            {page === "colors" && <ColorsPage />}
            {page === "shadows-blurs" && <ShadowsBlursPage />}
            {page === "spacing-grids" && <SpacingGridsPage />}
            {page === "typography" && <TypographyPage />}
            {page === "icons" && <IconsPage />}
            {page === "buttons" && <ButtonsPage />}
            {page === "button-group" && <ButtonGroupPage />}
            {page === "social-buttons" && <SocialButtonsPage />}
            {page === "close-button" && <CloseButtonPage />}
            {page === "avatars" && <AvatarsPage />}
            {page === "badges" && <BadgesPage />}
            {page === "badge-groups" && <BadgeGroupsPage />}
            {page === "status-pills" && <StatusPillsPage />}
            {page === "forms" && <FormsPage />}
            {page === "cards" && <CardsPage />}
            {page === "tooltips" && <TooltipsPage />}
            {page === "toasts" && <ToastsPage />}
            {page === "gradients" && <GradientsPage />}
            {page === "popovers" && <PopoversPage />}
            {page === "dialogs" && <DialogsPage />}
            {/* alert-dialogs has no nav entry by design — AlertDialog is reached
                from the Dialog docs. The route stays so deep links keep working. */}
            {page === "alert-dialogs" && <AlertDialogsPage />}
            {page === "illustrations" && <IllustrationsPage />}
            {page === "brand-ab" && <BrandABPage />}
          </main>
        </div>

        <footer className="border-t border-gray-200 py-6 bg-white">
          <div className="max-w-[1600px] mx-auto px-6 text-sm text-gray-600 flex items-center justify-between">
            <span>PULSE Design System · v0.2.0 · Powered by scienaptic.ai</span>
            <span className="font-mono text-xs text-gray-500">React · TS · Tailwind · Radix</span>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}
