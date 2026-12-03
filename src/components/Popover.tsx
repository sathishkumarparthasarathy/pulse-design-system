import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

/**
 * PULSE Popover — Radix-backed floating surface.
 *
 * Composition:
 *   <Popover>
 *     <PopoverTrigger asChild><Button>Open</Button></PopoverTrigger>
 *     <PopoverContent side="bottom" align="start">…</PopoverContent>
 *   </Popover>
 *
 * Signatures:
 *   - White surface, gray-200 border, shadow-lg, rounded-lg
 *   - Arrow OFF by default (clean menu/form feel); opt-in via `withArrow`
 *   - 8px side offset by default; collides and flips with viewport
 *   - Max-width + internal scroll keeps it usable on short viewports
 *
 * For a MENU of actions or selections, use Dropdown — never import
 * DropdownItem into here (the keyboard and screen-reader contract
 * would break). For a combobox or any row-style list inside a
 * Popover, use plain <button> elements + the shared row styles:
 *
 *   import { listItemTone } from "./listItemStyles";
 *
 *   <PopoverContent>
 *     <input type="search" />
 *     {results.map(r => (
 *       <button key={r.id} className={listItemTone({ tone: "default" })}>
 *         <Avatar src={r.avatar} size="xs" />
 *         <span className="flex-1 truncate">{r.name}</span>
 *       </button>
 *     ))}
 *   </PopoverContent>
 *
 * Shared visuals, correct semantics on both sides.
 */

const contentVariants = cva(
  [
    "z-50 bg-white text-gray-900 rounded-lg border border-gray-200 shadow-lg",
    "focus-visible:outline-none",
    "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
    "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
    "data-[side=top]:slide-in-from-bottom-1",
    "data-[side=bottom]:slide-in-from-top-1",
    "data-[side=left]:slide-in-from-right-1",
    "data-[side=right]:slide-in-from-left-1",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "w-56 p-3 text-sm",
        md: "w-72 p-4 text-sm",
        lg: "w-80 p-4 text-sm",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export type PopoverSize = NonNullable<VariantProps<typeof contentVariants>["size"]>;

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverClose = PopoverPrimitive.Close;

export interface PopoverContentProps
  extends React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>,
    VariantProps<typeof contentVariants> {
  /** Show the little arrow pointer. Default: false (cleaner for menus/forms). */
  withArrow?: boolean;
}

export const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(
  (
    { className, size, withArrow = false, sideOffset = 8, align = "center", children, ...props },
    ref
  ) => (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        align={align}
        className={cn(contentVariants({ size }), className)}
        {...props}
      >
        {children}
        {withArrow && (
          <PopoverPrimitive.Arrow width={11} height={5} className="fill-white" />
        )}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
);
PopoverContent.displayName = "PopoverContent";

/* Convenience slots — mirror Dialog's shape so forms-in-popover read consistently */

export const PopoverHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col gap-0.5 mb-3", className)}
      {...props}
    />
  )
);
PopoverHeader.displayName = "PopoverHeader";

export const PopoverTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("text-sm font-semibold text-gray-900", className)}
      {...props}
    />
  )
);
PopoverTitle.displayName = "PopoverTitle";

export const PopoverDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-xs text-gray-600 leading-[18px]", className)} {...props} />
));
PopoverDescription.displayName = "PopoverDescription";

export const PopoverFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center justify-end gap-2 mt-4", className)}
      {...props}
    />
  )
);
PopoverFooter.displayName = "PopoverFooter";
