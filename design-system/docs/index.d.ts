/**
 * PULSE Design System — component API.
 *
 * Mirrors the exported surface of `src/components/index.ts` in
 * sathishkumarparthasarathy/pulse-design-system at main@f7f496d.
 * Documentation, not a type-check target.
 */

import * as React from "react";

/* ─── Button ──────────────────────────────────────────────────────── */

export type ButtonHierarchy =
  /** gray-900 solid — the default commit action in product UI. */
  | "primary"
  /** Brand gradient. Marketing surfaces only. */
  | "primary-brand"
  /** Flat brand-600. Marketing surfaces only. */
  | "primary-brand-solid"
  /** Glossy three-stop brand gradient, 26px pill. Marketing hero, one per screen. */
  | "primary-hero"
  | "secondary-navy"
  | "secondary-gray"
  | "secondary-color"
  | "tertiary-gray"
  | "tertiary-color"
  | "link-gray"
  | "link-color"
  | "destructive-primary"
  | "destructive-secondary"
  | "destructive-tertiary";

export type ButtonSize = "sm" | "md" | "lg" | "xl" | "2xl";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Commitment level. Default: "primary". */
  hierarchy?: ButtonHierarchy;
  /** Heights 36 / 40 / 44 / 48 / 60px. Default: "md". */
  size?: ButtonSize;
  /** Square button with no label — supply an aria-label. */
  iconOnly?: boolean;
  fullWidth?: boolean;
  /** Render through Radix Slot onto the single child element. */
  asChild?: boolean;
  /** Replaces the leading slot with a spinner and disables the button. */
  loading?: boolean;
  /** Icon element; sized to 20px by the button. */
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}
export declare const Button: React.ForwardRefExoticComponent<
  ButtonProps & React.RefAttributes<HTMLButtonElement>
>;
/** The raw cva recipe, for composing the same look onto another element. */
export declare const buttonVariants: (opts?: {
  hierarchy?: ButtonHierarchy;
  size?: ButtonSize;
  iconOnly?: boolean;
  fullWidth?: boolean;
  className?: string;
}) => string;

/* ─── Input, Label, HelperText, Field ─────────────────────────────── */

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Heights 36 / 40 / 44px. Default: "md". */
  size?: "sm" | "md" | "lg";
  /** Switches the border and focus ring to the error intent. */
  invalid?: boolean;
  /** Icon element, positioned and sized to 20px. Mutually exclusive with the addons. */
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  /** Text chip on the left, e.g. "https://" or "$". Takes precedence over the icons. */
  leadingAddon?: React.ReactNode;
  trailingAddon?: React.ReactNode;
}
export declare const Input: React.ForwardRefExoticComponent<
  InputProps & React.RefAttributes<HTMLInputElement>
>;

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /** Appends a brand-600 asterisk. */
  required?: boolean;
  /** Adds a HelpCircle whose title attribute carries this text. */
  hint?: string;
}
export declare const Label: React.ForwardRefExoticComponent<
  LabelProps & React.RefAttributes<HTMLLabelElement>
>;

export interface HelperTextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  /** Switches to error-600 and prefixes an AlertCircle. */
  invalid?: boolean;
}
export declare const HelperText: React.ForwardRefExoticComponent<
  HelperTextProps & React.RefAttributes<HTMLParagraphElement>
>;

export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  required?: boolean;
  hint?: string;
  /** Shown as neutral helper text. */
  helper?: string;
  /** Shown instead of `helper`, as invalid helper text. */
  error?: string;
  htmlFor?: string;
}
export declare const Field: React.ForwardRefExoticComponent<
  FieldProps & React.RefAttributes<HTMLDivElement>
>;

/* ─── Card ────────────────────────────────────────────────────────── */

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Default: "xs". */
  elevation?: "flat" | "xs" | "sm" | "md" | "lg";
  /** Default: "xl" (12px). */
  radius?: "md" | "lg" | "xl" | "2xl";
  /** Adds a pointer cursor and a motion-safe hover lift. */
  interactive?: boolean;
  /** Where the hover lift lands. Ignored unless `interactive`. Default: "md". */
  hoverElevation?: "sm" | "md" | "lg" | "xl" | "glow-brand";
  /** Sunken state — inner shadow and a gray-50 ground. For toggles and drag wells. */
  pressed?: boolean;
}
export declare const Card: React.ForwardRefExoticComponent<
  CardProps & React.RefAttributes<HTMLDivElement>
>;
/** px-6 py-5, bottom hairline. */
export declare const CardHeader: React.ForwardRefExoticComponent<
  React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>
>;
/** Renders an <h3> at text-lg semibold. */
export declare const CardTitle: React.ForwardRefExoticComponent<
  React.HTMLAttributes<HTMLHeadingElement> & React.RefAttributes<HTMLHeadingElement>
>;
export declare const CardDescription: React.ForwardRefExoticComponent<
  React.HTMLAttributes<HTMLParagraphElement> & React.RefAttributes<HTMLParagraphElement>
>;
/** px-6 py-5. */
export declare const CardContent: React.ForwardRefExoticComponent<
  React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>
>;
/** px-6 py-4, top hairline, gray-50 ground. */
export declare const CardFooter: React.ForwardRefExoticComponent<
  React.HTMLAttributes<HTMLDivElement> & React.RefAttributes<HTMLDivElement>
>;

/* ─── Tooltip ─────────────────────────────────────────────────────── */

export type TooltipVariant = "dark" | "light";
export type TooltipSize = "sm" | "md" | "lg";

export interface TooltipContentProps {
  /** Default: "dark". */
  variant?: TooltipVariant;
  /** Default: "md". */
  size?: TooltipSize;
  /** Default: true. */
  arrow?: boolean;
  /** Default: 8. */
  sideOffset?: number;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  className?: string;
  children?: React.ReactNode;
}

export interface TooltipProps extends Omit<TooltipContentProps, "children"> {
  /** The trigger, rendered via Radix asChild — one element that forwards a ref. */
  children: React.ReactNode;
  /** The body. Falsy renders the trigger with no tooltip at all. */
  content?: React.ReactNode;
  /** Default: 200. */
  delayDuration?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}
export declare const Tooltip: (props: TooltipProps) => JSX.Element;

export interface TooltipRichProps extends Omit<TooltipProps, "content" | "size"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Keyboard chips at the top right, e.g. ["⌘", "S"]. */
  shortcut?: React.ReactNode[];
}
export declare const TooltipRich: (props: TooltipRichProps) => JSX.Element;

/** Required once near the root of the app. */
export declare const TooltipProvider: React.FC<{
  delayDuration?: number;
  skipDelayDuration?: number;
  children?: React.ReactNode;
}>;
export declare const TooltipRoot: React.FC<any>;
export declare const TooltipTrigger: React.FC<any>;
export declare const TooltipContent: React.ForwardRefExoticComponent<any>;
export declare const TooltipArrow: React.FC<any>;

/* ─── Icons ───────────────────────────────────────────────────────── */

export type IconName = keyof typeof icons;

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number | string;
}
/** Data-driven icon rendering. Prefer a direct named import for static use. */
export declare const Icon: React.ForwardRefExoticComponent<
  IconProps & React.RefAttributes<SVGSVGElement>
>;
/** Name-to-component registry of the 54 semantic aliases. */
export declare const icons: Record<string, React.FC<React.SVGProps<SVGSVGElement>>>;

/** Full-colour OAuth marks. Not currentColor — never recoloured. */
export declare const GoogleColor: React.FC<React.SVGProps<SVGSVGElement>>;
export declare const AppleColor: React.FC<React.SVGProps<SVGSVGElement>>;
export declare const GitHubColor: React.FC<React.SVGProps<SVGSVGElement>>;
export declare const XColor: React.FC<React.SVGProps<SVGSVGElement>>;
export declare const FacebookColor: React.FC<React.SVGProps<SVGSVGElement>>;
export declare const MicrosoftColor: React.FC<React.SVGProps<SVGSVGElement>>;
export declare const LinkedInColor: React.FC<React.SVGProps<SVGSVGElement>>;

/* ─── Popover ─────────────────────────────────────────────────────── */

export type PopoverSize = "sm" | "md" | "lg";

export interface PopoverContentProps {
  /** Widths 224 / 288 / 320px. Default: "md". */
  size?: PopoverSize;
  /** Show the arrow pointer. Default: false. */
  withArrow?: boolean;
  /** Default: 8. */
  sideOffset?: number;
  side?: "top" | "right" | "bottom" | "left";
  /** Default: "center". */
  align?: "start" | "center" | "end";
  className?: string;
  children?: React.ReactNode;
}

export declare const Popover: React.FC<any>;
export declare const PopoverTrigger: React.FC<any>;
export declare const PopoverAnchor: React.FC<any>;
export declare const PopoverClose: React.FC<any>;
export declare const PopoverContent: React.ForwardRefExoticComponent<any>;
export declare const PopoverHeader: React.ForwardRefExoticComponent<any>;
export declare const PopoverTitle: React.ForwardRefExoticComponent<any>;
export declare const PopoverDescription: React.ForwardRefExoticComponent<any>;
export declare const PopoverFooter: React.ForwardRefExoticComponent<any>;

/* ─── Dialog ──────────────────────────────────────────────────────── */

export type DialogSize = "sm" | "md" | "lg" | "xl";
export type DialogIntent = "default" | "destructive";

/**
 * Where focus lands when the dialog opens.
 *  - "primary" — last footer button; Enter commits. Default for intent "default".
 *  - "cancel"  — first footer button; Enter backs out. Default for "destructive".
 *  - "close"   — the top-right X.
 *  - a ref     — focus a body field instead.
 *  - false     — let Radix choose.
 */
export type DialogInitialFocus =
  | "primary" | "cancel" | "close"
  | React.RefObject<HTMLElement>
  | false;

export interface DialogContentProps {
  /** Max widths 400 / 480 / 600 / 720px. Default: "md". */
  size?: DialogSize;
  /**
   * "destructive" turns the title red, defaults the header icon to the error
   * intent, and moves initial focus to Cancel. Pair with destructive-primary.
   */
  intent?: DialogIntent;
  /** Hide the top-right close button. Default: false. */
  hideClose?: boolean;
  initialFocus?: DialogInitialFocus;
  /** Block Esc and overlay dismissal. The X still closes. Set once the form is dirty. */
  preventClose?: boolean;
  /** Fired when a dismissal was blocked by `preventClose`. */
  onClosePrevented?: () => void;
  /** Async commit in flight — blocks dismissal, sets aria-busy, runs a top progress bar. */
  isSubmitting?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional glyph above the title, for status moments. Omit on plain forms. */
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  /** Intent colouring for the icon. Default: "gray". */
  iconIntent?: string;
  /** Icon treatment. Default: "outline". Also "light" and "modern". */
  iconTheme?: string;
}

export interface DialogTitleProps {
  /** Default inherits the Dialog's intent. */
  tone?: "default" | "destructive";
  className?: string;
  children?: React.ReactNode;
}

export declare const Dialog: React.FC<any>;
export declare const DialogTrigger: React.FC<any>;
export declare const DialogClose: React.FC<any>;
export declare const DialogPortal: React.FC<any>;
export declare const DialogOverlay: React.ForwardRefExoticComponent<any>;
export declare const DialogContent: React.ForwardRefExoticComponent<any>;
export declare const DialogHeader: React.ForwardRefExoticComponent<any>;
export declare const DialogTitle: React.ForwardRefExoticComponent<any>;
export declare const DialogDescription: React.ForwardRefExoticComponent<any>;
/** The only part that scrolls. Header and footer stay put. */
export declare const DialogBody: React.ForwardRefExoticComponent<any>;
export declare const DialogFooter: React.ForwardRefExoticComponent<any>;

/* ─── Toast ───────────────────────────────────────────────────────── */

export type ToastIntent = "info" | "success" | "warning" | "error" | "neutral";
export type ToastLayout = "compact" | "full";

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Drives the leading icon and its colour. "neutral" hides the icon. Default: "info". */
  intent?: ToastIntent;
  /** Bold leading phrase — "Approved." */
  subject?: React.ReactNode;
  /** The rest of the message, in gray-600. */
  message?: React.ReactNode;
  /** "compact" hugs content up to 560px (default); "full" fills its container. */
  layout?: ToastLayout;
  /** "loading" shows a spinner and hides close; "busy" disables the action. */
  state?: "default" | "loading" | "busy";
  /** Allow two lines and top-align the icon. */
  wrap?: boolean;
  /** `×N` pill for deduped toasts. */
  count?: number;
  /** Divider-separated action on the right. */
  action?: React.ReactNode;
  /** "text" (default) or "primary", which inlines a real Button. */
  actionVariant?: "text" | "primary";
  onAction?: () => void;
  /** Passing this makes the close button appear. */
  onClose?: () => void;
}
/** Visual only — timers, stacking and dismissal live in your own manager. */
export declare const Toast: React.ForwardRefExoticComponent<
  ToastProps & React.RefAttributes<HTMLDivElement>
>;

/** In the bundle because Dialog's header uses it; no card of its own. */
export declare const FeaturedIcon: React.ForwardRefExoticComponent<any>;
