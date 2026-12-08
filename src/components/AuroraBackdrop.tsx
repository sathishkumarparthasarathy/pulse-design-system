import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

/**
 * PULSE AuroraBackdrop — soft multi-blob radial color wash that fills a
 * band and fades to white. The intent tone comes through in three
 * overlapping blurred blobs at offset positions, so it reads as a painterly
 * aurora rather than a single flat gradient.
 *
 * Used by AlertDialog as an alternative to the FeaturedIcon + rings header.
 * Each blob uses the intent color at 50-70% opacity on a blur-sm filter so
 * the colors bloom softly without hard edges.
 */

const auroraStyles = cva("relative overflow-hidden bg-white", {
  variants: {
    size: {
      sm: "h-[140px]",
      md: "h-[160px]",
      lg: "h-[180px]",
    },
  },
  defaultVariants: { size: "md" },
});

type Intent = "info" | "warning" | "destructive" | "success" | "brand" | "gray";

const INTENT_BLOBS: Record<
  Intent,
  { a: string; b: string; c: string }
> = {
  // a = dominant tone, b = secondary (slightly cooler/warmer), c = highlight
  info:        { a: "rgba(166, 199, 248, 0.55)", b: "rgba(199, 215, 254, 0.5)", c: "rgba(211, 229, 254, 0.45)" },
  warning:     { a: "rgba(254, 215, 170, 0.55)", b: "rgba(252, 211, 77, 0.45)",  c: "rgba(253, 230, 138, 0.4)"  },
  destructive: { a: "rgba(252, 165, 165, 0.55)", b: "rgba(254, 202, 202, 0.5)",  c: "rgba(253, 164, 175, 0.4)"  },
  success:     { a: "rgba(134, 239, 172, 0.55)", b: "rgba(167, 243, 208, 0.5)",  c: "rgba(187, 247, 208, 0.4)"  },
  brand:       { a: "rgba(253, 186, 116, 0.55)", b: "rgba(252, 165, 165, 0.45)", c: "rgba(253, 230, 138, 0.4)"  },
  gray:        { a: "rgba(203, 213, 225, 0.55)", b: "rgba(226, 232, 240, 0.5)",  c: "rgba(241, 245, 249, 0.4)"  },
};

export interface AuroraBackdropProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof auroraStyles> {
  intent?: Intent;
}

export const AuroraBackdrop = React.forwardRef<HTMLDivElement, AuroraBackdropProps>(
  ({ intent = "info", size, className, children, ...props }, ref) => {
    const blobs = INTENT_BLOBS[intent];
    return (
      <div ref={ref} className={cn(auroraStyles({ size }), className)} {...props}>
        {/* Three soft radial blobs, blurred, at different positions.
            This is what gives the aurora its painterly quality vs. a flat gradient. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 60% 55% at 30% 30%, ${blobs.a} 0%, transparent 65%),
              radial-gradient(ellipse 50% 45% at 72% 25%, ${blobs.b} 0%, transparent 60%),
              radial-gradient(ellipse 45% 40% at 55% 65%, ${blobs.c} 0%, transparent 60%)
            `,
            filter: "blur(16px)",
          }}
        />
        {/* Soft white bottom fade so the aurora blends into the dialog body */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
          style={{
            background: "linear-gradient(to bottom, transparent, white)",
          }}
        />
        <div className="relative h-full flex items-center justify-center">
          {children}
        </div>
      </div>
    );
  }
);
AuroraBackdrop.displayName = "AuroraBackdrop";

/**
 * A minimal white circular icon container for use ON TOP of an AuroraBackdrop.
 * No concentric rings — just a crisp white circle with a subtle shadow,
 * a thin gray border, and the stroke icon in the intent tone.
 * This is the Matcha / Align UI aesthetic: the aurora carries the color,
 * the icon stays neutral.
 */

const auroraIconStyles = cva(
  "inline-flex items-center justify-center rounded-full bg-white border border-gray-100 shrink-0",
  {
    variants: {
      size: {
        sm: "h-10 w-10 shadow-[0_2px_4px_-1px_rgba(16,24,40,0.06),0_0_0_4px_rgba(255,255,255,0.8)]",
        md: "h-12 w-12 shadow-[0_2px_6px_-1px_rgba(16,24,40,0.08),0_0_0_6px_rgba(255,255,255,0.8)]",
        lg: "h-14 w-14 shadow-[0_4px_8px_-2px_rgba(16,24,40,0.1),0_0_0_8px_rgba(255,255,255,0.8)]",
      },
      intent: {
        info:        "text-brand-600",
        warning:     "text-warning-600",
        destructive: "text-error-600",
        success:     "text-success-600",
        brand:       "text-brand-600",
        gray:        "text-gray-700",
      },
    },
    defaultVariants: { size: "md", intent: "info" },
  }
);

const auroraIconInnerStyles = cva("", {
  variants: {
    size: { sm: "h-5 w-5", md: "h-6 w-6", lg: "h-7 w-7" },
  },
  defaultVariants: { size: "md" },
});

export interface AuroraIconProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children">,
    VariantProps<typeof auroraIconStyles> {
  icon: React.ComponentType<{ className?: string }>;
}

export const AuroraIcon = React.forwardRef<HTMLSpanElement, AuroraIconProps>(
  ({ icon: Icon, intent, size, className, ...props }, ref) => (
    <span ref={ref} className={cn(auroraIconStyles({ intent, size }), className)} {...props}>
      <Icon className={cn(auroraIconInnerStyles({ size }))} />
    </span>
  )
);
AuroraIcon.displayName = "AuroraIcon";
