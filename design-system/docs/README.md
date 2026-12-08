A modern B2B SaaS design system for credit-union lending software, powered by Scienaptic. React 18 + TypeScript + Tailwind, `cva` for variants, Radix for primitives, Lucide for icons.

## Content fundamentals

Write for a credit-union lending officer at work, mid-task, deciding something about a member's money. Be plain and specific.

- **Sentence case everywhere** — buttons, labels, headings, menu items. `Open decision`, not `Open Decision`. Only product and model names keep their capitals.
- **Say what happens, not what the control is.** `Open decision`, `Rescore`, `Send adverse action letter`. Never `Submit`, `OK`, `Click here`.
- **Second person for the user, third for the member.** "You can reopen this for 30 days." "The member has not uploaded pay stubs."
- **Numbers carry their unit and their period.** `61.4% approval rate, last 30 days`. Money in whole dollars with separators: `$28,400`.
- **Errors name the fix, not the failure.** `Enter a whole number without separators.` — not `Invalid input`. Set them in `HelperText` with `invalid`, which supplies the `AlertCircle` mark; the copy never repeats "Error:".
- **No emoji** anywhere in the product. Status is carried by `StatusPill`, tone by `Badge`.
- **Regulated language is fixed.** Adverse action reason codes, APR disclosures and ECOA notices are quoted verbatim from the compliance source — never paraphrased, never shortened to fit a component.

## Visual foundations

### Colour

**The three-colour rule.** Every colour has one job, and a colour may not borrow another's.

| Colour | Job | Where it appears |
|---|---|---|
| **Brand orange** | identity · data · direction | Logo, marketing hero CTA, focus ring, link colour, chart series 1 |
| **Indigo** | illustrations only | Scene art, empty states |
| **`gray-900`** | commitment | Primary CTA, checked controls, toggle-on, selected rows, active tabs, pressed states |

So a checked checkbox is `gray-900`, not orange. A selected row is `gray-900`. The primary button is `gray-900`, and brand orange touches it once — as the focus ring, the "brand kiss". Orange that means brand *and* selected *and* warning-adjacent stops meaning anything, and on a credit-decisioning screen that collides with the status colours carrying the actual outcome. Using brand less is what makes it land.

- `brand-500` (`#FF7918`) is the identity hue — marks, illustration, the cover, chart series 1. `brand-600` is the brand *action* step: marketing CTAs and link text. Never fill a product CTA with it, and never fill a button with `brand-500`.
- Ground the page in `bg-primary`, recess panels and table headers to `bg-secondary`, and wells to `bg-tertiary`. Hairlines are `border-primary`; a control outline is `border-secondary`.
- Text ranks down four steps: `text-primary` for headings and body, `text-secondary` for labels, `text-tertiary` for helper text, `text-quaternary` for metadata. Below that is `text-disabled`, which is decorative only.
- **The promoted palette is eleven scales**, the ones the PULSE site's Colors page shows: `brand`, `gray`, `error`, `warning`, `success`, `blue`, `indigo`, `purple`, `pink`, `teal`, `ai-process`. Build from these. The other fifteen — `neutral`, `slate`, `zinc`, `stone`, `warm-gray`, `cool-gray`, `info`, `violet`, `fuchsia`, `rose`, `orange`, `yellow`, `cyan`, `moss`, `green-light` — are defined in `colors.ts` and reachable from Tailwind, but the site doesn't promote them and neither should you without a reason. Each one says so in its usage note. (`info` and `blue` hold identical values; `blue` is the promoted name.)
- `gray` is the default neutral. The unpromoted neutral scales exist for illustration and marketing surfaces — never mix two of them in one screen.
- `brand` is a semantic name, not a descriptive one. It anchors to orange `#FF7918` today; rename it only if the brand itself changes.
- Semantics are fixed: `success` for approved, `error` for declined, `warning` for manual review, `info` for neutral notices, `ai-process` (purple) for anything the model did. Purple always means "the model decided this".
- Charts take `chart-1` … `chart-12` in order. Ordinal data takes `chart-seq-1` … `chart-seq-8`; data that swings either side of zero takes the `chart-div-*` ramp. The chart palette and the semantic layer below appear on no page of the PULSE site — this system is the only place either is documented.

**Contrast.** White on `gray-900` — the primary CTA — measures 14.6:1, so commitment surfaces clear AA at every size. White on `brand-600` is only 3.47:1, under the 4.5:1 floor for body text: that pairing survives on the marketing hierarchies (`primary-brand`, `primary-brand-solid`, `primary-hero`) where the type is large, and must not be carried into small text. For brand-coloured text on white use `brand-700` (5.03:1), or set `text-primary` on `brand-50`. Every other text pairing above clears 4.5:1 in both themes.

### Type

Inter for everything, JetBrains Mono for identifiers, hashes and code. Neither font file ships with the system — both are loaded from Google Fonts, exactly as the repository's `index.html` does.

- `text-sm` (14/20) is the product default: labels, table cells, button text, dense screens.
- `text-md` (16/24) is prose. `text-xs` (12/18) is captions, helper text and badge labels.
- `display-md` is the largest size used inside the product; `display-xs` is a card or modal title. The sizes above `display-md` belong to marketing pages.
- Four weights only: 400 regular, 500 medium, 600 semibold, 700 bold. Weight is a dimension across the whole scale, not a property of a size — any of the eleven sizes takes any of the four, which is how the site's Typography page presents them. Buttons and card titles are semibold; labels are medium; body is regular; bold is for marketing display only.
- The display sizes down to `display-md` carry `-0.02em` tracking. Do not add tracking to text sizes.

### Spacing, radius and layout

- A 4px base unit. `space-4` is the workhorse — card padding, grid gutter. `space-1.5` is the icon-to-label gap inside every button. `space-6` is the gap between cards, `space-8` the page's outer margin.
- Controls are `radius-md` (8px), cards `radius-xl` (12px), modals `radius-2xl`, and anything that reads as a token of status — `Badge`, `StatusPill`, `Avatar` — is `radius-full`.
- Centre pages on a `container-*` width. `container-2xl` (1440px) is the standard dashboard; `container-3xl` (1600px) is the outer cap PULSE itself uses.
- The grid is twelve fluid columns, `grid-gutter` 16px, `grid-margin` 32px, collapsing to four columns on mobile. The splits that cover almost everything: **8 + 4** content and sidebar, **3 × 4** equal cards, **6 + 6** two columns, **2 + 8 + 2** a centred form.
- **Four anchor steps carry most of the work: 4, 8, 16, 24px** (`space-1`, `space-2`, `space-4`, `space-6`). Reach for these before any other step — the 4px unit exists for tight UI like icon padding and badges, while 8px multiples give the page its rhythm.

Recipes worth memorising, so you stop guessing:

| | | |
|---|---|---|
| Card padding | `px-6 py-5` | 24 / 20px |
| Card inner gap | `gap-4` | 16px |
| Tight icon gap | `gap-1.5` | 6px |
| Default text gap | `gap-2` | 8px |
| Button padding (md) | `px-4 h-10` | 16 / 40px |
| Input padding (md) | `px-3.5 h-10` | 14 / 40px |
| Label to input | `gap-1.5` | 6px |
| Between form fields | `gap-6` | 24px |
| Heading to body | `mb-6` | 24px |
| Between sections | `mb-20` | 80px |
| Modal padding | `p-6` | 24px |
| Page margin (desktop) | `px-10 py-10` | 40px |

### Elevation, borders and motion

- Every shadow is a two-layer stack — a sharp close shadow plus a soft ambient one. `shadow-xs` is the system's fingerprint: it sits on every bordered button and every input at rest. Cards rest at `shadow-sm`, dropdowns open at `shadow-lg`, modals at `shadow-xl`.
- Twenty-five shadows in all: 9 elevation steps (including `skeu`), 4 inner, 5 coloured glows, 5 focus rings, and 2 hero shadows. The site's Shadows page shows the first 23 — `shadow-hero-brand` and its hover pair belong to the Button `primary-hero` hierarchy and appear nowhere else.
- On hover, step up exactly one level. Never skip two.
- Focus is a ring, never an outline: `shadow-ring-brand` (and `shadow-ring-error` on an invalid field), 4px at 24% of the intent colour, sitting above the element's own shadow. `*:focus { outline: none }` is set globally, so a control that forgets its ring has no focus state at all.
- `duration-fast` with `ease-out` for anything entering; `duration-instant` for hovers and toggles. `ease-linear` is for spinners only.
- Layers come from the `z-*` scale. Never write a raw `z-index`.

### Dark theme

`globals.css` defines a `.dark` block, and this system carries it as the second theme — but it covers the *semantic* tokens only (`bg-*`, `border-*`, `text-*`). The components resolve their Tailwind utilities to literal colours at build time, so the previews on this page stay light in the dark theme. That is accurate to the code today: PULSE components are light-only. Giving them a dark mode means rewriting their classes against the semantic variables.

## Iconography

Lucide (MIT), stroke-only, `currentColor`. Stroke follows size — 1.5 at 14px and below, 1.75 at 18, 2 at 24 (the default), 1.75 at 48, 1.5 above. Icons inherit their colour from the text around them — never hard-code an icon fill.

- Import from `@/icons`, not from `lucide-react`. The module exposes 165 curated aliases whose names are stable across a Lucide upgrade (`XClose`, `Trash`, `Loading`, `Stars01`, `AlertCircle` …), plus all 3,474 Lucide icons by wildcard, plus the `icons` registry for data-driven rendering and `<Icon name="…" />`.
- Sizes: 16px inside `text-xs` and `text-sm` contexts, 20px inside a button or input, 24px for a standalone action.
- OAuth marks (`GoogleColor`, `AppleColor`, `GitHubColor`, `XColor`, `FacebookColor`, `MicrosoftColor`, `LinkedInColor`) are full-colour SVGs, not `currentColor`, so the provider's identity survives any button ground. Use them only through `SocialButton`.
- Three of those marks ship here as files under `assets/Icons/`; the rest are inline components in `src/icons/brand.tsx`. The site dropped them from its Icons page in `db48efc`.

## Components

The cards on this page are grouped the way the PULSE site groups them. **Build from *Components* only.**

**Components** — `Button`, `Tooltip`, `Card`, `Popover`, `Dialog`, `Toast`. The supported set.

**Parked for P1** — `Input` / `Field` only. Not in the site's navigation; queued for the January 2027 batch. It stays because `Popover` and `Dialog` build their form examples from it, but treat it as unavailable for new work.

The site's *Other* shelf — `ButtonGroup`, `SocialButton`, `CloseButton`, `BadgeGroup`, `StatusPill` — and the parked `Avatar` and `Badge` are **not carried here**. Those components still exist in the repository and the screens already using them are fine, but they are out of this system and out of the bundle. Ask if one needs to come back.

Every component is `forwardRef`, variants are `cva`, and `className` merges through `tailwind-merge`, so a consumer override always wins over the variant.

- `Button` carries the page's commitment level, and its `primary` is `gray-900`. One per view. The three `primary-brand*` and `primary-hero` hierarchies are marketing-only.
- `Dialog` is for a decision that blocks the page; `Popover` for a small form or detail that doesn't; `Tooltip` only ever labels a control.
- `Toast` renders the surface and nothing else — timers, stacking and dismissal belong to your own notification manager.
- Never put a `DropdownItem` inside a `Popover`; use plain buttons with the shared `listItemTone` styles.
- `Tooltip` needs a single `TooltipProvider` near the root of the app.

Each component's own README on this page says what the consumer provides, and its props are in `components/index.d.ts`.

## Using the bundle

`components/bundle.js` is one classic script that assigns `window.PULSE`. Load React 18 and ReactDOM 18 first, then `components/bundle.css`, then the bundle. The curated icon set is included; the full 1,982-icon Lucide wildcard is not, so that the bundle stays at 132 KB.

---

**Not in this system.** Font files — none are committed, so `type.fonts` is empty and Inter and JetBrains Mono load from Google Fonts. The 25 `gradients` tokens are not in `tokens.json` (the page's token format takes single values, not multi-stop composites); they are documented on the Gradients card with their exact CSS. `grid` (columns, gutter, margin) is described above rather than tokenised, for the same reason. The full Lucide wildcard re-export is left out of the bundle, which keeps it small.

Four components exist in the repository but have no card here: `AlertDialog`, `Dropdown`, `FeaturedIcon` and `AuroraBackdrop`. `FeaturedIcon` is in the bundle because `Dialog` uses it. `Illustration` is filed under *Other* on the site and is not carried here either. None of them appear under *Components* on the PULSE site, so none are supported for new work yet.

Everything else came from `sathishkumarparthasarathy/pulse-design-system`, built with the repository's own Tailwind config.
