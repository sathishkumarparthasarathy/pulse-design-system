import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "@/icons";
import { cn } from "@/lib/cn";

/**
 * PULSE Dialog — Radix-backed modal.
 *
 * Composition:
 *   <Dialog>
 *     <DialogTrigger>Open</DialogTrigger>
 *     <DialogContent size="md">
 *       <DialogHeader>
 *         <DialogTitle>…</DialogTitle>
 *         <DialogDescription>…</DialogDescription>
 *       </DialogHeader>
 *       <DialogBody>…</DialogBody>
 *       <DialogFooter>
 *         <DialogClose asChild><Button hierarchy="secondary-gray">Cancel</Button></DialogClose>
 *         <Button hierarchy="primary">Save</Button>
 *       </DialogFooter>
 *     </DialogContent>
 *   </Dialog>
 *
 * Signatures:
 *   - Always-visible top-right close (X)
 *   - 16px focus-trap outline, Esc + overlay-click to dismiss
 *   - Scroll stays in DialogBody, header & footer stay visible
 *   - Destructive variant turns title red for delete/irreversible confirmations
 */

const overlayVariants = cva(
  [
    "fixed inset-0 z-50 bg-gray-900/70 backdrop-blur-[2px]",
    "data-[state=open]:animate-in data-[state=open]:fade-in-0",
    "data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
  ].join(" ")
);

const contentVariants = cva(
  [
    "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
    "w-[calc(100%-32px)] max-h-[calc(100vh-64px)]",
    "flex flex-col",
    "bg-white rounded-xl shadow-xl border border-gray-200",
    "focus-visible:outline-none",
    "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
    "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "sm:max-w-[400px]",
        md: "sm:max-w-[480px]",
        lg: "sm:max-w-[600px]",
        xl: "sm:max-w-[720px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export type DialogSize = NonNullable<VariantProps<typeof contentVariants>["size"]>;

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogPortal = DialogPrimitive.Portal;

export const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay ref={ref} className={cn(overlayVariants(), className)} {...props} />
));
DialogOverlay.displayName = "DialogOverlay";

export interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    VariantProps<typeof contentVariants> {
  /** Hide the top-right close button. Default: false (X is always shown). */
  hideClose?: boolean;
}

export const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, size, hideClose = false, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(contentVariants({ size }), className)}
      {...props}
    >
      {children}
      {!hideClose && (
        <DialogPrimitive.Close
          aria-label="Close"
          className={cn(
            "absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-md",
            "text-gray-500 hover:bg-gray-100 hover:text-gray-700",
            "focus-visible:outline-none focus:shadow-ring-gray",
            "transition-colors"
          )}
        >
          <X className="h-5 w-5" />
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </DialogPortal>
));
DialogContent.displayName = "DialogContent";

export const DialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col gap-1 px-6 pt-6 pb-4 pr-14", className)}
      {...props}
    />
  )
);
DialogHeader.displayName = "DialogHeader";

const titleVariants = cva("text-lg font-semibold leading-7", {
  variants: {
    tone: {
      default: "text-gray-900",
      destructive: "text-error-700",
    },
  },
  defaultVariants: { tone: "default" },
});

export interface DialogTitleProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>,
    VariantProps<typeof titleVariants> {}

export const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  DialogTitleProps
>(({ className, tone, ...props }, ref) => (
  <DialogPrimitive.Title ref={ref} className={cn(titleVariants({ tone }), className)} {...props} />
));
DialogTitle.displayName = "DialogTitle";

export const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-gray-600 leading-5", className)}
    {...props}
  />
));
DialogDescription.displayName = "DialogDescription";

export const DialogBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex-1 overflow-y-auto px-6 py-2 text-sm text-gray-700", className)}
      {...props}
    />
  )
);
DialogBody.displayName = "DialogBody";

export const DialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col-reverse gap-3 px-6 pt-4 pb-6",
        "sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
);
DialogFooter.displayName = "DialogFooter";
