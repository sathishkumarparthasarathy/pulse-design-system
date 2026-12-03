import { cva } from "class-variance-authority";

/**
 * Shared visual language for row-style list items in floating surfaces
 * (menus, popovers, comboboxes, command palettes).
 *
 * The LAYOUT is shared. The SEMANTICS and KEYBOARD BEHAVIOR stay with
 * whichever primitive owns the row — Radix DropdownMenu.Item for menu
 * rows, a plain <button> for popover rows.
 *
 * Usage inside a Dropdown (Radix menu context):
 *   <DropdownPrimitive.Item className={listItemTone({ tone: "default" })}>…
 *   (Radix sets data-[highlighted] as the user moves between items.)
 *
 * Usage inside a Popover (e.g. a combobox result row):
 *   <button className={listItemTone({ tone: "default" })}>…
 *   (Native :hover and :focus drive the state.)
 *
 * Both state selectors are included so a single class string works in
 * either context; the selector that doesn't apply simply never fires.
 */

/** Just the layout. No state, no colors. Compose with `listItemTone`
 *  when you need the default hover/highlight treatment too. */
export const listItemBase = [
  "relative flex items-center gap-2.5 w-full rounded-md",
  "px-2.5 py-2 text-sm font-medium",
  "cursor-pointer select-none outline-none",
  "transition-colors",
].join(" ");

/** Layout + state selectors for both menu and popover contexts. */
export const listItemTone = cva(listItemBase, {
  variants: {
    tone: {
      default: [
        "text-gray-700",
        // Radix menu highlight (keyboard navigation)
        "data-[highlighted]:bg-gray-50 data-[highlighted]:text-gray-900",
        // Native hover (plain <button> inside a Popover)
        "hover:bg-gray-50 hover:text-gray-900",
        // Keyboard focus outside Radix menus
        "focus:bg-gray-50 focus:text-gray-900",
      ].join(" "),
      destructive: [
        "text-error-700",
        "data-[highlighted]:bg-error-50 data-[highlighted]:text-error-700",
        "hover:bg-error-50",
        "focus:bg-error-50",
      ].join(" "),
    },
    disabled: {
      true: "opacity-50 cursor-not-allowed pointer-events-none data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:pointer-events-none",
    },
  },
  defaultVariants: { tone: "default" },
});

export type ListItemTone = "default" | "destructive";
