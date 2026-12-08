# Pulse CTA & Color System

**Status:** Locked · v0.3.0 (pre-release) · Supersedes informal guidance in earlier conversations.

Pulse runs on a **three-color system**. Each color owns one job. Jobs do not overlap.

## The three colors

| Role | Color | Hex | Owns |
|---|---|---|---|
| **Identity · data · direction** | Brand orange | `#E5610A` (brand-600) | Logo, active nav, count badges, links, focus rings, sparklines, KPI numbers, alert strips, section eyebrows, status accents, trend indicators |
| **Narrative** | Indigo | `#444CE7` | Illustrations only — the 47-piece Pulse illustration library. Never on live UI. |
| **Commitment** | Gray-900 | `#121926` | Primary CTA — the moment a user commits to an action. 1–3 instances per screen. |

## The rule

> **UI elements never use the illustration indigo.**
> **Illustrations never use the gray-900.**
> **Brand orange never owns the commit moment on system surfaces.**

The three subsystems share Pulse's visual style (soft rounded shapes, warm shadows, considered spacing, character voice) — not hue.

## Button hierarchy map

| `hierarchy` | Visual | When to use |
|---|---|---|
| `primary` | Gray-900 solid, brand-orange focus ring | **The default.** Every system commit action: Submit, Save, Publish, Continue, Create, Approve, Confirm |
| `primary-brand` | Brand gradient (brand-400 → brand-600) | Marketing escape hatch: landing, pricing, onboarding first-run, signup. Never inside dense product UI. |
| `primary-brand-solid` | Flat brand-600 | Paired with `primary-brand` for marketing data-dense contexts where the gradient reads as noise. |
| `primary-hero` | Brand gradient + glossy highlight + tinted drop shadow | **One per marketing page, max.** The reserved hero CTA treatment. Never inside the product. |
| `secondary-gray` | White bg, gray border, gray text | Cancel, Dismiss, Back, Filter |
| `secondary-navy` | Gray-800 solid | Alternate commit (Link, Upload). Read carefully against `primary` — only use when a second commit is needed. |
| `secondary-color` | Brand-50 bg, brand-700 text | Soft brand surface — "add" actions inside brand-tinted regions. |
| `tertiary-gray` / `tertiary-color` | Ghost | Low-stakes link-like actions. Never in dialogs. |
| `destructive-primary` | Error-600 solid | Delete, Remove, Revoke. Overrides every tone decision. |

## Why gray-900 for primary

- **Decouples attention from brand.** The CTA job (attention + commitment) is separate from the brand job (identity + recall). Each color gets to be excellent at one thing.
- **Removes brand-vs-status conflict.** Orange CTA fighting amber warning pills on a decisioning table was a real tension. Gray eliminates it.
- **Scales to multi-product.** Pulse powers Iris and will power more. A gray CTA is identity-neutral per product; orange would require per-product skinning.
- **Fatigue.** Underwriters live in decisioning tables 6+ hours a day. Saturated color CTAs go from "attention" to "noise" fast.
- **Brand presence is not reduced.** Orange still shows up on ~20 surfaces per screen (links, badges, data accents, focus rings, nav, illustrations). The CTA is one surface of many.

## What stays unchanged

- Every `brand-*` token keeps its exact hex. Engineering's foundation holds.
- The 47 illustrations stay indigo. They belong to Pulse through style, not through hue.
- All status tokens (`error-*`, `warning-*`, `success-*`) unchanged.
- Destructive intent (red) always wins over any CTA tone choice.

## What changed in v0.3.0

1. `hierarchy="primary"` default flipped from brand gradient to gray-900.
2. New `hierarchy="primary-brand"` carries the previous primary visual. Use this to opt out of the new default on marketing surfaces.
3. `primary-solid` renamed to `primary-brand-solid` for consistency.

## Future work (not in this release)

- Dark theme: `primary` becomes white-on-gray-100 or equivalent. Design pending.
- Multi-theme tokens: Phase 2 will expose `cta-primary-bg` as a semantic token so per-product themes can override without touching the component layer.
