import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

/**
 * PULSE FeaturedIcon — the decorative icon treatment used in dialogs,
 * empty states, and intent callouts. Lives between an icon and a full
 * illustration.
 *
 * Four themes:
 *   - "light"   — solid tonal circle with a single tonal ring (compact)
 *   - "modern"  — nested concentric rings (two outer rings + tonal center)
 *                 plus an optional radiating background pattern. This is the
 *                 premium treatment used by AlertDialog and marketing moments.
 *   - "dark"    — filled solid intent circle, white icon, subtle glow ring
 *   - "outline" — thin tonal border, no fill, intent-colored icon. Quietest
 *                 treatment — pairs with dialogs and surfaces where the icon
 *                 should accompany content without competing for attention.
 *
 * Six intents: gray · brand · info · warning · destructive · success
 * Three sizes: sm (40px) · md (48px) · lg (56px)
 *
 * The decorative background pattern (grid / circles / dots) renders in the
 * SAME intent tone, fading radially from the icon outward, so the halo and
 * pattern read as one object.
 */

const featuredIconStyles = cva(
  "inline-flex items-center justify-center rounded-full shrink-0 relative isolate",
  {
    variants: {
      size: {
        sm: "h-10 w-10",
        md: "h-12 w-12",
        lg: "h-14 w-14",
      },
      intent: {
        gray:        "bg-gray-100 text-gray-700",
        brand:       "bg-brand-100 text-brand-600",
        info:        "bg-brand-100 text-brand-600",
        warning:     "bg-warning-100 text-warning-600",
        destructive: "bg-error-100 text-error-600",
        success:     "bg-success-100 text-success-600",
      },
      theme: {
        light:   "",
        modern:  "",
        dark:    "",
        outline: "",
      },
    },
    compoundVariants: [
      // Light — single tonal ring halo (same tone as fill)
      { theme: "light", intent: "gray",        className: "ring-8 ring-gray-50" },
      { theme: "light", intent: "brand",       className: "ring-8 ring-brand-50" },
      { theme: "light", intent: "info",        className: "ring-8 ring-brand-50" },
      { theme: "light", intent: "warning",     className: "ring-8 ring-warning-50" },
      { theme: "light", intent: "destructive", className: "ring-8 ring-error-50" },
      { theme: "light", intent: "success",     className: "ring-8 ring-success-50" },

      // Dark — solid intent fill, white icon, soft glow.
      // The theme classes come after `intent` in the generated string, so
      // tailwind-merge resolves bg-/text- collisions without `!important`.
      { theme: "dark", intent: "gray",        className: "bg-gray-800 text-white ring-[6px] ring-gray-100" },
      { theme: "dark", intent: "brand",       className: "bg-brand-600 text-white ring-[6px] ring-brand-100" },
      { theme: "dark", intent: "info",        className: "bg-brand-600 text-white ring-[6px] ring-brand-100" },
      { theme: "dark", intent: "warning",     className: "bg-warning-600 text-white ring-[6px] ring-warning-100" },
      { theme: "dark", intent: "destructive", className: "bg-error-600 text-white ring-[6px] ring-error-100" },
      { theme: "dark", intent: "success",     className: "bg-success-600 text-white ring-[6px] ring-success-100" },

      // Outline — thin tonal border, no fill, intent-colored icon.
      // Rounded-xl square (not circle) and a subtle shadow for lift.
      // tailwind-merge resolves bg-/rounded- collisions with the base `intent`.
      { theme: "outline", intent: "gray",        className: "bg-white rounded-xl border border-gray-200 shadow-xs" },
      { theme: "outline", intent: "brand",       className: "bg-white rounded-xl border border-brand-200 shadow-xs" },
      { theme: "outline", intent: "info",        className: "bg-white rounded-xl border border-brand-200 shadow-xs" },
      { theme: "outline", intent: "warning",     className: "bg-white rounded-xl border border-warning-200 shadow-xs" },
      { theme: "outline", intent: "destructive", className: "bg-white rounded-xl border border-error-200 shadow-xs" },
      { theme: "outline", intent: "success",     className: "bg-white rounded-xl border border-success-200 shadow-xs" },

      // Modern — nested rings handled via ::before + ::after and the center fill
      // (the component wraps with the rings in JSX below)
    ],
    defaultVariants: {
      size: "md",
      intent: "brand",
      theme: "light",
    },
  }
);

const iconSizeStyles = cva("", {
  variants: {
    size: {
      sm: "h-5 w-5",
      md: "h-6 w-6",
      lg: "h-7 w-7",
    },
  },
  defaultVariants: { size: "md" },
});

type Intent = NonNullable<VariantProps<typeof featuredIconStyles>["intent"]>;
type Theme = NonNullable<VariantProps<typeof featuredIconStyles>["theme"]>;
type Size = NonNullable<VariantProps<typeof featuredIconStyles>["size"]>;

export type FeaturedIconIntent = Intent;
export type FeaturedIconTheme = Theme;
export type FeaturedIconSize = Size;

/**
 * SVG patterns that radiate behind the icon.
 * Each pattern pulls the current intent tone via `currentColor` on the group.
 * A radial mask fades the pattern from fully opaque at the icon outward,
 * so the halo and the pattern read as one object.
 */
export type FeaturedIconPattern = "none" | "circles" | "grid" | "dots";

const INTENT_PATTERN_COLOR: Record<Intent, string> = {
  gray:        "text-gray-200",
  brand:       "text-brand-200",
  info:        "text-brand-200",
  warning:     "text-warning-200",
  destructive: "text-error-200",
  success:     "text-success-200",
};

function PatternBackdrop({ pattern, intent }: { pattern: FeaturedIconPattern; intent: Intent }) {
  if (pattern === "none") return null;
  const colorClass = INTENT_PATTERN_COLOR[intent];
  const size = 336; // decorative bg size in px
  // One shared radial mask: opaque at the center-ish, fading to transparent at the edge.
  const maskStyle: React.CSSProperties = {
    WebkitMaskImage:
      "radial-gradient(circle at center, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 40%, rgba(0,0,0,0) 70%)",
    maskImage:
      "radial-gradient(circle at center, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 40%, rgba(0,0,0,0) 70%)",
  };

  return (
    <div
      className={cn(
        "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -z-10",
        colorClass
      )}
      style={{ width: size, height: size, ...maskStyle }}
      aria-hidden="true"
    >
      {pattern === "circles" && (
        <svg width="100%" height="100%" viewBox="0 0 336 336" fill="none">
          <circle cx="168" cy="168" r="47.5"  stroke="currentColor" strokeOpacity="0.8" />
          <circle cx="168" cy="168" r="71.5"  stroke="currentColor" strokeOpacity="0.6" />
          <circle cx="168" cy="168" r="95.5"  stroke="currentColor" strokeOpacity="0.45" />
          <circle cx="168" cy="168" r="119.5" stroke="currentColor" strokeOpacity="0.3" />
          <circle cx="168" cy="168" r="143.5" stroke="currentColor" strokeOpacity="0.2" />
          <circle cx="168" cy="168" r="167.5" stroke="currentColor" strokeOpacity="0.1" />
        </svg>
      )}
      {pattern === "grid" && (
        <svg width="100%" height="100%" viewBox="0 0 336 336" fill="none">
          <defs>
            <pattern id="pulse-grid" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" stroke="currentColor" strokeOpacity="0.6" />
            </pattern>
          </defs>
          <rect width="336" height="336" fill="url(#pulse-grid)" />
        </svg>
      )}
      {pattern === "dots" && (
        <svg width="100%" height="100%" viewBox="0 0 336 336" fill="none">
          <defs>
            <pattern id="pulse-dots" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="currentColor" fillOpacity="0.6" />
            </pattern>
          </defs>
          <rect width="336" height="336" fill="url(#pulse-dots)" />
        </svg>
      )}
    </div>
  );
}

/** Nested concentric rings around the icon — the signature "modern" look. */
function ModernRings({ intent, size }: { intent: Intent; size: Size }) {
  // Two concentric semitransparent circles of the intent color behind the solid center.
  const ringColor: Record<Intent, string> = {
    gray:        "border-gray-100",
    brand:       "border-brand-100",
    info:        "border-brand-100",
    warning:     "border-warning-100",
    destructive: "border-error-100",
    success:     "border-success-100",
  };
  const outerSize = { sm: "h-16 w-16", md: "h-20 w-20", lg: "h-24 w-24" }[size];
  const middleSize = { sm: "h-12 w-12", md: "h-16 w-16", lg: "h-20 w-20" }[size];
  const cls = ringColor[intent];
  return (
    <>
      <span
        className={cn(
          "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border opacity-50",
          outerSize,
          cls
        )}
        aria-hidden="true"
      />
      <span
        className={cn(
          "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border opacity-80",
          middleSize,
          cls
        )}
        aria-hidden="true"
      />
    </>
  );
}

export interface FeaturedIconProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children">,
    Omit<VariantProps<typeof featuredIconStyles>, "theme" | "intent" | "size"> {
  icon: React.ComponentType<{ className?: string }>;
  intent?: Intent;
  theme?: Theme;
  size?: Size;
  /** Decorative radiating backdrop. Defaults to "none". */
  pattern?: FeaturedIconPattern;
}

export const FeaturedIcon = React.forwardRef<HTMLSpanElement, FeaturedIconProps>(
  (
    {
      icon: Icon,
      intent = "brand",
      theme = "light",
      size = "md",
      pattern = "none",
      className,
      ...props
    },
    ref
  ) => {
    // For "modern" theme, suppress the single ring halo from compound variants
    // (modern uses its own concentric ring layers instead).
    const themeOverride = theme === "modern" ? "light" : theme;
    const ringSuppress = theme === "modern" ? "!ring-0" : "";
    return (
      <span
        ref={ref}
        className={cn(
          featuredIconStyles({ intent, theme: themeOverride, size }),
          ringSuppress,
          className
        )}
        {...props}
      >
        {theme === "modern" && <ModernRings intent={intent} size={size} />}
        <PatternBackdrop pattern={pattern} intent={intent} />
        <Icon className={cn(iconSizeStyles({ size }), "relative z-10")} />
      </span>
    );
  }
);
FeaturedIcon.displayName = "FeaturedIcon";
