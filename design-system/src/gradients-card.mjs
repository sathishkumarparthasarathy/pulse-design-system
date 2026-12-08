/**
 * Generates the Gradients card from src/tokens/primitives/gradients.ts, so
 * the swatches can never drift from the source. Only the category labels and
 * descriptions below are maintained by hand — keep them in step with
 * GRADIENT_CATEGORIES in src/Showcase.tsx, which is what the PULSE site shows.
 *
 * Gradients are not in tokens.json: the page's token format takes single
 * values, and a mesh gradient is four stacked radial functions. This card is
 * the only place their exact CSS lives.
 */

export const CATEGORIES = [
  {
    label: "Brand",
    description:
      "Single-hue progressions of brand orange — hero CTAs, badges, and the marketing opt-in primary-brand button",
    keys: ["brand-vertical", "brand-horizontal", "brand-diagonal", "brand-soft", "brand-deep", "brand-fade"],
  },
  {
    label: "Multi-colour · warm",
    description: "Warm mixes that sit next to brand orange — hero backgrounds, illustration washes",
    keys: ["sunset", "sunrise", "ember", "peach"],
  },
  {
    label: "Multi-colour · cool",
    description: "Complementary cool mixes — AI thinking states, data-viz chrome, premium surfaces",
    keys: ["aurora", "ocean", "twilight", "midnight"],
  },
  {
    label: "Mesh",
    description: "Multi-stop radial washes — long hero backgrounds, empty-state canvases",
    keys: ["mesh-warm", "mesh-cool", "mesh-mono"],
  },
  {
    label: "Spotlight · radial",
    description: "Soft tonal spots for cards, section tops, decorative halos",
    keys: ["spot-brand", "spot-cool", "halo-brand"],
  },
  {
    label: "Background fades",
    description: "Subtle top-to-bottom tints for page surfaces — pair with white content cards",
    keys: ["bg-warm", "bg-cool", "bg-neutral"],
  },
  {
    label: "Conic",
    description: "Loader rings, decorative discs, animated chrome",
    keys: ["conic-brand", "conic-warm"],
  },
];

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderGradientsCard(gradients) {
  const known = new Set(CATEGORIES.flatMap((c) => c.keys));
  const orphans = Object.keys(gradients).filter((k) => !known.has(k));
  const cats = orphans.length
    ? [...CATEGORIES, { label: "Uncategorised", description:
        "Defined in gradients.ts but not in any category on the PULSE site — file it above.", keys: orphans }]
    : CATEGORIES;

  const rows = Object.values(gradients).length;
  const height = 260 + cats.length * 56 + Math.ceil(rows / 4) * 116;

  const cell = (key) => {
    // A mesh value ends in a flat colour after the radial stops; CSS wants
    // that as background-color, not another background-image layer.
    const raw = gradients[key];
    const m = /^(.*),\s*(#[0-9A-Fa-f]{3,8})$/s.exec(raw);
    const style = m
      ? `background-image:${m[1]}; background-color:${m[2]}`
      : `background-image:${raw}`;
    return `    <div class="g-cell"><div class="g-swatch" style="${esc(style)}"></div><div class="g-name">${esc(key)}</div></div>`;
  };

  const sections = cats
    .map(
      (c) =>
        `  <p class="g-head">${esc(c.label)}</p>\n` +
        `  <p class="g-desc">${esc(c.description)}</p>\n` +
        `  <div class="g-grid">\n${c.keys.filter((k) => k in gradients).map(cell).join("\n")}\n  </div>`
    )
    .join("\n\n");

  return `<!-- @dsCard group="Foundations" height=${height} subtitle="${Object.keys(gradients).length} compositions across ${cats.length} categories — generated from gradients.ts" -->
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Gradients</title>
<style>
  .g-wrap { padding: 24px; }
  .g-head { font-size: 12px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase;
            color: var(--text-quaternary, #697586); margin: 0 0 4px; }
  .g-head:not(:first-child) { margin-top: 26px; }
  .g-desc { font-size: 13px; line-height: 18px; color: var(--text-tertiary, #4b5565); margin: 0 0 12px; max-width: 760px; }
  .g-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
  .g-cell { border-radius: 12px; overflow: hidden; border: 1px solid var(--border-primary, #e3e8ef); }
  .g-swatch { height: 76px; }
  .g-name { font-family: var(--font-mono, ui-monospace, Menlo, monospace); font-size: 11px;
            padding: 7px 10px; color: var(--text-secondary, #364152);
            background: var(--bg-primary, #fff); border-top: 1px solid var(--border-primary, #e3e8ef); }
</style>
</head>
<body>
<div class="g-wrap">

${sections}

</div>
</body>
</html>
`;
}
