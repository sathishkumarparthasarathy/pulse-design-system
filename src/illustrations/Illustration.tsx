import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { ILLUSTRATION_BY_ID, type IllustrationId } from "./registry";

/**
 * PULSE Illustration — the soft-shadow UI illustration primitive.
 *
 * 47 illustrations grounded in credit-union decisioning: lending,
 * applications, payments, account, system states, staff, engagement.
 * Each one is a self-contained SVG with inline CSS animations
 * (floating, twinkle, draw, badge-pop) and a tiny status badge where
 * relevant. Rendered as a plain <img> so animations run with zero JS cost.
 *
 * Sizes follow the library contract:
 *   - sm · 168 × 140 — in-line, above a form, inside a card
 *   - lg · 320 × 240 — hero, empty state, dialog header
 *
 * Grounding:
 *   - Indigo-leaning palette (never brand orange — that's for buttons)
 *   - Status badges only on results (success / pending / error / info)
 *
 * Usage:
 *   <Illustration name="system-success-saved" size="lg" />
 */

const illustrationStyles = cva("block shrink-0 select-none pointer-events-none", {
  variants: {
    size: {
      sm: "w-[168px] h-[140px]",
      md: "w-[240px] h-[180px]",
      lg: "w-[320px] h-[240px]",
    },
  },
  defaultVariants: { size: "sm" },
});

export type IllustrationSize = NonNullable<VariantProps<typeof illustrationStyles>["size"]>;
export type { IllustrationId };

export interface IllustrationProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">,
    VariantProps<typeof illustrationStyles> {
  /** The illustration id — see registry.ts for the full list. */
  name: IllustrationId;
  /** Override the alt text; defaults to the illustration's human label. */
  alt?: string;
}

/**
 * The path prefix where illustrations are served from.
 * Overridden by consumers who put /public/illustrations somewhere else
 * (e.g. a CDN, a Next.js basePath).
 */
export const ILLUSTRATION_BASE = "/illustrations/";

export const Illustration = React.forwardRef<HTMLImageElement, IllustrationProps>(
  ({ name, size, alt, className, ...props }, ref) => {
    const meta = ILLUSTRATION_BY_ID[name];
    if (!meta) return null;
    return (
      <img
        ref={ref}
        src={ILLUSTRATION_BASE + meta.file}
        alt={alt ?? meta.name}
        className={cn(illustrationStyles({ size }), className)}
        {...props}
      />
    );
  }
);
Illustration.displayName = "Illustration";
