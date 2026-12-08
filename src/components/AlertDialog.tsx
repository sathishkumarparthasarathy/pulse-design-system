import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogPortal,
  DialogOverlay,
} from "./Dialog";
import { Button, type ButtonHierarchy } from "./Button";
import { Input } from "./Input";
import {
  FeaturedIcon,
  type FeaturedIconIntent,
  type FeaturedIconTheme,
  type FeaturedIconPattern,
} from "./FeaturedIcon";
import { Illustration, type IllustrationId } from "../illustrations";
import {
  AlertTriangle,
  CheckCircle,
  InfoCircle,
  Trash,
} from "@/icons";
import { cn } from "@/lib/cn";

/**
 * PULSE AlertDialog — blocks flow until the user decides.
 *
 * Built on Dialog with role="alertdialog". Unlike Dialog:
 *  - Non-dismissable by default (no X, no Esc, no overlay click).
 *  - Premium FeaturedIcon header (modern theme + radiating circles pattern).
 *  - Required confirm / cancel action pair, with loading state.
 *  - Optional type-to-confirm for destructive actions.
 *
 * Intents: info | warning | destructive | success.
 */

export type AlertIntent = Extract<
  FeaturedIconIntent,
  "info" | "warning" | "destructive" | "success"
>;

/** AlertDialog width — sm 400px · md 560px · lg 720px. Height grows with content. */
export type AlertDialogSize = "sm" | "md" | "lg";

const SIZE_MAX_WIDTH: Record<AlertDialogSize, string> = {
  sm: "sm:max-w-[400px]",
  md: "sm:max-w-[560px]",
  lg: "sm:max-w-[720px]",
};

/**
 * Illustration band sizing by dialog width.
 * The illustration scales WITH the dialog so md/lg don't read as hollow.
 * All sizes center the content under the illustration — the hero illustration
 * sets a centered axis the rest of the dialog follows.
 */
const SIZE_ILLUS: Record<
  AlertDialogSize,
  { illus: "sm" | "md" | "lg"; bandPy: string; contentPx: string; descMaxW: string }
> = {
  sm: { illus: "sm", bandPy: "py-5", contentPx: "px-6", descMaxW: "" },
  md: { illus: "md", bandPy: "py-6", contentPx: "px-6", descMaxW: "max-w-[420px]" },
  lg: { illus: "lg", bandPy: "py-7", contentPx: "px-6", descMaxW: "max-w-[520px]" },
};

const INTENT_ICON: Record<AlertIntent, React.ComponentType<{ className?: string }>> = {
  info: InfoCircle,
  warning: AlertTriangle,
  destructive: Trash,
  success: CheckCircle,
};

const INTENT_CONFIRM_HIERARCHY: Record<AlertIntent, ButtonHierarchy> = {
  info: "primary",
  warning: "primary",
  destructive: "destructive-primary",
  success: "primary",
};

export interface AlertDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;

  trigger?: React.ReactNode;

  intent?: AlertIntent;
  /** Override the default intent icon. */
  icon?: React.ComponentType<{ className?: string }>;
  /** FeaturedIcon treatment. Defaults to "modern". */
  iconTheme?: FeaturedIconTheme;
  /** Radiating backdrop behind the icon. Defaults to "circles". */
  iconPattern?: FeaturedIconPattern;
  /**
   * Replace the FeaturedIcon with a full illustration in a top-aligned
   * hero band. Use for high-consequence or celebratory moments where
   * the extra storytelling earns its space.
   */
  illustration?: IllustrationId;

  /**
   * Header treatment. Defaults to "icon" (FeaturedIcon, side-by-side header).
   *  - "icon"         — FeaturedIcon with concentric rings, left-anchored header.
   *                     The default for every system dialog (confirm, warn, delete).
   *  - "illustration" — Full illustration band. Earned treatment — use once per
   *                     flow, only when the picture adds meaning the title doesn't
   *                     (loan approved, onboarding complete). Pair with
   *                     `illustration=...`.
   *
   * When `illustration` is set, this is forced to "illustration".
   */
  headerStyle?: "icon" | "illustration";

  /**
   * Dialog surface + button shape.
   *  - "rounded" (default) — rounded-2xl surface, rounded-md buttons
   *  - "pill"             — rounded-3xl surface, fully pill-shaped buttons
   */
  shape?: "rounded" | "pill";

  /**
   * Action layout.
   *  - "split"  (default) — Cancel + Confirm side-by-side
   *  - "single"           — Only the Confirm button, stretched to the full card width
   *                          (the cancelLabel / onCancel are ignored). Reserve for
   *                          acknowledgement-only dialogs: "Got it", "See details".
   */
  actionsVariant?: "split" | "single";

  /**
   * CTA color tone.
   *  - "intent"       (default) — Gradient brand (brand-400 → brand-600). The
   *                               Pulse-native treatment.
   *  - "solid-brand"            — Flat brand-600, no gradient. Calmer.
   *  - "solid-dark"             — Flat near-black (gray-900). Matcha look.
   *  - "glossy-brand"           — Gradient brand with a bright inner top
   *                               highlight and a soft brand-tinted outer glow.
   *                               The "sexy" AI-landing CTA treatment that pulls
   *                               the eye without shouting.
   *  - "glossy-dark"            — Gradient dark (gray-800 → gray-900) with the
   *                               same highlight + glow treatment.
   *
   * Destructive intent always stays red regardless of `ctaTone` — the danger
   * signal must never be muted to brand or black.
   */
  ctaTone?: "intent" | "solid-brand" | "solid-dark" | "glossy-brand" | "glossy-dark";

  /** Dialog width. sm (400) confirms · md (560) short forms · lg (720) review screens. */
  size?: AlertDialogSize;

  title: React.ReactNode;
  description?: React.ReactNode;

  confirmLabel?: string;
  cancelLabel?: string;

  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;

  loading?: boolean;

  requireConfirmText?: string;

  dismissable?: boolean;

  children?: React.ReactNode;

  className?: string;
}

export const AlertDialog = React.forwardRef<HTMLDivElement, AlertDialogProps>(
  (
    {
      open,
      onOpenChange,
      defaultOpen,
      trigger,
      intent = "info",
      icon,
      iconTheme = "modern",
      iconPattern = "circles",
      illustration,
      headerStyle,
      shape = "rounded",
      actionsVariant = "split",
      ctaTone = "intent",
      size = "sm",
      title,
      description,
      confirmLabel = "Confirm",
      cancelLabel = "Cancel",
      onConfirm,
      onCancel,
      loading = false,
      requireConfirmText,
      dismissable = false,
      children,
      className,
    },
    ref
  ) => {
    const Icon = icon ?? INTENT_ICON[intent];
    const confirmHierarchy = INTENT_CONFIRM_HIERARCHY[intent];

    // Resolve the effective header style — `illustration` takes precedence,
    // then explicit `headerStyle`, then default to the FeaturedIcon header.
    const effectiveHeader: "icon" | "illustration" = illustration
      ? "illustration"
      : (headerStyle ?? "icon");

    const isPill = shape === "pill";
    const buttonShapeClass = isPill ? "!rounded-full" : "";
    const surfaceRadius = isPill ? "rounded-3xl" : "rounded-2xl";

    // CTA tone override — swaps the primary's default gradient for a solid or
    // glossy treatment. Glossy adds an inset top highlight + a soft colored
    // outer glow, and a 200ms transform lift on hover.
    // Destructive intent is exempt — the danger signal must stay red.
    const solidCtaClass = (() => {
      if (intent === "destructive" || ctaTone === "intent") return "";
      if (ctaTone === "solid-brand") {
        return "!bg-none !bg-brand-600 !border-brand-600 hover:!bg-brand-700 hover:!border-brand-700";
      }
      if (ctaTone === "solid-dark") {
        return "!bg-none !bg-gray-900 !text-white !border-gray-900 hover:!bg-gray-800 hover:!border-gray-800 focus:!shadow-ring-gray";
      }
      if (ctaTone === "glossy-brand") {
        // gradient brand + inner top highlight + brand-tinted outer glow + lift
        return [
          "!bg-gradient-to-b !from-brand-500 !to-brand-700 !border-brand-700 !text-white",
          "hover:!from-brand-600 hover:!to-brand-800",
          "!shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_1px_2px_rgba(16,24,40,0.12),0_10px_28px_-6px_rgba(234,88,12,0.45)]",
          "hover:!shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2px_4px_rgba(16,24,40,0.12),0_14px_36px_-6px_rgba(234,88,12,0.55)]",
          "!transition-all !duration-200 motion-safe:hover:-translate-y-0.5",
        ].join(" ");
      }
      // glossy-dark
      return [
        "!bg-gradient-to-b !from-gray-700 !to-gray-900 !border-gray-900 !text-white",
        "hover:!from-gray-800 hover:!to-gray-950",
        "!shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(16,24,40,0.12),0_10px_28px_-6px_rgba(16,24,40,0.55)]",
        "hover:!shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_4px_rgba(16,24,40,0.14),0_14px_36px_-6px_rgba(16,24,40,0.65)]",
        "!transition-all !duration-200 motion-safe:hover:-translate-y-0.5",
      ].join(" ");
    })();

    const [typedConfirm, setTypedConfirm] = React.useState("");
    const needsConfirm = Boolean(requireConfirmText);
    const confirmMatches = !needsConfirm || typedConfirm === requireConfirmText;
    const confirmDisabled = loading || !confirmMatches;

    // Autofocus behavior:
    //  - destructive  → Cancel (safety: the risky action shouldn't be a stray Enter away)
    //  - type-to-confirm → neither, the input takes autoFocus
    //  - everything else → Confirm (the user came here to say yes)
    const confirmRef = React.useRef<HTMLButtonElement>(null);
    const cancelRef = React.useRef<HTMLButtonElement>(null);
    const handleOpenAutoFocus = (e: Event) => {
      if (needsConfirm) return; // let the confirm-text input autoFocus
      e.preventDefault();
      if (intent === "destructive") cancelRef.current?.focus();
      else confirmRef.current?.focus();
    };

    React.useEffect(() => {
      if (open === false) setTypedConfirm("");
    }, [open]);

    const handleConfirm = async () => {
      if (confirmDisabled) return;
      await onConfirm?.();
    };

    const handleCancel = () => {
      onCancel?.();
      onOpenChange?.(false);
    };

    return (
      <Dialog open={open} onOpenChange={onOpenChange} defaultOpen={defaultOpen}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogPortal>
          <DialogOverlay />
          <DialogPrimitive.Content
            ref={ref}
            role="alertdialog"
            onOpenAutoFocus={handleOpenAutoFocus}
            onEscapeKeyDown={(e) => {
              if (!dismissable) e.preventDefault();
            }}
            onPointerDownOutside={(e) => {
              if (!dismissable) e.preventDefault();
            }}
            onInteractOutside={(e) => {
              if (!dismissable) e.preventDefault();
            }}
            className={cn(
              "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
              "w-[calc(100%-32px)] max-h-[calc(100vh-32px)]",
              SIZE_MAX_WIDTH[size],
              "flex flex-col overflow-hidden",
              "bg-white border border-gray-100",
              surfaceRadius,
              // Deeper two-layer shadow for the premium lift
              "shadow-[0_24px_48px_-12px_rgba(16,24,40,0.18),0_0_0_1px_rgba(16,24,40,0.04)]",
              "focus-visible:outline-none",
              "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
              "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
              className
            )}
          >
            {effectiveHeader === "illustration" && illustration ? (
              <>
                {/* Illustration band — subtle indigo-leaning wash with a soft grid pattern.
                    Illustration scales with dialog size so md/lg don't read as hollow. */}
                <div className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white border-b border-gray-100">
                  <div
                    className="pointer-events-none absolute inset-0 text-gray-200"
                    style={{
                      WebkitMaskImage:
                        "radial-gradient(circle at center, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 70%)",
                      maskImage:
                        "radial-gradient(circle at center, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 70%)",
                    }}
                    aria-hidden="true"
                  >
                    <svg width="100%" height="100%" viewBox="0 0 720 260" preserveAspectRatio="none" fill="none">
                      <defs>
                        <pattern id="pulse-alert-grid" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
                          <path d="M22 0H0V22" stroke="currentColor" strokeOpacity="0.5" />
                        </pattern>
                      </defs>
                      <rect width="720" height="260" fill="url(#pulse-alert-grid)" />
                    </svg>
                  </div>
                  <div className={cn("relative flex items-center justify-center", SIZE_ILLUS[size].bandPy)}>
                    <Illustration name={illustration} size={SIZE_ILLUS[size].illus} />
                  </div>
                </div>
                <div className={cn("flex flex-col gap-1 pt-5 items-center text-center", SIZE_ILLUS[size].contentPx)}>
                  <DialogPrimitive.Title className="text-lg font-semibold leading-7 text-gray-900">
                    {title}
                  </DialogPrimitive.Title>
                  {description && (
                    <DialogPrimitive.Description className={cn("text-sm text-gray-600 leading-5", SIZE_ILLUS[size].descMaxW)}>
                      {description}
                    </DialogPrimitive.Description>
                  )}
                </div>
              </>
            ) : (
              /* FeaturedIcon header — icon left, title/description right */
              <div className="flex gap-4 px-6 pt-6 pr-6">
                <FeaturedIcon
                  icon={Icon}
                  intent={intent}
                  theme={iconTheme}
                  pattern={iconPattern}
                  size="md"
                />
                <div className="flex flex-col gap-1 pt-1 min-w-0 flex-1">
                  <DialogPrimitive.Title className="text-lg font-semibold leading-7 text-gray-900">
                    {title}
                  </DialogPrimitive.Title>
                  {description && (
                    <DialogPrimitive.Description className="text-sm text-gray-600 leading-5">
                      {description}
                    </DialogPrimitive.Description>
                  )}
                </div>
              </div>
            )}

            {(children || needsConfirm) && (
              <div className="flex flex-col gap-3 px-6 pt-5">
                {children}
                {needsConfirm && (
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="alert-confirm-input" className="text-sm text-gray-700">
                      To confirm, type{" "}
                      <span className="font-mono font-semibold text-gray-900">
                        {requireConfirmText}
                      </span>{" "}
                      below.
                    </label>
                    <Input
                      id="alert-confirm-input"
                      value={typedConfirm}
                      onChange={(e) => setTypedConfirm(e.target.value)}
                      disabled={loading}
                      autoComplete="off"
                      autoFocus
                    />
                  </div>
                )}
              </div>
            )}

            {/* Footer — side-by-side on sm+, both min-w so they feel equal weight.
                Illustrated dialogs center the actions to match the centered header. */}
            {actionsVariant === "single" ? (
              /* Single CTA · stretched edge-to-edge inside the card */
              <div className="flex flex-col px-6 pt-8 pb-6">
                <Button
                  ref={confirmRef}
                  hierarchy={confirmHierarchy}
                  loading={loading}
                  disabled={confirmDisabled}
                  onClick={handleConfirm}
                  fullWidth
                  className={cn(buttonShapeClass, solidCtaClass)}
                >
                  {confirmLabel}
                </Button>
              </div>
            ) : (
              <div
                className={cn(
                  "flex flex-col-reverse gap-3 px-6 pt-8 pb-6 sm:flex-row",
                  // Icon header: compact buttons right-aligned.
                  // Illustration header: each button flex-1 so the pair spans the
                  // card width with equal weight — no hollow padding.
                  effectiveHeader === "icon" ? "sm:justify-end" : "sm:items-stretch"
                )}
              >
                <DialogClose asChild>
                  <Button
                    ref={cancelRef}
                    hierarchy="secondary-gray"
                    disabled={loading}
                    onClick={handleCancel}
                    className={cn(
                      effectiveHeader === "icon" ? "sm:min-w-[104px]" : "sm:flex-1",
                      buttonShapeClass,
                    )}
                  >
                    {cancelLabel}
                  </Button>
                </DialogClose>
                <Button
                  ref={confirmRef}
                  hierarchy={confirmHierarchy}
                  loading={loading}
                  disabled={confirmDisabled}
                  onClick={handleConfirm}
                  className={cn(
                    effectiveHeader === "icon" ? "sm:min-w-[104px]" : "sm:flex-1",
                    buttonShapeClass,
                    solidCtaClass,
                  )}
                >
                  {confirmLabel}
                </Button>
              </div>
            )}
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>
    );
  }
);
AlertDialog.displayName = "AlertDialog";
