The icon set — Lucide (MIT), stroke-only and `currentColor`, with 165 curated aliases on top of the full 3,474-icon library.

## When to use

Import from `@/icons`, never from `lucide-react` directly. The curated aliases are the contract: `XClose`, `Trash`, `Edit`, `Loading`, `AlertCircle`, `Stars01` and the rest keep working when Lucide renames or deprecates the underlying glyph, which it has done before. Anything outside the curated set is still reachable through the wildcard re-export.

```tsx
import { ArrowRight, Stars01 } from "@/icons";   // curated aliases + all of Lucide
import { Icon } from "@/icons";                   // data-driven

<ArrowRight width={24} height={24} />
<Icon name="TrendUp" width={16} height={16} strokeWidth={1.5} />
```

## What the consumer provides

A size, and nothing else — the icon takes its colour from the text around it. `icons` is a name-to-component registry for config- or CMS-driven rendering; `<Icon name="…" />` wraps it.

## Rules

- **Stroke follows size.** The PULSE site's recommendation curve: 1.5 at 14px and below, 1.75 at 18px, 2 at 24px, 1.75 at 48px, 1.5 above that. 2px at 24 is the default. A heavy stroke at a large size reads clumsy; a thin one at a small size disappears.
- Sizes: 16px inside `text-xs` and `text-sm` contexts, 20px inside a button or input, 24px standalone.
- Never set a fill or a hard-coded stroke colour. If an icon needs to stand out, change the text colour of its container.
- Components that take an icon slot size it themselves — pass `<Mail />` bare.
- The OAuth marks in `src/icons/brand.tsx` are the exception: full-colour, fixed, and used only through `SocialButton`. They were removed from the site's Icons page in `db48efc`; three of them also ship here as files under `assets/Icons/`.

## What this card shows

A sample of 50, drawn evenly across the 165 curated aliases. The site browses all 3,474 with a live size, stroke and colour playground and click-to-copy — the bundle here carries only the curated registry, because shipping the whole library would take it from 254KB to several megabytes. For the full set, use the site.
