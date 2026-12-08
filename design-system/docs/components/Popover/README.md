A floating surface anchored to a trigger — for a short form, a detail peek or a combobox, not for a menu of actions.

## When to use

When the user needs to do or read something small without leaving the page: adjust a setting, filter a table, scan a record's details. For a menu of actions or selections use `Dropdown`. For a message that just labels a control use `Tooltip`. For anything that must be decided before the page continues, use `Dialog`.

## What the consumer provides

A trigger through `PopoverTrigger asChild` (one element that forwards a ref) and the content. The header, title, description and footer slots mirror `Dialog`, so a form reads the same in both.

```tsx
<Popover>
  <PopoverTrigger asChild><Button hierarchy="secondary-gray">Cutoff</Button></PopoverTrigger>
  <PopoverContent align="start">
    <PopoverHeader>
      <PopoverTitle>Adjust the cutoff</PopoverTitle>
      <PopoverDescription>Applies to new applications only.</PopoverDescription>
    </PopoverHeader>
    <Field label="Minimum score" htmlFor="score"><Input id="score" size="sm" /></Field>
    <PopoverFooter>
      <PopoverClose asChild><Button size="sm" hierarchy="secondary-gray">Cancel</Button></PopoverClose>
      <Button size="sm">Apply</Button>
    </PopoverFooter>
  </PopoverContent>
</Popover>
```

## Rules

- **Never put `DropdownItem` inside a Popover.** The two have different keyboard and screen-reader contracts and mixing them breaks both. For row-style lists — a combobox, a search result list — use plain `<button>` elements with the shared `listItemTone` styles. Same look, correct semantics.
- Three widths: `sm` (224px) for a single message, `md` (288px, the default) for a short form, `lg` (320px) where a field needs the room. If the content wants more than `lg`, it is a `Dialog`.
- The arrow is **off** by default, which is the right call for forms and lists. Turn it on with `withArrow` only when the popover is a comment or callout whose anchor matters.
- It flips and shifts to stay in the viewport, so don't hard-code `side` unless the layout genuinely requires it.
- Put the commit action in `PopoverFooter` on the right, cancel to its left — the same order as `Dialog`.
