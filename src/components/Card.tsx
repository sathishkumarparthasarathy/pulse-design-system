import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

/**
 * PULSE Card — uses radius-xl (12px), shadow-xs (default) or shadow-sm/md/lg.
 * Three subcomponents stacked vertically: Header (px-6 py-5), Content (px-6 py-5), Footer (px-6 py-4).
 */

const cardStyles = cva("bg-white border border-gray-200 overflow-hidden", {
  variants: {
    elevation: {
      flat: "shadow-none",
      xs: "shadow-xs",
      sm: "shadow-sm",
      md: "shadow-md",
      lg: "shadow-lg",
    },
    radius: {
      md: "rounded-md",
      lg: "rounded-lg",
      xl: "rounded-xl",
      "2xl": "rounded-2xl",
    },
    interactive: {
      true: "transition-all duration-150 cursor-pointer motion-safe:hover:-translate-y-0.5",
    },
    // Target shadow on hover — only read when `interactive` is true.
    // Defaults to md (one level up from the default xs).
    hoverElevation: {
      sm: "hover:shadow-sm",
      md: "hover:shadow-md",
      lg: "hover:shadow-lg",
      xl: "hover:shadow-xl",
      "glow-brand": "hover:shadow-glow-brand",
    },
    // Pressed / sunken state — inner shadow for active toggles, drag wells.
    pressed: {
      true: "shadow-inner-sm bg-gray-50",
    },
  },
  defaultVariants: { elevation: "xs", radius: "xl", hoverElevation: "md" },
});

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardStyles> {}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, elevation, radius, interactive, hoverElevation, pressed, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        cardStyles({ elevation, radius, interactive, hoverElevation: interactive ? hoverElevation : undefined, pressed }),
        className,
      )}
      {...props}
    />
  )
);
Card.displayName = "Card";

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col gap-1 px-6 pt-5 pb-5 border-b border-gray-200", className)}
      {...props}
    />
  )
);
CardHeader.displayName = "CardHeader";

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn("text-lg font-semibold text-gray-900", className)} {...props} />
  )
);
CardTitle.displayName = "CardTitle";

export const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p ref={ref} className={cn("text-sm text-gray-600", className)} {...props} />
  )
);
CardDescription.displayName = "CardDescription";

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("px-6 py-5", className)} {...props} />
  )
);
CardContent.displayName = "CardContent";

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50", className)}
      {...props}
    />
  )
);
CardFooter.displayName = "CardFooter";
