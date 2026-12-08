The page's commitment control — fourteen hierarchies across five sizes, each carrying a different weight of intent.

## When to use

One `primary` per view, on the action that moves the task forward. Everything else steps down.

| Situation | Hierarchy |
|---|---|
| Form commit — Save, Submit, Publish | `primary` |
| Cancel, Back | `secondary-gray` |
| An on-brand alternative that isn't the commit | `secondary-color` |
| Alternate commit — Link, Upload | `secondary-navy` |
| Inline action in a table row or toolbar | `tertiary-gray`, or icon-only |
| Action inside a sentence | `link-color`, `link-gray` |
| Destructive confirmation in a dialog | `destructive-primary` |
| Confirm-first screen | `destructive-secondary` |
| Inline delete that should recede until hovered | `destructive-tertiary` |
| Marketing hero CTA | `primary-brand`, `primary-hero` |

**`primary` is `gray-900`, not brand orange.** Brand orange appears on this control exactly once — as the focus ring. Orange owns identity, data and direction across PULSE, and a product screen full of orange CTAs drowns out the status colours that carry decision outcomes. See the three-colour rule in the brand book.

## Two hierarchies the site doesn't show

`primary-brand-solid` (flat `brand-600`) and `primary-hero` (glossy three-stop gradient, 26px pill, its own `shadow-hero-brand`) exist in `Button.tsx` but appear on no page of the PULSE site, so neither this card nor the site demonstrates them. They are real and they work — just undocumented upstream. `primary-brand` is the marketing hierarchy the site actually shows.

## The three marketing hierarchies

`primary-brand` (brand gradient), `primary-brand-solid` (flat `brand-600`) and `primary-hero` (glossy three-stop gradient, 26px pill) are for landing, pricing and signup surfaces. **None belong in product UI** — not in Iris forms, not in modals, not in tables. `primary-hero` is one per screen at most and wants `xl` or `2xl` to work.

## What the consumer provides

The label as `children`, and optionally `leadingIcon` / `trailingIcon` as rendered icon elements — the button sizes them to 20px, so pass `<Mail />`, not `<Mail className="h-5 w-5" />`. `loading` swaps the leading slot for a spinner and disables the button. `asChild` renders through Radix `Slot`, so a link action is `<Button asChild><a href="…">…</a></Button>` — styling stays, semantics become anchor.

```tsx
<Button leadingIcon={<Plus />}>New application</Button>
<Button hierarchy="secondary-gray" size="sm">Cancel</Button>
<Button hierarchy="destructive-primary" loading>Deleting</Button>
<Button iconOnly aria-label="Add"><Plus /></Button>
```

## Accessibility

- **`aria-label` on an icon-only button is on you.** Nothing enforces it — `ButtonProps` extends `ButtonHTMLAttributes`, where `aria-label` is optional, and `iconOnly` is an ordinary boolean variant. An icon-only button without one is announced as nothing.
- **`loading` sets `aria-busy` and disables the button.** Disabling is what prevents a double submit; `aria-busy` is what tells a screen reader work is in flight. The label stays visible so the user knows which action is running.
- **The 44×44 touch target starts at `lg`, not `md`.** Heights are 36 / 40 / 44 / 48 / 60px for `sm` / `md` / `lg` / `xl` / `2xl`. `md` is 40px, under the AAA floor — use `lg` or above where a finger is the input.
- **The focus ring is `focus-visible` only**, so it shows for keyboard navigation and never after a mouse click.
- **Contrast is not uniform.** White on `gray-900` is 14.6:1 and clears AA comfortably. White on `brand-600` is 3.47:1 and does not clear AA for body text — it survives on the marketing hierarchies, where the type is large. The components are light-only, so there is no dark-theme contrast story yet.

## Rules

- `md` (40px) is the default; `sm` (36px) for table rows and toolbars, `lg`/`xl` for landing pages, `2xl` (60px) for a hero only.
- The ring is on `focus-visible`. Don't swap it for an outline; `*:focus { outline: none }` is global.
- `primary` and `secondary-gray` lift on hover with a soft `gray-900` bloom — never brand orange, which keeps the three-colour rule intact. It is a mouse affordance; leave the `motion-safe` behaviour alone.
- `className` appends and wins: `tailwind-merge` resolves collisions against the variant's own classes.
- Don't build a button out of `Badge` or a bare `<button>`, and don't change the radius — every size is `radius-md`, apart from `primary-hero`, which sets its own pill.
