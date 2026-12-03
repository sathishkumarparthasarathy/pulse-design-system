import * as React from "react";
import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronRight } from "@/icons";
import { cn } from "@/lib/cn";
import { listItemBase } from "./listItemStyles";

/**
 * PULSE Dropdown — Radix DropdownMenu-backed.
 *
 * Primitives mirror Radix:
 *   Dropdown · DropdownTrigger · DropdownContent
 *   DropdownItem · DropdownCheckboxItem · DropdownRadioGroup · DropdownRadioItem
 *   DropdownLabel · DropdownSeparator · DropdownGroup
 *   DropdownSub · DropdownSubTrigger · DropdownSubContent
 *
 * For a searchable picker (combobox), use Popover — a search input
 * conflicts with the menu's arrow-key and typeahead contract.
 *
 * STRICT WAI-ARIA GUIDANCE
 * Reach for Popover (not these primitives) when the surface needs to:
 *   - stay open across multiple clicks (multi-select filter)
 *   - embed a toggle switch (Tab vs. ArrowDown focus conflict)
 *   - mix static info + selection + form controls (composite dialog)
 *   - show an indeterminate checkbox + sub-nav + a creation action
 * The checkbox/toggle/radio/account primitives below still ship for
 * teams that accept the menu-semantic tradeoffs. When in doubt,
 * default to Popover — see src/components/Popover.tsx.
 *
 * Item shape (common across variants):
 *   <DropdownItem
 *     leadingIcon={<Settings />}      // icon or <img className="avatar" />
 *     shortcut="⌘K"                   // right-aligned addon
 *     description="Open settings"     // second line
 *     destructive                     // red variant
 *   >Settings</DropdownItem>
 *
 * Composite primitives for account menus:
 *   DropdownAccountHeader     — avatar + name + email (or tier)
 *   DropdownAccountItem       — avatar row w/ radio for account switchers
 *   DropdownToggleItem        — inline switch (Dark mode, Auto-save)
 *   DropdownFooter            — sticky bottom slot (Sign out button)
 *
 * Outlined "permission-pill" trigger — no new primitive needed:
 *   <DropdownTrigger asChild>
 *     <Button hierarchy="secondary-color" size="sm">Can edit ▾</Button>
 *   </DropdownTrigger>
 */

const contentVariants = cva(
  [
    "z-50 overflow-hidden",
    "bg-white text-gray-900 rounded-lg border border-gray-200 shadow-lg",
    "p-1.5",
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
        sm: "min-w-[224px] max-w-[280px]",
        md: "min-w-[272px] max-w-[320px]",
        lg: "min-w-[320px] max-w-[400px]",
      },
    },
    defaultVariants: { size: "md" },
  }
);

export type DropdownSize = NonNullable<VariantProps<typeof contentVariants>["size"]>;

// Local item base = shared row layout + Radix-specific disabled handling.
// The shared `listItemBase` governs rhythm (gap, padding, radius);
// Dropdown adds the Radix `data-[disabled]` state on top.
const itemBase = [
  listItemBase,
  "data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none",
].join(" ");

const itemVariants = cva(itemBase, {
  variants: {
    tone: {
      default: "text-gray-700 data-[highlighted]:bg-gray-50 data-[highlighted]:text-gray-900 focus:bg-gray-50 focus:text-gray-900",
      destructive: "text-error-700 data-[highlighted]:bg-error-50 focus:bg-error-50",
    },
  },
  defaultVariants: { tone: "default" },
});

/* ─── Root primitives ─────────────────────────────────────────── */

export const Dropdown = DropdownPrimitive.Root;
export const DropdownTrigger = DropdownPrimitive.Trigger;
export const DropdownPortal = DropdownPrimitive.Portal;
export const DropdownGroup = DropdownPrimitive.Group;
export const DropdownRadioGroup = DropdownPrimitive.RadioGroup;
export const DropdownSub = DropdownPrimitive.Sub;

/* ─── Content ─────────────────────────────────────────────────── */

export interface DropdownContentProps
  extends React.ComponentPropsWithoutRef<typeof DropdownPrimitive.Content>,
    VariantProps<typeof contentVariants> {}

export const DropdownContent = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.Content>,
  DropdownContentProps
>(({ className, size, sideOffset = 8, align = "start", children, ...props }, ref) => (
  <DropdownPortal>
    <DropdownPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      align={align}
      className={cn(contentVariants({ size }), className)}
      {...props}
    >
      {children}
    </DropdownPrimitive.Content>
  </DropdownPortal>
));
DropdownContent.displayName = "DropdownContent";

/* ─── Item ─────────────────────────────────────────────────────
   Pulse "rich item" wraps DropdownMenu.Item with slots for
   icon · label · description · shortcut. */

export interface DropdownItemProps
  extends Omit<React.ComponentPropsWithoutRef<typeof DropdownPrimitive.Item>, "children">,
    VariantProps<typeof itemVariants> {
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  shortcut?: string;
  description?: string;
  destructive?: boolean;
  children?: React.ReactNode;
}

export const DropdownItem = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.Item>,
  DropdownItemProps
>(
  (
    { className, leadingIcon, trailingIcon, shortcut, description, destructive, tone, children, ...props },
    ref
  ) => (
    <DropdownPrimitive.Item
      ref={ref}
      className={cn(itemVariants({ tone: destructive ? "destructive" : tone }), className)}
      {...props}
    >
      {leadingIcon && (
        <span className="[&_svg]:h-4 [&_svg]:w-4 shrink-0 inline-flex items-center justify-center">
          {leadingIcon}
        </span>
      )}
      <span className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="truncate">{children}</span>
        {description && (
          <span className="text-xs font-normal text-gray-600 truncate">{description}</span>
        )}
      </span>
      {shortcut && (
        <span className="text-xs font-medium text-gray-500 shrink-0 tabular-nums">{shortcut}</span>
      )}
      {trailingIcon && (
        <span className="[&_svg]:h-4 [&_svg]:w-4 shrink-0 inline-flex items-center justify-center text-gray-400">
          {trailingIcon}
        </span>
      )}
    </DropdownPrimitive.Item>
  )
);
DropdownItem.displayName = "DropdownItem";

/* ─── Selectable items ─────────────────────────────────────── */

export interface DropdownCheckboxItemProps
  extends React.ComponentPropsWithoutRef<typeof DropdownPrimitive.CheckboxItem> {
  description?: string;
}

export const DropdownCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.CheckboxItem>,
  DropdownCheckboxItemProps
>(({ className, children, description, checked, ...props }, ref) => {
  const isIndeterminate = checked === "indeterminate";
  const isOn = checked === true || isIndeterminate;
  return (
    <DropdownPrimitive.CheckboxItem
      ref={ref}
      checked={checked}
      className={cn(itemBase, "text-gray-700 data-[highlighted]:bg-gray-50 data-[highlighted]:text-gray-900", "pl-9", className)}
      {...props}
    >
      <span
        className={cn(
          "absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center",
          "h-4 w-4 rounded border transition-colors",
          isOn
            ? "bg-brand-600 border-brand-600 text-white"
            : "bg-white border-gray-300"
        )}
      >
        <DropdownPrimitive.ItemIndicator>
          {isIndeterminate ? (
            <span className="h-[2px] w-2 bg-white rounded-sm" />
          ) : (
            <Check className="h-3 w-3" strokeWidth={3} />
          )}
        </DropdownPrimitive.ItemIndicator>
      </span>
      <span className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="truncate">{children}</span>
        {description && <span className="text-xs font-normal text-gray-600 truncate">{description}</span>}
      </span>
    </DropdownPrimitive.CheckboxItem>
  );
});
DropdownCheckboxItem.displayName = "DropdownCheckboxItem";

export const DropdownRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownPrimitive.RadioItem> & { description?: string }
>(({ className, children, description, ...props }, ref) => (
  <DropdownPrimitive.RadioItem
    ref={ref}
    className={cn(itemBase, "text-gray-700 data-[highlighted]:bg-gray-50 data-[highlighted]:text-gray-900", "pl-9", className)}
    {...props}
  >
    <span className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center">
      <DropdownPrimitive.ItemIndicator>
        <Check className="h-4 w-4 text-brand-600" strokeWidth={3} />
      </DropdownPrimitive.ItemIndicator>
    </span>
    <span className="flex-1 min-w-0 flex flex-col gap-0.5">
      <span className="truncate">{children}</span>
      {description && <span className="text-xs font-normal text-gray-600 truncate">{description}</span>}
    </span>
  </DropdownPrimitive.RadioItem>
));
DropdownRadioItem.displayName = "DropdownRadioItem";

/* ─── Label (section header) ─────────────────────────────────── */

export const DropdownLabel = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownPrimitive.Label>
>(({ className, ...props }, ref) => (
  <DropdownPrimitive.Label
    ref={ref}
    className={cn(
      "px-2.5 pt-2 pb-1 text-xs font-semibold uppercase tracking-wider text-gray-500",
      className
    )}
    {...props}
  />
));
DropdownLabel.displayName = "DropdownLabel";

/* ─── Separator ───────────────────────────────────────────────── */

export const DropdownSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownPrimitive.Separator
    ref={ref}
    className={cn("my-1.5 h-px bg-gray-100", className)}
    {...props}
  />
));
DropdownSeparator.displayName = "DropdownSeparator";

/* ─── Sub-menu ────────────────────────────────────────────────── */

export const DropdownSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownPrimitive.SubTrigger> & { leadingIcon?: React.ReactNode }
>(({ className, leadingIcon, children, ...props }, ref) => (
  <DropdownPrimitive.SubTrigger
    ref={ref}
    className={cn(itemBase, "text-gray-700 data-[highlighted]:bg-gray-50 data-[state=open]:bg-gray-50", className)}
    {...props}
  >
    {leadingIcon && (
      <span className="[&_svg]:h-4 [&_svg]:w-4 shrink-0 inline-flex items-center justify-center">
        {leadingIcon}
      </span>
    )}
    <span className="flex-1 truncate">{children}</span>
    <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
  </DropdownPrimitive.SubTrigger>
));
DropdownSubTrigger.displayName = "DropdownSubTrigger";

export const DropdownSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownPrimitive.SubContent>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <DropdownPrimitive.SubContent
    ref={ref}
    sideOffset={sideOffset}
    className={cn(contentVariants({ size: "sm" }), className)}
    {...props}
  />
));
DropdownSubContent.displayName = "DropdownSubContent";

/* ─── Toggle item ──────────────────────────────────────────────
   Inline toggle inside the menu — for "Dark mode", "Auto-save",
   feature-flag style preferences. Visually identical to a regular
   DropdownItem but with a switch at the end that the menu doesn't
   dismiss on click. */

export interface DropdownToggleItemProps
  extends Omit<React.ComponentPropsWithoutRef<typeof DropdownPrimitive.CheckboxItem>, "children"> {
  leadingIcon?: React.ReactNode;
  description?: string;
  children?: React.ReactNode;
}

export const DropdownToggleItem = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.CheckboxItem>,
  DropdownToggleItemProps
>(({ className, leadingIcon, description, checked, children, onSelect, ...props }, ref) => (
  <DropdownPrimitive.CheckboxItem
    ref={ref}
    checked={checked}
    onSelect={(e) => { e.preventDefault(); onSelect?.(e); }}
    className={cn(itemBase, "text-gray-700 data-[highlighted]:bg-gray-50 data-[highlighted]:text-gray-900", className)}
    {...props}
  >
    {leadingIcon && (
      <span className="[&_svg]:h-4 [&_svg]:w-4 shrink-0 inline-flex items-center justify-center text-gray-500">
        {leadingIcon}
      </span>
    )}
    <span className="flex-1 min-w-0 flex flex-col gap-0.5">
      <span className="truncate">{children}</span>
      {description && <span className="text-xs font-normal text-gray-600 truncate">{description}</span>}
    </span>
    <span
      className={cn(
        "relative shrink-0 inline-flex items-center",
        "w-8 h-[18px] rounded-full transition-colors",
        checked ? "bg-brand-600" : "bg-gray-300"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-all",
          checked ? "left-[16px]" : "left-0.5"
        )}
      />
    </span>
  </DropdownPrimitive.CheckboxItem>
));
DropdownToggleItem.displayName = "DropdownToggleItem";

/* ─── Account header ──────────────────────────────────────────
   Avatar + name + email card at the top of an account menu. Add
   `tier` ("PRO account") + `subline` ("Renews 10 Aug 2028") for
   the richer "Account card MD" variant. */

export interface DropdownAccountHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  avatarUrl?: string;
  name: string;
  email?: string;
  status?: "online" | "offline" | "none";
  tier?: string;
  subline?: string;
}

export const DropdownAccountHeader = React.forwardRef<HTMLDivElement, DropdownAccountHeaderProps>(
  ({ className, avatarUrl, name, email, status = "none", tier, subline, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex items-center gap-3 px-2 py-2.5 mb-1.5",
        "border-b border-gray-100 -mx-1.5 -mt-1.5 px-3.5 pt-3",
        className
      )}
      {...props}
    >
      {avatarUrl && (
        <span className="relative shrink-0">
          <img
            src={avatarUrl}
            alt=""
            className="h-10 w-10 rounded-full object-cover"
          />
          {status !== "none" && (
            <span
              className={cn(
                "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white",
                status === "online" ? "bg-success-500" : "bg-gray-400"
              )}
            />
          )}
        </span>
      )}
      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
        {tier ? (
          <>
            <span className="text-sm font-semibold text-gray-900 truncate">{tier}</span>
            <span className="text-xs text-gray-600 truncate">{subline || email}</span>
          </>
        ) : (
          <>
            <span className="text-sm font-semibold text-gray-900 truncate">{name}</span>
            {email && <span className="text-xs text-gray-600 truncate">{email}</span>}
          </>
        )}
      </div>
    </div>
  )
);
DropdownAccountHeader.displayName = "DropdownAccountHeader";

/* ─── Account item ────────────────────────────────────────────
   Account-switcher row: avatar + name + email + radio indicator.
   Use inside a <DropdownRadioGroup> so one is always selected. */

export interface DropdownAccountItemProps
  extends Omit<React.ComponentPropsWithoutRef<typeof DropdownPrimitive.RadioItem>, "children"> {
  avatarUrl?: string;
  name: string;
  email?: string;
}

export const DropdownAccountItem = React.forwardRef<
  React.ElementRef<typeof DropdownPrimitive.RadioItem>,
  DropdownAccountItemProps
>(({ className, avatarUrl, name, email, ...props }, ref) => (
  <DropdownPrimitive.RadioItem
    ref={ref}
    className={cn(itemBase, "text-gray-700 data-[highlighted]:bg-gray-50 pr-9", className)}
    {...props}
  >
    {avatarUrl && (
      <img
        src={avatarUrl}
        alt=""
        className="h-7 w-7 rounded-full object-cover shrink-0"
      />
    )}
    <span className="flex-1 min-w-0 flex flex-col gap-0.5">
      <span className="text-sm font-medium text-gray-900 truncate">{name}</span>
      {email && <span className="text-xs text-gray-600 truncate">{email}</span>}
    </span>
    <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-4 w-4 rounded-full border-[1.5px] border-gray-300">
      <DropdownPrimitive.ItemIndicator>
        <span className="h-2 w-2 rounded-full bg-brand-600" />
      </DropdownPrimitive.ItemIndicator>
    </span>
  </DropdownPrimitive.RadioItem>
));
DropdownAccountItem.displayName = "DropdownAccountItem";

/* ─── Footer ──────────────────────────────────────────────────
   Pinned slot at the bottom of the dropdown, divided from the
   items above. Put a <Button fullWidth> or a styled "Sign out"
   inside. */

export const DropdownFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "border-t border-gray-100 mt-1.5 pt-1.5 -mx-1.5 -mb-1.5 px-1.5 pb-1.5",
        className
      )}
      {...props}
    />
  )
);
DropdownFooter.displayName = "DropdownFooter";

/* NOTE: a searchable picker (Combobox) belongs in Popover, not here.
   A search input conflicts with the menu's arrow-key + typeahead
   contract. See src/components/Popover.tsx and the Popover preview
   page's "Combobox — searchable picker" showcase. */
