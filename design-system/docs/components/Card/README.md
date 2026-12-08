The surface that groups related content — a shell plus `CardHeader`, `CardTitle`, `CardDescription`, `CardContent` and `CardFooter`.

## When to use

To bound one subject: an application, a metric, a settings section. Not as a decorative box around a paragraph, and not nested inside another card.

## What the consumer provides

The parts, in order. The shell owns the border, radius and overflow; the parts own their padding and dividers, so don't add your own.

```tsx
<Card>
  <CardHeader>
    <CardTitle>Application #48219</CardTitle>
    <CardDescription>Auto loan · submitted 2 hours ago</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
  <CardFooter>
    <Button size="sm">Open decision</Button>
    <Button size="sm" hierarchy="secondary-gray">Assign</Button>
  </CardFooter>
</Card>
```

## Surface tokens

Everything the card paints resolves to one of these. Nothing else is hard-coded on the surface.

| | | |
|---|---|---|
| Background | `bg-white` | White surface |
| Border | `border border-gray-200` | 1px hairline |
| Header padding | `px-6 pt-5 pb-5` | 24 horizontal · 20 vertical |
| Header divider | `border-b border-gray-200` | Separates header from content |
| Content padding | `px-6 py-5` | 24 horizontal · 20 vertical |
| Footer padding | `px-6 py-4` | 24 horizontal · 16 vertical |
| Footer surface | `bg-gray-50` | Tinted zone for actions |
| Footer gap | `gap-3` | 12 between footer actions |

## Do and don't

**Do** — use `interactive` when the whole card is the click target · pick one step above resting elevation (`xs` → `md`) · reserve `hoverElevation="glow-brand"` for AI entry points and marketing CTAs.

**Don't** — make a card interactive when it only *contains* a button or link · jump more than two elevation steps on hover, which reads as a bounce rather than a lift · combine `interactive` with `pressed`; pick one.

## Rules

- Padding is fixed: header and content `px-6 py-5`, footer `px-6 py-4`. The footer also takes a `bg-gray-50` ground and a top hairline, which is what separates actions from content.
- `elevation="xs"` and `radius="xl"` are the defaults and should stay the defaults. `md`/`lg` only where cards float over a busy ground; `flat` inside an already-bordered panel.
- `interactive` adds a pointer and a `motion-safe` hover lift — use it only when the whole card is a link or opens something. Then the card needs its own keyboard affordance; a hover-only target is not reachable.
- `hoverElevation` sets where that lift lands (`sm` … `xl`, or `glow-brand`). It defaults to `md`, one step above the resting `xs`, and is ignored unless `interactive` is set. Keep the one-level step; `glow-brand` is for a single featured card, not a grid.
- `pressed` sinks the card with an inner shadow and a `gray-50` ground — for an active toggle or a drag well, not for a click that navigates.
- `CardTitle` renders an `<h3>`. Keep the document's heading order sane around it.
- A card with only `CardContent` is fine — the header is not required.
