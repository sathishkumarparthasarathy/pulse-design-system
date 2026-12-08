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

## The five patterns

| Pattern | What it is |
|---|---|
| Combobox | Search input + row results, typeahead — picker-style selection |
| Multi-select | Label + checkbox rows — column and table filters |
| Toggles | Label + description + switch — inline settings panels |
| Account | Header, action rows, dark-mode toggle, switch-account radios, Sign out |
| Workspace | Section label with indeterminate parent, sub-nav rows, Create action footer |

All five are live on the card above — open one and interact with it. They are ported from the site's own
Showcase, which is where they are defined: they are not exported from the component library, because they
compose `Popover` with checkboxes, switches and radios that PULSE doesn't ship yet. Those three controls are
drawn inside the pattern (16px square, `gray-900` when on; 32×18px switch; 16px radio), exactly as the site
draws them. Build from `Popover` plus the pattern's shape, not from a blank rectangle.

## Rules

- **Never put `DropdownItem` inside a Popover.** The two have different keyboard and screen-reader contracts and mixing them breaks both. For row-style lists — a combobox, a search result list — use plain `<button>` elements with the shared `listItemTone` styles. Same look, correct semantics.
- **The site ships popovers as five named patterns, all 288px** — Combobox, Multi-select, Toggles, Account, Workspace. Reach for the pattern, not a blank rectangle. `sm` (224px) and `lg` (320px) exist in the component but the site uses neither; if content wants more than `lg`, it is a `Dialog`.
- The arrow is **off** by default, which is the right call for forms and lists. Turn it on with `withArrow` only when the popover is a comment or callout whose anchor matters.
- It flips and shifts to stay in the viewport, so don't hard-code `side` unless the layout genuinely requires it.
- Put the commit action in `PopoverFooter` on the right, cancel to its left — the same order as `Dialog`.
