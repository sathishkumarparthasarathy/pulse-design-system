import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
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
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  InfoCircle,
  Trash,
} from "@/icons";
import { cn } from "@/lib/cn";

/**
 * PULSE AlertDialog — blocks flow until the user decides.
 *
 * Built on top of Dialog with role="alertdialog". Unlike Dialog:
 *  - Non-dismissable by default: no X, no Esc, no overlay-click.
 *  - Stacked icon + title + description layout, intent-tinted icon halo.
 *  - Required confirm / cancel action pair, with loading state.
 *  - Optional type-to-confirm for destructive actions.
 *
 * Intents: info | warning | destructive | success.
 *
 * Composition:
 *   <AlertDialog
 *     open={open}
 *     onOpenChange={setOpen}
 *     intent="destructive"
 *     title="Delete project"
 *     description="This will permanently delete acme-api and all of its data."
 *     confirmLabel="Delete project"
 *     cancelLabel="Cancel"
 *     onConfirm={handleDelete}
 *     requireConfirmText="acme-api"
 *   />
 */

const intentIconStyles = cva(
  "flex h-12 w-12 items-center justify-center rounded-full ring-8 shrink-0",
  {
    variants: {
      intent: {
        info: "bg-brand-100 text-brand-600 ring-brand-50",
        warning: "bg-warning-100 text-warning-600 ring-warning-50",
        destructive: "bg-error-100 text-error-600 ring-error-50",
        success: "bg-success-100 text-success-600 ring-success-50",
      },
    },
    defaultVariants: { intent: "info" },
  }
);

export type AlertIntent = NonNullable<VariantProps<typeof intentIconStyles>["intent"]>;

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

  title: React.ReactNode;
  description?: React.ReactNode;

  confirmLabel?: string;
  cancelLabel?: string;

  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;

  /** Fires the confirm button spinner and disables the inputs. */
  loading?: boolean;

  /**
   * Require the user to type this exact string before the confirm button enables.
   * Typical for destructive confirmations: requireConfirmText="acme-api".
   */
  requireConfirmText?: string;

  /** Allow Esc / overlay-click to close. Alert dialogs default to false. */
  dismissable?: boolean;

  /** Extra content between description and footer (e.g. a single input). */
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

    // Reset typed value whenever the dialog closes.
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
              "w-[calc(100%-32px)] sm:max-w-[400px] max-h-[calc(100vh-64px)]",
              "flex flex-col",
              "bg-white rounded-xl shadow-xl border border-gray-200",
              "focus-visible:outline-none",
              "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
              "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
              className
            )}
          >
            <div className="flex flex-col gap-4 px-6 pt-6">
              <span className={cn(intentIconStyles({ intent }))} aria-hidden="true">
                <Icon className="h-6 w-6" />
              </span>
              <div className="flex flex-col gap-1">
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

            {(children || needsConfirm) && (
              <div className="flex flex-col gap-2 px-6 pt-4">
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

            <div className="flex flex-col-reverse gap-3 px-6 pt-6 pb-6 sm:flex-row sm:justify-end">
              <DialogClose asChild>
                <Button
                  hierarchy="secondary-gray"
                  disabled={loading}
                  onClick={handleCancel}
                  className="sm:min-w-[96px]"
                >
                  {cancelLabel}
                </Button>
              </DialogClose>
              <Button
                hierarchy={confirmHierarchy}
                loading={loading}
                disabled={confirmDisabled}
                onClick={handleConfirm}
                className="sm:min-w-[96px]"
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
