# 0001 · Interactive control states are gray-900, not brand orange

- **Status**: Accepted
- **Date**: 2026-12-08
- **Deciders**: Sathish Kumar (design) · Product Head · 3 × PMs
- **Applies to**: Pulse Button, Checkbox, Radio, Switch, Tabs, Nav, Popover,
  Dropdown row selections, and every future control that has a selected or
  enabled state

## Context

Scienaptic's brand color is orange — `brand-500` = `#FF7918`. Across Pulse, that
orange appears on the logo, marketing CTAs, hero gradients, focus rings, link
color, badges, status pills, data visualizations, and illustrations.

Early iterations of Pulse controls also used brand orange for their active
states — a checked checkbox was orange, a selected radio was orange, an on
switch was orange, a selected row was orange. The question was whether to keep
it or move interaction states to a neutral.

## Decision

**Interactive control states use gray-900, not brand orange.**

The system is now governed by a three-color rule:

| Color | Job | Examples |
|---|---|---|
| **Brand orange** | identity · data · direction | Logo, hero CTA, focus ring, link color, chart primary series |
| **Indigo** | illustrations only | Scene art, empty states |
| **Gray-900** | commitment | Primary CTA, checked controls, toggle-on, selected rows, active tabs, pressed states |

A color may not borrow another color's job.

## Why

### 1 · Signal dilution

Orange that means brand AND selected AND warning-adjacent AND data simultaneously stops meaning any specific thing. Scarcity makes signals readable; promiscuity makes them noise.

### 2 · Status-color collision

Pulse ships enterprise credit-decisioning products. Success / warning / error colors carry decision outcomes and must be instantly readable. An orange checkbox next to an orange warning pill inside an orange-themed badge row destroys that readability. Gray-900 controls release the orange palette back to its real jobs.

### 3 · Accessibility

Orange at brand saturation competes with amber warning (same warm family) for colorblind users. Gray-900 on white is the highest-contrast selection state WCAG allows and passes 2.2 AAA at every size.

### 4 · Dark-mode and scale resilience

Orange-500 reads aggressive in dark mode. At 200+ components across multiple themes, re-tinting every interaction state across themes is expensive. Gray-900/white inverts cleanly.

### 5 · Industry precedent

Every enterprise SaaS with a strong brand color has settled on near-black for commit and selection, and reserves brand color for marketing, hover accents, and link color:

| Brand | Brand color | Primary CTA / selected state |
|---|---|---|
| Linear | Purple | Near-black |
| Vercel | Black-and-white | Black |
| Notion | Multicolor | Black |
| Stripe | Indigo | Near-black |
| Figma | Multicolor | Dark navy |
| GitHub | Multicolor | Near-black `#1F2328` |

Even brands whose entire identity *is* a color do not use that color for selection and commit. The pattern is universal, not stylistic.

### 6 · Brand strengthening

Counter-intuitive but true: using brand *less* makes it hit harder. When orange only appears on hero CTAs, the keyboard focus ring (the "brand kiss"), the primary data signal, and marketing surfaces, users notice it. Orange-on-everything becomes orange-on-nothing.

## Consequences

### What actually changed in Pulse

- Primary CTA → gray-900 solid (brand gradient stays available as `primary-brand` for marketing surfaces)
- Checkbox / radio / switch active state → gray-900 (was brand-500)
- Selected rows, active tabs, pressed states → gray-900 family
- Focus ring → stays brand-500 orange (keyboard-only brand kiss)

### What did NOT change

- Logo, marketing site, hero CTAs, ad creative — still brand orange
- Status colors (success / warning / error) — unchanged
- Data visualization — brand orange is still the primary series color
- Link color inside body copy — brand-700
- Illustration palette — brand orange still anchors

### Trade-offs we accepted

- Controls are quieter at a glance — intentional; status and brand elements become louder by comparison
- Marketing-adjacent screens that mix product controls with hero CTAs will show both gray-900 and orange CTAs on the same surface — resolved by the three-color rule's "marketing surface = `primary-brand`" clause

## Reversal cost

If this decision is reversed, the token flip is:
- `bg-gray-900` / `text-gray-900` on control active states → `bg-brand-500` / `text-brand-500`

One find-replace per control primitive. Low cost, but it undoes every reason listed above.

## References

- `CLAUDE.md` — three-color rule
- `rules/01-design-principles.md`
- `src/tokens/primitives/colors.ts` — `brand-500` = `#FF7918`, `gray-900` = `#121926`
- Pulse Colors page — `/#colors` on the showcase, annotation on the Brand row
