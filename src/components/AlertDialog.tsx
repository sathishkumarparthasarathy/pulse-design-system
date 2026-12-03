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

    const [typedConfirm, setTypedConfirm] = React.useState("");
    const needsConfirm = Boolean(requireConfirmText);
    const confirmMatches = !needsConfirm || typedConfirm === requireConfirmText;
    const confirmDisabled = loading || !confirmMatches;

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
              "w-[calc(100%-32px)] sm:max-w-[440px] max-h-[calc(100vh-64px)]",
              "flex flex-col overflow-hidden",
              "bg-white rounded-2xl border border-gray-100",
              // Deeper two-layer shadow for the premium lift
              "shadow-[0_24px_48px_-12px_rgba(16,24,40,0.18),0_0_0_1px_rgba(16,24,40,0.04)]",
              "focus-visible:outline-none",
              "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
              "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
              className
            )}
          >
            {illustration ? (
              <>
                {/* Illustration band — subtle indigo-leaning wash with a soft grid pattern */}
                <div className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white border-b border-gray-100">
                  {/* Faint grid backdrop, radial-masked to fade at the edges */}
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
                    <svg width="100%" height="100%" viewBox="0 0 440 180" preserveAspectRatio="none" fill="none">
                      <defs>
                        <pattern id="pulse-alert-grid" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
                          <path d="M22 0H0V22" stroke="currentColor" strokeOpacity="0.5" />
                        </pattern>
                      </defs>
                      <rect width="440" height="180" fill="url(#pulse-alert-grid)" />
                    </svg>
                  </div>
                  <div className="relative flex items-center justify-center py-6">
                    <Illustration name={illustration} size="sm" />
                  </div>
                </div>
                <div className="flex flex-col gap-1 px-6 pt-5 pr-6">
                  <DialogPrimitive.Title className="text-lg font-semibold leading-7 text-gray-900">
                    {title}
                  </DialogPrimitive.Title>
                  {description && (
                    <DialogPrimitive.Description className="text-sm text-gray-600 leading-5">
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

            {/* Footer — side-by-side on sm+, both min-w so they feel equal weight */}
            <div className="flex flex-col-reverse gap-3 px-6 pt-8 pb-6 sm:flex-row sm:justify-end">
              <DialogClose asChild>
                <Button
                  hierarchy="secondary-gray"
                  disabled={loading}
                  onClick={handleCancel}
                  className="sm:min-w-[104px]"
                >
                  {cancelLabel}
                </Button>
              </DialogClose>
              <Button
                hierarchy={confirmHierarchy}
                loading={loading}
                disabled={confirmDisabled}
                onClick={handleConfirm}
                className="sm:min-w-[104px]"
              >
                {confirmLabel}
              </Button>
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>
    );
  }
);
AlertDialog.displayName = "AlertDialog";
