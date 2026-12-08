The page's commitment control — fourteen hierarchies across five sizes, each carrying a different weight of intent.

## When to use

One `primary` per view, on the action that moves the task forward. Everything else steps down: `secondary-gray` for cancel and back, `secondary-color` for an on-brand alternative that isn't the commit, `tertiary-*` for low-emphasis actions inside rows and toolbars, `link-*` for actions inside a sentence, `destructive-*` for anything that removes data.

**`primary` is `gray-900`, not brand orange.** Brand orange appears on this control once — as the focus ring. That is deliberate: orange owns identity, data and direction across PULSE, and a product screen full of orange CTAs drowns out the status colours that carry decision outcomes. See the three-colour rule in the brand book.

## The three marketing hierarchies

`primary-brand` (brand gradient), `primary-brand-solid` (flat `brand-600`) and `primary-hero` (glossy three-stop gradient, 26px pill) exist for landing, pricing and signup surfaces. **None of them belong in product UI** — not in Iris forms, not in modals, not in tables. `primary-hero` is one per screen at most and wants `xl` or `2xl` to work.

## What the consumer provides

The label as `children`, and optionally `leadingIcon` / `trailingIcon` as rendered icon elements — the button sizes them to 20px, so pass `<Mail />`, not `<Mail className="h-5 w-5" />`. `loading` swaps the leading slot for a spinner and disables the button. `asChild` renders through Radix `Slot`, so a link action is `<Button asChild><a href="…">…</a></Button>`.

```tsx
<Button leadingIcon={<Plus />}>New application</Button>
<Button hierarchy="secondary-gray" size="sm">Cancel</Button>
<Button hierarchy="destructive-primary" loading>Deleting</Button>
<Button iconOnly aria-label="Add"><Plus /></Button>
```

## Rules

- `md` (40px) is the default; `sm` (36px) for table rows and toolbars, `lg`/`xl` for landing pages, `2xl` (60px) for a hero only.
- `iconOnly` needs an `aria-label` — there is no text to read.
- The ring is on `focus-visible`, so it shows for keyboard users and never after a mouse click. Don't swap it for an outline; `*:focus { outline: none }` is global.
- `primary` and `secondary-gray` lift on hover with a soft shadow bloom. It's a mouse affordance only — keep `motion-safe` behaviour intact rather than forcing the transform.
- Don't build a button out of `Badge` or a bare `<button>`, and don't change the radius: every size is `radius-md`, apart from `primary-hero`, which sets its own pill.
- White on `gray-900` measures 14.6:1, so the primary CTA now clears AA comfortably at every size.
