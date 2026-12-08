import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "@/icons";
import { cn } from "@/lib/cn";
import { FeaturedIcon, type FeaturedIconIntent, type FeaturedIconTheme } from "./FeaturedIcon";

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

/**
 * Where the focus goes when the dialog opens.
 *  - "primary"  — (default) the rightmost / last button in DialogFooter.
 *                 For form and confirm dialogs this is Save / Continue /
 *                 Submit, so Enter immediately commits the action.
 *  - "cancel"   — the first button in DialogFooter. The destructive-safe
 *                 default — Enter cancels instead of confirming. Use this
 *                 (or the `destructive` dialog intent, once it lands) for
 *                 any dialog where accidental Enter is worse than an extra
 *                 keystroke.
 *  - "close"    — the top-right X.
 *  - ref        — a React ref pointing at the element to focus. Use when
 *                 the "right" first stop is a body field (search input,
 *                 first form control) rather than a footer action.
 *  - false      — let Radix choose (first focusable child — usually the
 *                 X when present, else the first body control).
 */
export type DialogInitialFocus =
  | "primary"
  | "cancel"
  | "close"
  | React.RefObject<HTMLElement>
  | false;

export type DialogIntent = "default" | "destructive";

/**
 * Internal context that cascades the Dialog's `intent` down to Title / Header /
 * Footer, so consumers can set destructive intent once and have the title tone,
 * icon intent, initial focus and (for sanity-checking) the expected footer
 * hierarchy fall into place automatically.
 */
const DialogIntentContext = React.createContext<DialogIntent>("default");

/**
 * Composition context — DialogContent inspects its children and tells
 * DialogHeader / DialogFooter what's actually in the tree, so each piece
 * can adjust its vertical rhythm when a slot is missing. Keeps a
 * title-and-buttons dialog from looking cramped and a title-only header
 * from reading top-heavy.
 */
const DialogCompositionContext = React.createContext<{ hasBody: boolean }>({ hasBody: true });

function childHasDisplayName(child: React.ReactNode, name: string): boolean {
  if (!React.isValidElement(child)) return false;
  const type = child.type as { displayName?: string } | null;
  return type?.displayName === name;
}

export interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    VariantProps<typeof contentVariants> {
  /** Hide the top-right close button. Default: false (X is always shown). */
  hideClose?: boolean;
  /**
   * Where focus lands when the dialog opens. Default depends on `intent`:
   *  - intent "default"      → "primary" (last footer button; Enter commits)
   *  - intent "destructive"  → "cancel"  (first footer button; Enter cancels)
   * Pass explicitly to override. See `DialogInitialFocus`.
   */
  initialFocus?: DialogInitialFocus;
  /**
   * Dialog intent. Cascades to Title (red tone), Header (destructive iconIntent
   * when not explicitly passed), initial focus (defaults to "cancel"), and a
   * dev-time warning if the footer's primary CTA isn't destructive.
   *
   * Use for delete / revoke / remove / "cannot be undone" moments. For routine
   * confirms, forms, and read-first dialogs, leave as "default".
   */
  intent?: DialogIntent;
  /**
   * Block dismissal via overlay click and Esc key. The top-right X still
   * closes the dialog — it's an explicit user action. Use when the user has
   * unsaved input that would be lost on accidental dismiss: track your own
   * dirty state and flip this when the form becomes dirty.
   */
  preventClose?: boolean;
  /**
   * Called when a dismissal (overlay click or Esc) was blocked by
   * `preventClose`. Use to flash a "You have unsaved changes" toast or
   * animate the dialog surface.
   */
  onClosePrevented?: () => void;
  /**
   * The dialog is in the middle of an async commit (saving, submitting,
   * deleting). When true:
   *   - Dismissal via overlay click and Esc is blocked (preventClose is
   *     forced on). The user can't Esc-dismiss mid-POST.
   *   - `aria-busy="true"` is applied for assistive tech.
   *   - A thin brand-orange indeterminate progress bar runs along the top
   *     edge of the dialog. Orange here is on-system: it's communicating
   *     direction / data, not owning the commit moment.
   * You still wire your primary Button's `loading` prop yourself — the
   * Dialog handles the dialog-level concerns, the Button handles its own.
   */
  isSubmitting?: boolean;
}

function resolveInitialFocus(
  root: HTMLElement | null,
  mode: DialogInitialFocus
): HTMLElement | null {
  if (!root || mode === false) return null;
  if (typeof mode === "object" && "current" in mode) return mode.current ?? null;
  if (mode === "close") {
    return root.querySelector<HTMLElement>('[data-dialog-close="x"]');
  }
  const footer = root.querySelector<HTMLElement>("[data-dialog-footer]");
  if (!footer) return null;
  const buttons = Array.from(
    footer.querySelectorAll<HTMLButtonElement>("button:not([disabled])")
  );
  if (buttons.length === 0) return null;
  if (mode === "cancel") return buttons[0] ?? null;
  // mode === "primary"
  return buttons[buttons.length - 1] ?? null;
}

export const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({
  className, size, hideClose = false, intent = "default", initialFocus,
  preventClose = false, onClosePrevented, isSubmitting = false,
  children,
  onOpenAutoFocus, onInteractOutside, onEscapeKeyDown,
  ...props
}, ref) => {
  // isSubmitting forces preventClose on — Esc / overlay click stop working
  // until the submit resolves. The X also disappears to match.
  const effectivePreventClose = preventClose || isSubmitting;
  const innerRef = React.useRef<HTMLDivElement>(null);
  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      innerRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    },
    [ref]
  );
  const resolvedInitialFocus: DialogInitialFocus =
    initialFocus !== undefined ? initialFocus : intent === "destructive" ? "cancel" : "primary";

  // Dev warning: destructive intent without a destructive footer CTA is almost
  // always a mistake. Fires after render once per open so consumers see it in
  // console but production bundles stay quiet.
  React.useEffect(() => {
    if (intent !== "destructive" || process.env.NODE_ENV === "production") return;
    const root = innerRef.current;
    const footer = root?.querySelector("[data-dialog-footer]");
    const primary = footer?.querySelector("button:last-of-type");
    const looksDestructive = primary?.className.includes("bg-error");
    if (footer && primary && !looksDestructive) {
      // eslint-disable-next-line no-console
      console.warn(
        "[Pulse Dialog] intent=\"destructive\" but the footer's primary CTA does not look destructive. Use <Button hierarchy=\"destructive-primary\">…</Button>."
      );
    }
  }, [intent]);

  const hasBody = React.Children.toArray(children).some((c) =>
    childHasDisplayName(c, "DialogBody")
  );

  return (
    <DialogIntentContext.Provider value={intent}>
     <DialogCompositionContext.Provider value={{ hasBody }}>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          ref={setRefs}
          className={cn(contentVariants({ size }), className)}
          onOpenAutoFocus={(event) => {
            // Consumer-passed handler runs first; if it preventDefaults we stop here.
            onOpenAutoFocus?.(event);
            if (event.defaultPrevented || resolvedInitialFocus === false) return;
            const target = resolveInitialFocus(innerRef.current, resolvedInitialFocus);
            if (target) {
              event.preventDefault();
              // Next microtask so Radix's own focus management (which runs on this
              // event) doesn't overwrite ours.
              queueMicrotask(() => target.focus());
            }
          }}
          onInteractOutside={(event) => {
            onInteractOutside?.(event);
            if (event.defaultPrevented) return;
            if (effectivePreventClose) {
              event.preventDefault();
              onClosePrevented?.();
            }
          }}
          onEscapeKeyDown={(event) => {
            onEscapeKeyDown?.(event);
            if (event.defaultPrevented) return;
            if (effectivePreventClose) {
              event.preventDefault();
              onClosePrevented?.();
            }
          }}
          aria-busy={isSubmitting || undefined}
          {...props}
        >
          {isSubmitting && (
            <div
              aria-hidden
              className="absolute left-0 top-0 h-[2px] w-full overflow-hidden rounded-t-xl"
            >
              <div className="pulse-dialog-progress h-full bg-brand-600" />
            </div>
          )}
          {children}
          {!hideClose && !isSubmitting && (
            <DialogPrimitive.Close
              aria-label="Close"
              data-dialog-close="x"
              className={cn(
                "absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-md",
                "text-gray-500 hover:bg-gray-100 hover:text-gray-700",
                "focus-visible:outline-none focus-visible:shadow-ring-gray",
                "transition-colors"
              )}
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
     </DialogCompositionContext.Provider>
    </DialogIntentContext.Provider>
  );
});
DialogContent.displayName = "DialogContent";

export interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Optional icon shown above the title in a vertical-stacked layout.
   * Use for status moments (post-action confirmations, info prompts) and
   * details dialogs that want a scannable glyph. Omit for plain form
   * dialogs where the title alone carries the scent.
   */
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /** Intent coloring for the icon. Defaults to "gray" (neutral). */
  iconIntent?: FeaturedIconIntent;
  /**
   * Visual treatment for the icon. Defaults to "outline" (thin tonal border,
   * no fill) — the quietest treatment, matched to the Dialog's role as a
   * container rather than an intent-tagged alert. Pass `"light"` for a
   * tinted-fill moment, or `"modern"` for the premium nested-rings look.
   */
  iconTheme?: FeaturedIconTheme;
}

export const DialogHeader = React.forwardRef<HTMLDivElement, DialogHeaderProps>(
  ({ className, icon: Icon, iconIntent, iconTheme = "outline", children, ...props }, ref) => {
    const dialogIntent = React.useContext(DialogIntentContext);
    const { hasBody } = React.useContext(DialogCompositionContext);
    // When Dialog intent is destructive and the consumer hasn't set an
    // explicit iconIntent, default the icon to destructive too so the header
    // reads as one coherent signal.
    const resolvedIconIntent: FeaturedIconIntent =
      iconIntent ?? (dialogIntent === "destructive" ? "destructive" : "gray");
    const hasDescription = React.Children.toArray(children).some((c) =>
      childHasDisplayName(c, "DialogDescription")
    );
    // Icon → title gap tightens when there's no description, so the title
    // doesn't float below a lonely icon. 16 → 12.
    const iconMb = hasDescription ? "mb-4" : "mb-3";
    // Header → next-slot padding grows when there's no DialogBody, so a
    // title-and-buttons dialog doesn't read cramped. 16 → 20.
    const headerPb = hasBody ? "pb-4" : "pb-5";
    return (
      <div
        ref={ref}
        className={cn("flex flex-col gap-1 px-6 pt-6 pr-14", headerPb, className)}
        {...props}
      >
        {Icon && (
          <div className={iconMb}>
            <FeaturedIcon icon={Icon} intent={resolvedIconIntent} theme={iconTheme} size="md" />
          </div>
        )}
        {children}
      </div>
    );
  }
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
>(({ className, tone, ...props }, ref) => {
  const dialogIntent = React.useContext(DialogIntentContext);
  // Inherit destructive tone from Dialog intent unless the consumer sets tone
  // explicitly. Keeps the title in sync with the Dialog's signal.
  const resolvedTone = tone ?? (dialogIntent === "destructive" ? "destructive" : "default");
  return (
    <DialogPrimitive.Title
      ref={ref}
      className={cn(titleVariants({ tone: resolvedTone }), className)}
      {...props}
    />
  );
});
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
  ({ className, ...props }, ref) => {
    const { hasBody } = React.useContext(DialogCompositionContext);
    // Footer → previous-slot padding grows when there's no body (16 → 20),
    // paired with DialogHeader's matching bump. Net gap between title and
    // buttons goes from 32 to 40 — enough breathing room for a title-and-
    // buttons dialog without introducing a distinct "compact" variant.
    const footerPt = hasBody ? "pt-4" : "pt-5";
    return (
      <div
        ref={ref}
        data-dialog-footer=""
        className={cn(
          "flex flex-col-reverse gap-3 px-6 pb-6",
          footerPt,
          "sm:flex-row sm:justify-end",
          className
        )}
        {...props}
      />
    );
  }
);
DialogFooter.displayName = "DialogFooter";
