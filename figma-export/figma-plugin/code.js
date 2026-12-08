// Scienaptic DS — Component Builder
// Scaffolds each Foundation + Component onto its OWN page in Figma:
//   🎨 Colors · 🔤 Typography
//   🧩 Buttons · 🧩 Badges · 🧩 Avatars · 🧩 Inputs · 🧩 Cards
//   🧩 Tooltips · 🧩 Toasts
// Designers jump straight to what they need via Figma's page sidebar.
//
// Running:
//   Plugins → Development → Scienaptic DS — Component Builder
//     → Scaffold ALL              → rebuilds every page (safe default)
//     → 🧩 Toasts only (etc.)     → rebuilds JUST that page; the rest
//                                   stay untouched. Useful once the
//                                   library has shipped and you only
//                                   want to iterate on one component.
//
// Re-runs are safe: each selected page's "Base Components" section is
// torn down and rebuilt from scratch, so palettes / variants / props
// stay in sync with this file.

/* ─── Colors (mirror of tokens.json — kept inline so the plugin runs offline) ─── */
const COLORS = {
  brand: { 50: "#FFEEDD", 100: "#FFDFC2", 200: "#FFC094", 300: "#FFA168", 400: "#FF8C45",
           500: "#FF7918", 600: "#E5610A", 700: "#BB4D08", 800: "#913C0C", 900: "#6D2D0E" },
  gray:  { 50: "#F8FAFC", 100: "#EEF2F6", 200: "#E3E8EF", 300: "#CDD5DF", 400: "#9AA4B2",
           500: "#697586", 600: "#4B5565", 700: "#364152", 800: "#202939", 900: "#121926" },
  error:   { 50: "#FEF2F2", 300: "#FCA5A5", 500: "#EF4444", 600: "#DC2626", 700: "#B91C1C" },
  warning: { 50: "#FEFCE8", 500: "#EAB308", 700: "#A16207" },
  success: { 50: "#ECFDF5", 500: "#10B981", 700: "#047857" },
  blue:    { 50: "#EFF8FF", 500: "#2E90FA", 600: "#1570EF", 700: "#175CD3" },
  purple:  { 50: "#F4F3FF", 500: "#7A5AF8", 700: "#5925DC" },
  pink:    { 50: "#FDF2FA", 500: "#EE46BC", 700: "#C11574" },
  white:   "#FFFFFF",
};

/* ─── Helpers ─────────────────────────────────────────────────────── */
function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return { r: parseInt(h.slice(0,2),16)/255, g: parseInt(h.slice(2,4),16)/255, b: parseInt(h.slice(4,6),16)/255 };
}
function solid(hex, opacity = 1, varPath) {
  // Build the paint, then bind it to the Pulse token variable if one
  // exists (the user must have imported figma-export/tokens.json via
  // Tokens Studio first). Falls back silently to raw hex when no
  // matching variable is found — so the plugin still works on fresh
  // files that haven't been seeded with tokens yet.
  let paint = { type: "SOLID", color: hexToRgb(hex), opacity };
  if (varPath) {
    const variable = getCachedColorVariable(varPath);
    if (variable && figma.variables && figma.variables.setBoundVariableForPaint) {
      try {
        paint = figma.variables.setBoundVariableForPaint(paint, "color", variable);
      } catch (e) { /* swallow — keep raw-hex fallback */ }
    }
  }
  return [paint];
}

// Variable lookup cache — populated once per plugin run via
// loadColorVariables() so individual builders can look up variables
// synchronously. In documentAccess:"dynamic-page" mode only the async
// variants of getLocalVariables are available, so we warm the cache
// at main() start.
const _colorVarCache = new Map();
let _colorVarLoaded = false;
let _colorVarCount = 0;

async function loadColorVariables() {
  _colorVarCache.clear();
  _colorVarLoaded = false;
  _colorVarCount = 0;
  try {
    let all = [];
    if (figma.variables && figma.variables.getLocalVariablesAsync) {
      all = await figma.variables.getLocalVariablesAsync("COLOR");
    } else if (figma.variables && figma.variables.getLocalVariables) {
      all = figma.variables.getLocalVariables("COLOR");
    }
    for (const v of all) {
      // Index by the variable's full name as Figma reports it. Tokens
      // Studio emits names like "color/gray/600" inside the "primitives"
      // collection (tokens.json hierarchy preserved, slashes between
      // levels).
      _colorVarCache.set(v.name, v);
    }
    _colorVarCount = all.length;
    _colorVarLoaded = true;
    return all.length;
  } catch (e) {
    console.warn("[DS Builder] loadColorVariables failed:", e);
    return 0;
  }
}

// Synchronous lookup — the cache has already been loaded by main().
// Tries several name shapes because Tokens Studio emits variables in
// slightly different formats depending on the user's "nest with slashes"
// setting and whether a collection prefix is included.
function getCachedColorVariable(name) {
  if (!_colorVarLoaded) return null;
  // Candidate names to try, in order:
  //   color/gray/600                 — our canonical form
  //   gray/600                       — "color" prefix stripped
  //   primitives/color/gray/600      — full path including collection
  //   color.gray.600                 — dot-separated flavour
  //   gray.600                       — dot-separated short
  const stripped = name.replace(/^color\//, "");
  const dotted   = name.replace(/\//g, ".");
  const strippedDotted = stripped.replace(/\//g, ".");
  const candidates = [
    name,
    stripped,
    `primitives/${name}`,
    dotted,
    strippedDotted,
  ];
  for (const candidate of candidates) {
    if (_colorVarCache.has(candidate)) return _colorVarCache.get(candidate);
  }
  return null;
}

// Diagnostic: returns a sample of the first N variable names. Called once
// from main() so the user can see what format Tokens Studio emitted.
function sampleVariableNames(limit = 5) {
  const names = [];
  for (const name of _colorVarCache.keys()) {
    names.push(name);
    if (names.length >= limit) break;
  }
  return names;
}
function dropShadow(x, y, blur, hex, alpha) {
  const c = hexToRgb(hex);
  return { type: "DROP_SHADOW", color: { r: c.r, g: c.g, b: c.b, a: alpha }, offset: { x, y }, radius: blur, spread: 0, visible: true, blendMode: "NORMAL" };
}
const SHADOW_XS = [dropShadow(0, 1, 2, "#101828", 0.05)];

async function loadFonts() {
  await Promise.all([
    figma.loadFontAsync({ family: "Inter", style: "Regular" }),
    figma.loadFontAsync({ family: "Inter", style: "Medium" }),
    figma.loadFontAsync({ family: "Inter", style: "Semi Bold" }),
    figma.loadFontAsync({ family: "Inter", style: "Bold" }),
  ]);
}

/* ─── Text styles (typography/*) ──────────────────────────────────────
 * Tokens Studio imports the composite "typography" tokens from
 * tokens.json as Figma Text Styles, named `typography/text-sm-semibold`,
 * `typography/display-lg-bold`, etc.  (44 styles total, matching
 * our 11 sizes × 4 weights scale.)
 *
 * Because `setTextStyleIdAsync` is async and must be used in
 * dynamic-page mode, we cannot call it from the synchronous `text()`
 * helper that every component builder relies on.  Instead `text()`
 * queues a (node, styleName) pair and we flush the queue AFTER the
 * builder returns — once per main() run, so applying 260 Button
 * labels + all other text in the library is one post-pass.
 *
 * Paints are not affected: textStyleId covers fontFamily, fontWeight,
 * fontSize, lineHeight, letterSpacing, textCase, textDecoration —
 * NOT fills.  Our color bindings survive the style application.
 */
const _textStyleCache = new Map();
let _textStyleLoaded = false;
const _pendingTextStyles = [];

async function loadTextStyles() {
  _textStyleCache.clear();
  _textStyleLoaded = false;
  try {
    let all = [];
    if (figma.getLocalTextStylesAsync) {
      all = await figma.getLocalTextStylesAsync();
    } else if (figma.getLocalTextStyles) {
      all = figma.getLocalTextStyles();
    }
    for (const s of all) _textStyleCache.set(s.name, s);
    _textStyleLoaded = true;
    return all.length;
  } catch (e) {
    console.warn("[DS Builder] loadTextStyles failed:", e);
    return 0;
  }
}

// Maps raw px size → the Pulse scale tier.  Values outside the scale
// (e.g. 10px foundation captions) return null, which falls through to
// a raw fontName/fontSize on the text node.
const _SIZE_TIER = {
  12: "text-xs",
  14: "text-sm",
  16: "text-md",
  18: "text-lg",
  20: "text-xl",
  24: "display-xs",
  30: "display-sm",
  36: "display-md",
  48: "display-lg",
  60: "display-xl",
  72: "display-2xl",
};
const _WEIGHT_SLUG = {
  "Regular":   "regular",
  "Medium":    "medium",
  "Semi Bold": "semibold",
  "Bold":      "bold",
};
function resolvePulseTextStyleName(size, weight) {
  const tier = _SIZE_TIER[size];
  const w = _WEIGHT_SLUG[weight || "Semi Bold"];
  if (!tier || !w) return null;
  return tier + "-" + w; // e.g. "text-sm-semibold"
}
function lookupTextStyle(name) {
  if (!_textStyleLoaded || !name) return null;
  // Tokens Studio keeps the token-set prefix, so our styles live under
  // "typography/…".  Older imports may have landed without the prefix.
  const candidates = [
    "typography/" + name,
    name,
    "pulse/typography/" + name,
  ];
  for (const c of candidates) {
    if (_textStyleCache.has(c)) return _textStyleCache.get(c);
  }
  return null;
}
async function flushPendingTextStyles() {
  if (!_pendingTextStyles.length) return 0;
  let applied = 0;
  for (const entry of _pendingTextStyles) {
    const style = lookupTextStyle(entry.styleName);
    if (!style) continue;
    try {
      if (entry.node.setTextStyleIdAsync) {
        await entry.node.setTextStyleIdAsync(style.id);
        applied++;
      }
    } catch (e) { /* node may be gone; ignore */ }
  }
  _pendingTextStyles.length = 0;
  return applied;
}

function text(content, opts = {}) {
  const t = figma.createText();
  const weight = opts.weight || "Semi Bold";
  const size = opts.size || 14;
  t.fontName = { family: "Inter", style: weight };
  t.fontSize = size;
  t.characters = content;
  // opts.colorVar is the Pulse token path (e.g. "color/gray/900"); the fill
  // gets bound to that Figma Variable when it exists, otherwise raw hex.
  if (opts.color) {
    const paints = solid(opts.color, 1, opts.colorVar);
    t.fills = paints;
    // TextNodes need the bound-variable paint applied to the character
    // range as well — setting `fills` alone doesn't propagate the
    // binding to the characters in some Figma builds.
    if (opts.colorVar && t.setRangeFills && content.length > 0) {
      try { t.setRangeFills(0, content.length, paints); } catch (e) { /* ignore */ }
    }
  }
  if (opts.letterSpacing !== undefined) t.letterSpacing = { value: opts.letterSpacing, unit: "PERCENT" };
  // Queue a text-style binding.  Caller may pass an explicit styleName
  // (e.g. "text-sm-semibold") or let us derive it from size + weight.
  const styleName = opts.styleName || resolvePulseTextStyleName(size, weight);
  if (styleName) _pendingTextStyles.push({ node: t, styleName });
  return t;
}

function autoFrame(name, direction, opts = {}) {
  const f = figma.createFrame();
  f.name = name;
  f.layoutMode = direction; // "HORIZONTAL" | "VERTICAL"
  f.primaryAxisSizingMode = opts.hug ? "AUTO" : "AUTO";
  f.counterAxisSizingMode = "AUTO";
  f.primaryAxisAlignItems = opts.align || "CENTER";
  f.counterAxisAlignItems = "CENTER";
  f.itemSpacing = opts.gap !== undefined ? opts.gap : 8;
  f.paddingLeft = opts.px !== undefined ? opts.px : 0;
  f.paddingRight = opts.px !== undefined ? opts.px : 0;
  f.paddingTop = opts.py !== undefined ? opts.py : 0;
  f.paddingBottom = opts.py !== undefined ? opts.py : 0;
  f.cornerRadius = opts.radius || 0;
  // Pulse variable bindings propagate through fillVar / strokeVar — if
  // the caller passes a token path like "color/gray/900" the paint gets
  // bound to that Figma Variable, otherwise it falls back to a raw hex.
  f.fills = opts.fill ? solid(opts.fill, 1, opts.fillVar) : [];
  if (opts.stroke) {
    f.strokes = solid(opts.stroke, 1, opts.strokeVar);
    f.strokeWeight = 1;
    f.strokeAlign = "INSIDE";
  }
  if (opts.shadow) f.effects = opts.shadow;
  return f;
}

/* ─── Button ──────────────────────────────────────────────────────── */
// Vertical gradient #FF8C45 (brand-400, top) → #E5610A (brand-600, bottom)
// — fill for the default `primary` variant. The widened stops (one step
// lighter at the top) make the gradient read as "gradient" rather than
// "polished solid" at 40px button heights.
function gradientBrandVertical() {
  const top = hexToRgb("#FF8C45");
  const bot = hexToRgb("#E5610A");
  return [{
    type: "GRADIENT_LINEAR",
    gradientTransform: [[0, 1, 0], [-1, 0, 1]],
    gradientStops: [
      { color: { r: top.r, g: top.g, b: top.b, a: 1 }, position: 0 },
      { color: { r: bot.r, g: bot.g, b: bot.b, a: 1 }, position: 1 },
    ],
  }];
}

// Vertical 3-stop hero gradient — brand-300 → brand-500 → brand-700 — for
// the `primary-hero` variant. Reserved for marketing hero CTAs.
function gradientBrandHero() {
  const top = hexToRgb("#FFA168"); // brand-300
  const mid = hexToRgb("#FF7918"); // brand-500
  const bot = hexToRgb("#BB4D08"); // brand-700
  return [{
    type: "GRADIENT_LINEAR",
    gradientTransform: [[0, 1, 0], [-1, 0, 1]],
    gradientStops: [
      { color: { r: top.r, g: top.g, b: top.b, a: 1 }, position: 0 },
      { color: { r: mid.r, g: mid.g, b: mid.b, a: 1 }, position: 0.42 },
      { color: { r: bot.r, g: bot.g, b: bot.b, a: 1 }, position: 1 },
    ],
  }];
}
// Hover variant — one brand-step darker across the three stops
function gradientBrandHeroHover() {
  const top = hexToRgb("#FF7918"); // brand-500
  const mid = hexToRgb("#E5610A"); // brand-600
  const bot = hexToRgb("#6D2D0E"); // brand-900
  return [{
    type: "GRADIENT_LINEAR",
    gradientTransform: [[0, 1, 0], [-1, 0, 1]],
    gradientStops: [
      { color: { r: top.r, g: top.g, b: top.b, a: 1 }, position: 0 },
      { color: { r: mid.r, g: mid.g, b: mid.b, a: 1 }, position: 0.42 },
      { color: { r: bot.r, g: bot.g, b: bot.b, a: 1 }, position: 1 },
    ],
  }];
}

// Composite "hero" effect stack — matches shadow-hero-brand tokens.
// 2 inner highlights (glossy top rim + bottom bevel) + 2 brand-tinted
// outer shadows (close + ambient).
const HERO_EFFECTS = [
  { type: "INNER_SHADOW", color: { r: 1, g: 1, b: 1, a: 0.40 }, offset: { x: 0, y: 1.5 },  radius: 0, spread: 0, visible: true, blendMode: "NORMAL" },
  { type: "INNER_SHADOW", color: { r: 0, g: 0, b: 0, a: 0.14 }, offset: { x: 0, y: -1.5 }, radius: 0, spread: 0, visible: true, blendMode: "NORMAL" },
  dropShadow(0, 4,  6, "#E3610A", 0.22),
  dropShadow(0, 12, 28, "#E3610A", 0.32),
];
const HERO_EFFECTS_HOVER = [
  { type: "INNER_SHADOW", color: { r: 1, g: 1, b: 1, a: 0.45 }, offset: { x: 0, y: 1.5 },  radius: 0, spread: 0, visible: true, blendMode: "NORMAL" },
  { type: "INNER_SHADOW", color: { r: 0, g: 0, b: 0, a: 0.18 }, offset: { x: 0, y: -1.5 }, radius: 0, spread: 0, visible: true, blendMode: "NORMAL" },
  dropShadow(0, 5,  8,  "#E3610A", 0.28),
  dropShadow(0, 16, 36, "#E3610A", 0.38),
];

// Hover gradient #FF7918 (brand-500, top) → #BB4D08 (brand-700, bottom)
// — hover fill for `primary`. Each stop steps one brand step darker from
// the resting state.
function gradientBrandVerticalHover() {
  const top = hexToRgb("#FF7918");
  const bot = hexToRgb("#BB4D08");
  return [{
    type: "GRADIENT_LINEAR",
    gradientTransform: [[0, 1, 0], [-1, 0, 1]],
    gradientStops: [
      { color: { r: top.r, g: top.g, b: top.b, a: 1 }, position: 0 },
      { color: { r: bot.r, g: bot.g, b: bot.b, a: 1 }, position: 1 },
    ],
  }];
}

// isLink=true → no fill/border, no shadow, text-only styling (link-* variants)
// isFilled → shadow-xs on filled variants
// varPaths point at Figma Variables created by Tokens Studio from
// figma-export/tokens.json. Null means the color has no matching token
// White now binds to color/base/white (added to tokens.json).
// Gradient stops still cannot bind to individual variables (Figma API).
const BUTTON_HIERARCHIES = [
  { id: "primary",               fillPaint: gradientBrandVertical, text: COLORS.white, textVar: "color/base/white", stroke: COLORS.brand[600],                         strokeVar: "color/brand/600" },
  { id: "primary-solid",         fill: COLORS.brand[600],  text: COLORS.white,       textVar: "color/base/white", stroke: COLORS.brand[600], fillVar: "color/brand/600",                                strokeVar: "color/brand/600" },
  // Primary hero — reserved marketing CTA. Overrides cornerRadius (26px),
  // strokeWeight (1.5), and effects (HERO_EFFECTS composite stack).
  { id: "primary-hero",          fillPaint: gradientBrandHero,     text: COLORS.white, textVar: "color/base/white", stroke: COLORS.brand[700],                         strokeVar: "color/brand/700",
    cornerRadius: 26, strokeWeight: 1.5, heroEffects: HERO_EFFECTS },
  { id: "secondary-navy",        fill: COLORS.gray[800],   text: COLORS.white,       textVar: "color/base/white", stroke: COLORS.gray[800],  fillVar: "color/gray/800",                                 strokeVar: "color/gray/800" },
  { id: "secondary-gray",        fill: COLORS.white,       text: COLORS.gray[700],   stroke: COLORS.gray[300],  fillVar: "color/base/white", textVar: "color/gray/700",       strokeVar: "color/gray/300" },
  { id: "secondary-color",       fill: COLORS.brand[50],   text: COLORS.brand[700],  stroke: COLORS.brand[50],  fillVar: "color/brand/50", textVar: "color/brand/700",      strokeVar: "color/brand/50" },
  { id: "tertiary-gray",         fill: null,               text: COLORS.gray[600],   stroke: null,                                        textVar: "color/gray/600" },
  { id: "tertiary-color",        fill: null,               text: COLORS.brand[700],  stroke: null,                                        textVar: "color/brand/700" },
  { id: "link-color",            fill: null,               text: COLORS.brand[700],  stroke: null, isLink: true,                          textVar: "color/brand/700" },
  { id: "link-gray",             fill: null,               text: COLORS.gray[600],   stroke: null, isLink: true,                          textVar: "color/gray/600" },
  { id: "destructive-primary",   fill: COLORS.error[600],  text: COLORS.white,       textVar: "color/base/white", stroke: COLORS.error[600], fillVar: "color/error/600",                                strokeVar: "color/error/600" },
  { id: "destructive-secondary", fill: COLORS.white,       text: COLORS.error[700],  stroke: COLORS.error[300], fillVar: "color/base/white", textVar: "color/error/700",      strokeVar: "color/error/300" },
  { id: "destructive-tertiary",  fill: null,               text: COLORS.error[700],  stroke: null,                                        textVar: "color/error/700" },
];

// States axis — visual states shipped as variants for designer composition
// (Loading stays as a separate boolean prop since it overlays any state)
const BUTTON_STATES = [
  { id: "default" },
  { id: "hover" },
  { id: "focused" },
  { id: "disabled" },
];

// Hover overrides per hierarchy — matches src/components/Button.tsx hover: classes
const HOVER_OVERRIDES = {
  "primary":               { fillPaint: gradientBrandVerticalHover,                                      strokeVar: "color/brand/700",      stroke: COLORS.brand[700] },
  "primary-solid":         { fill: COLORS.brand[700],  stroke: COLORS.brand[700], fillVar: "color/brand/700", strokeVar: "color/brand/700" },
  "primary-hero":          { fillPaint: gradientBrandHeroHover, stroke: COLORS.brand[700], strokeVar: "color/brand/700", heroEffects: HERO_EFFECTS_HOVER },
  "secondary-navy":        { fill: COLORS.gray[900],   stroke: COLORS.gray[900],  fillVar: "color/gray/900",  strokeVar: "color/gray/900" },
  "secondary-gray":        { fill: COLORS.gray[50],    text: COLORS.gray[800],  stroke: COLORS.gray[300], fillVar: "color/gray/50",  textVar: "color/gray/800",  strokeVar: "color/gray/300" },
  "secondary-color":       { fill: COLORS.brand[100],  text: COLORS.brand[800], stroke: COLORS.brand[100], fillVar: "color/brand/100", textVar: "color/brand/800", strokeVar: "color/brand/100" },
  "tertiary-gray":         { fill: COLORS.gray[50],    text: COLORS.gray[700],  fillVar: "color/gray/50",  textVar: "color/gray/700" },
  "tertiary-color":        { fill: COLORS.brand[50],   text: COLORS.brand[700], fillVar: "color/brand/50", textVar: "color/brand/700" },
  "link-color":            { text: COLORS.brand[800], textVar: "color/brand/800" },
  "link-gray":             { text: COLORS.gray[700],  textVar: "color/gray/700" },
  "destructive-primary":   { fill: COLORS.error[700],  stroke: COLORS.error[700], fillVar: "color/error/700", strokeVar: "color/error/700" },
  "destructive-secondary": { fill: COLORS.error[50],   text: COLORS.error[700], stroke: COLORS.error[300], fillVar: "color/error/50", textVar: "color/error/700", strokeVar: "color/error/300" },
  "destructive-tertiary":  { fill: COLORS.error[50],   text: COLORS.error[700], fillVar: "color/error/50", textVar: "color/error/700" },
};

// Focus-ring color by hierarchy family — matches focus:shadow-ring-* in Button.tsx
function focusRingHex(h) {
  if (h.id.startsWith("destructive")) return "#DC2626"; // error-600
  if (h.id.includes("gray") || h.id === "secondary-navy") return "#697586"; // gray-500
  return "#FF7918"; // brand-500 (primary / primary-solid / secondary-color / tertiary-color / link-color)
}

// 4px ring @ 24% opacity — matches shadow-ring-* tokens
function focusRingEffect(hex) {
  const c = hexToRgb(hex);
  return { type: "DROP_SHADOW", color: { r: c.r, g: c.g, b: c.b, a: 0.24 },
           offset: { x: 0, y: 0 }, radius: 0, spread: 4, visible: true, blendMode: "NORMAL" };
}

// Resolve per-state style for a hierarchy. Returns
//   { fill, fillPaint, text, stroke, fillVar, textVar, strokeVar, ring }
// The *Var fields point at Pulse token names so the call sites can bind
// paints to Figma Variables (see solid()/text() helpers).
function getStateStyle(h, stateId) {
  // Default — just mirror the hierarchy's base look
  if (stateId === "default") {
    return {
      fill: h.fill, fillPaint: h.fillPaint, text: h.text, stroke: h.stroke,
      fillVar: h.fillVar, textVar: h.textVar, strokeVar: h.strokeVar,
      heroEffects: h.heroEffects,
      ring: false,
    };
  }

  // Disabled — universal: gray fill/text/border for filled & outlined; just gray text for ghost/link
  if (stateId === "disabled") {
    if (h.isLink || h.id.startsWith("tertiary")) {
      return {
        fill: null, fillPaint: null, text: COLORS.gray[400], stroke: null,
        textVar: "color/gray/400",
        ring: false,
      };
    }
    return {
      fill: COLORS.gray[100],
      fillPaint: null,
      text: COLORS.gray[400],
      stroke: h.stroke ? COLORS.gray[200] : null,
      fillVar: "color/gray/100",
      textVar: "color/gray/400",
      strokeVar: h.stroke ? "color/gray/200" : undefined,
      ring: false,
    };
  }

  // Hover — darker-of-same-color per hierarchy
  if (stateId === "hover") {
    const o = HOVER_OVERRIDES[h.id] || {};
    return {
      fill: o.fill !== undefined ? o.fill : h.fill,
      fillPaint: o.fillPaint !== undefined ? o.fillPaint : h.fillPaint,
      text: o.text !== undefined ? o.text : h.text,
      stroke: o.stroke !== undefined ? o.stroke : h.stroke,
      fillVar:   o.fillVar   !== undefined ? o.fillVar   : h.fillVar,
      textVar:   o.textVar   !== undefined ? o.textVar   : h.textVar,
      strokeVar: o.strokeVar !== undefined ? o.strokeVar : h.strokeVar,
      heroEffects: o.heroEffects !== undefined ? o.heroEffects : h.heroEffects,
      ring: false,
    };
  }

  // Focused — base look + 4px ring effect
  if (stateId === "focused") {
    return {
      fill: h.fill, fillPaint: h.fillPaint, text: h.text, stroke: h.stroke,
      fillVar: h.fillVar, textVar: h.textVar, strokeVar: h.strokeVar,
      heroEffects: h.heroEffects,
      ring: true,
    };
  }

  return { fill: h.fill, fillPaint: h.fillPaint, text: h.text, stroke: h.stroke, ring: false };
}

// Sizes matching src/components/Button.tsx — sm 36 · md 40 · lg 44 · xl 48 · 2xl 60
const BUTTON_SIZES = [
  { id: "sm",  h: 36, px: 14, fs: 14 },
  { id: "md",  h: 40, px: 16, fs: 14 },
  { id: "lg",  h: 44, px: 18, fs: 16 },
  { id: "xl",  h: 48, px: 20, fs: 16 },
  { id: "2xl", h: 60, px: 28, fs: 18 },
];

// Base icon component — a "swappable" placeholder that shows a Plus.
// Designers click the button's Leading icon / Trailing icon property in Figma
// and pick any icon component from their file (Lucide, brand marks, custom, etc.)
function createIconBaseComponent() {
  const cmp = figma.createComponent();
  cmp.name = "Button / Icon (placeholder)";
  cmp.description = "Swap this instance to change the icon inside a Button. Designed to be replaced.";
  cmp.layoutMode = "HORIZONTAL";
  cmp.primaryAxisAlignItems = "CENTER";
  cmp.counterAxisAlignItems = "CENTER";
  cmp.primaryAxisSizingMode = "FIXED";
  cmp.counterAxisSizingMode = "FIXED";
  cmp.paddingLeft = 0; cmp.paddingRight = 0;
  cmp.paddingTop = 0; cmp.paddingBottom = 0;
  cmp.itemSpacing = 0;
  cmp.fills = [];
  cmp.cornerRadius = 0;
  cmp.resize(20, 20);

  // A gray Plus glyph as the visual — signals "swap me for a real icon"
  const plusSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#697586" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16m8-8H4"/></svg>';
  const plus = figma.createNodeFromSvg(plusSvg);
  plus.name = "glyph";
  plus.resize(20, 20);
  cmp.appendChild(plus);

  return cmp;
}

// Instance of the base icon, sized per button size, hidden by default
function createIconInstance(baseIcon, name, size) {
  const inst = baseIcon.createInstance();
  inst.name = name;
  inst.resize(size, size);
  inst.visible = false;
  return inst;
}

// Loading spinner placeholder — ring shape (kept as separate frame, toggled via Loading boolean)
function createSpinnerSlot(name, size, color) {
  const f = figma.createFrame();
  f.name = name;
  f.resize(size, size);
  f.cornerRadius = size / 2;
  f.fills = [];
  f.strokes = solid(color, 0.85);
  f.strokeWeight = Math.max(1.5, size / 10);
  f.dashPattern = [size * 0.55, size * 0.55];
  f.strokeAlign = "CENTER";
  return f;
}

// Arranges the 240 Button variants inside the ComponentSet into a
// scannable grouped grid:
//   • Each hierarchy (primary / primary-solid / secondary-navy / …) is
//     its own horizontal group with a Semi Bold text header above it.
//   • Within a group, the 5 sizes (sm → 2xl) run left-to-right as
//     columns; the 4 states (default / hover / focused / disabled) run
//     top-to-bottom as rows.
//   • Groups stack vertically down the page with a gap between them.
// Resizes the ComponentSet to fit the content.
function layoutButtonVariantGrid(set, variants) {
  // Column width per size — wide enough for the widest button at
  // that size (2xl icon-trailing can hit ~150px).
  const COL_WIDTH = { sm: 108, md: 114, lg: 124, xl: 136, "2xl": 156 };
  const COL_GAP = 20;
  const ROW_HEIGHT = 72;
  const HEADER_HEIGHT = 36;
  const GROUP_GAP = 28;
  const PAD = 48;

  // Cumulative X per column (keyed by size id)
  const colX = {};
  {
    let x = PAD;
    for (const s of BUTTON_SIZES) {
      colX[s.id] = x;
      x += COL_WIDTH[s.id] + COL_GAP;
    }
    var contentRight = x - COL_GAP; // used for set width below
  }

  const groupHeight = HEADER_HEIGHT + BUTTON_STATES.length * ROW_HEIGHT;
  const totalHeight = PAD + BUTTON_HIERARCHIES.length * (groupHeight + GROUP_GAP) - GROUP_GAP + PAD;

  // Position each variant into its (hierarchy, size, state) slot
  const nameRe = /Hierarchy=([^,]+), Size=([^,]+), State=([^,]+)/;
  for (const v of variants) {
    const m = v.name.match(nameRe);
    if (!m) continue;
    const [, hId, sId, stId] = m;
    const hIdx  = BUTTON_HIERARCHIES.findIndex(h => h.id === hId);
    const stIdx = BUTTON_STATES.findIndex(st => st.id === stId);
    if (hIdx < 0 || stIdx < 0 || colX[sId] === undefined) continue;

    const groupY = PAD + hIdx * (groupHeight + GROUP_GAP);
    v.x = colX[sId];
    v.y = groupY + HEADER_HEIGHT + stIdx * ROW_HEIGHT;
  }

  // NOTE: We previously added decorative text headers (per-hierarchy
  // labels and sm/md/lg/… column captions) inside the ComponentSet.
  // The Figma API rejects that: a COMPONENT_SET can only contain
  // COMPONENT children, so `set.appendChild(textNode)` throws
  // "Cannot move node. A COMPONENT_SET node cannot have children of
  // type other than COMPONENT". The variant panel's own axis labels
  // (Hierarchy=/Size=/State=) already serve as self-documentation, so
  // we skip the inline headers. If we want group separators later,
  // they belong OUTSIDE the ComponentSet as siblings on the page.

  // Resize the ComponentSet to fit the grid + outer padding.
  set.resize(contentRight + PAD, totalHeight);
}

async function buildButtonSet(parent) {
  // Step 1 — create the base Icon Placeholder component (used by INSTANCE_SWAP)
  const iconBase = createIconBaseComponent();
  parent.appendChild(iconBase);

  // Step 2 — build 12 hierarchies × 5 sizes × 4 states = 240 button variants
  const variants = [];
  for (const h of BUTTON_HIERARCHIES) {
    for (const s of BUTTON_SIZES) {
      for (const st of BUTTON_STATES) {
        const style = getStateStyle(h, st.id);
        const cmp = figma.createComponent();
        cmp.name = `Hierarchy=${h.id}, Size=${s.id}, State=${st.id}`;
        cmp.layoutMode = "HORIZONTAL";
        cmp.primaryAxisAlignItems = "CENTER";
        cmp.counterAxisAlignItems = "CENTER";
        cmp.primaryAxisSizingMode = "AUTO";
        cmp.counterAxisSizingMode = "FIXED";
        cmp.paddingLeft = h.isLink ? 0 : s.px;
        cmp.paddingRight = h.isLink ? 0 : s.px;
        cmp.paddingTop = 0; cmp.paddingBottom = 0;
        cmp.itemSpacing = 6;
        // Corner radius — hero hierarchy uses 26px pill; link variants are
        // flat; everything else uses 6px rounded-md.
        cmp.cornerRadius = h.cornerRadius !== undefined
          ? h.cornerRadius
          : (h.isLink ? 0 : 6);

        // Fill: solid, gradient, or none (per-state)
        if (style.fillPaint) {
          cmp.fills = style.fillPaint();
        } else if (style.fill) {
          cmp.fills = solid(style.fill, 1, style.fillVar);
        } else {
          cmp.fills = [];
        }

        // Border — gray/color secondary + destructive secondary — not on tertiary/link
        if (style.stroke) {
          cmp.strokes = solid(style.stroke, 1, style.strokeVar);
          cmp.strokeWeight = h.strokeWeight !== undefined ? h.strokeWeight : 1;
          cmp.strokeAlign = "INSIDE";
        }

        // Effects — hero hierarchy swaps SHADOW_XS for its multi-layer
        // composite (inner highlights + brand-tinted drop shadows). Focus
        // ring is additive on either stack.
        const hasFill = !!(style.fill || style.fillPaint);
        const effects = [];
        if (hasFill && !h.id.startsWith("tertiary") && !h.isLink && st.id !== "disabled") {
          if (style.heroEffects) {
            effects.push(...style.heroEffects);
          } else {
            effects.push(...SHADOW_XS);
          }
        }
        if (style.ring) {
          effects.push(focusRingEffect(focusRingHex(h)));
        }
        if (effects.length) cmp.effects = effects;

        // Layer order (auto-layout, left-to-right):
        //   1. leading-icon (INSTANCE of iconBase, hidden by default)
        //   2. spinner (hidden by default — toggled via Loading boolean)
        //   3. label (text)
        //   4. trailing-icon (INSTANCE of iconBase, hidden by default)
        const iconSize = s.fs === 18 ? 24 : 20; // 24px icon for 2xl, otherwise 20px

        const leadingIcon = createIconInstance(iconBase, "leading-icon", iconSize);
        cmp.appendChild(leadingIcon);

        const spinner = createSpinnerSlot("spinner", iconSize, style.text);
        spinner.visible = false;
        cmp.appendChild(spinner);

        const label = text("Button", { size: s.fs, weight: "Semi Bold", color: style.text, colorVar: style.textVar });
        label.name = "label";
        cmp.appendChild(label);

        const trailingIcon = createIconInstance(iconBase, "trailing-icon", iconSize);
        cmp.appendChild(trailingIcon);

        cmp.resize(cmp.width || 100, s.h);
        variants.push(cmp);
      }
    }
  }

  // Step 3 — combine into variant set
  const set = figma.combineAsVariants(variants, parent);
  set.name = "Button";
  set.description = "PULSE Button · 12 hierarchies × 5 sizes × 4 states · properties: Label, Show/pick Leading & Trailing icon, Loading";
  // Auto-layout off — we position each variant manually in a
  // grouped-grid pattern (hierarchy = group, sizes = columns,
  // states = rows) so designers can scan the whole 240-variant
  // set at a glance.
  set.layoutMode = "NONE";
  set.fills = solid(COLORS.gray[50], 1, "color/gray/50");
  set.cornerRadius = 16;
  set.strokes = solid(COLORS.gray[200], 1, "color/gray/200");
  set.strokeWeight = 1;

  layoutButtonVariantGrid(set, variants);

  /* ─── Component properties — shared across all 55 variants ─── */
  const labelProp         = set.addComponentProperty("Label",              "TEXT",          "Button");
  const showLeadingProp   = set.addComponentProperty("Show leading icon",  "BOOLEAN",       false);
  const leadingSwapProp   = set.addComponentProperty("Leading icon",       "INSTANCE_SWAP", iconBase.id);
  const showTrailingProp  = set.addComponentProperty("Show trailing icon", "BOOLEAN",       false);
  const trailingSwapProp  = set.addComponentProperty("Trailing icon",      "INSTANCE_SWAP", iconBase.id);
  const loadingProp       = set.addComponentProperty("Loading",            "BOOLEAN",       false);

  // Bind each variant's layers to the shared properties
  for (const variant of variants) {
    for (const child of variant.children) {
      if (child.name === "label") {
        child.componentPropertyReferences = { characters: labelProp };
      } else if (child.name === "leading-icon") {
        child.componentPropertyReferences = {
          visible: showLeadingProp,
          mainComponent: leadingSwapProp,
        };
      } else if (child.name === "trailing-icon") {
        child.componentPropertyReferences = {
          visible: showTrailingProp,
          mainComponent: trailingSwapProp,
        };
      } else if (child.name === "spinner") {
        child.componentPropertyReferences = { visible: loadingProp };
      }
    }
  }

  return set;
}

/* ─── Badge ───────────────────────────────────────────────────────── */
// Each tone carries the hex AND its Pulse variable path (bgVar/textVar/
// borderVar) so the paints bind to color/* variables the same way Button
// does. Unbound tones were the Badge binding gap flagged in the audit.
const BADGE_TONES = [
  { id: "gray",    bg: COLORS.gray[100],    bgVar: "color/gray/100",    text: COLORS.gray[700],    textVar: "color/gray/700",    border: COLORS.gray[200],    borderVar: "color/gray/200" },
  { id: "brand",   bg: COLORS.brand[50],    bgVar: "color/brand/50",    text: COLORS.brand[700],   textVar: "color/brand/700",   border: COLORS.brand[200],   borderVar: "color/brand/200" },
  { id: "error",   bg: COLORS.error[50],    bgVar: "color/error/50",    text: COLORS.error[700],   textVar: "color/error/700",   border: COLORS.error[300],   borderVar: "color/error/300" },
  { id: "warning", bg: COLORS.warning[50],  bgVar: "color/warning/50",  text: COLORS.warning[700], textVar: "color/warning/700", border: COLORS.warning[500], borderVar: "color/warning/500" },
  { id: "success", bg: COLORS.success[50],  bgVar: "color/success/50",  text: COLORS.success[700], textVar: "color/success/700", border: COLORS.success[500], borderVar: "color/success/500" },
  { id: "info",    bg: COLORS.blue[50],     bgVar: "color/blue/50",     text: COLORS.blue[700],    textVar: "color/blue/700",    border: COLORS.blue[500],    borderVar: "color/blue/500" },
  { id: "ai",      bg: COLORS.purple[50],   bgVar: "color/purple/50",   text: COLORS.purple[700],  textVar: "color/purple/700",  border: COLORS.purple[500],  borderVar: "color/purple/500" },
];

async function buildBadgeSet(parent) {
  const variants = [];
  for (const t of BADGE_TONES) {
    const cmp = figma.createComponent();
    cmp.name = `tone=${t.id}`;
    cmp.layoutMode = "HORIZONTAL";
    cmp.primaryAxisSizingMode = "AUTO";
    cmp.counterAxisSizingMode = "AUTO";
    cmp.paddingLeft = 10; cmp.paddingRight = 10;
    cmp.cornerRadius = 9999;  // pill
    cmp.fills = solid(t.bg, 1, t.bgVar);
    cmp.strokes = solid(t.border, 1, t.borderVar); cmp.strokeWeight = 1; cmp.strokeAlign = "INSIDE";
    const label = text(t.id.charAt(0).toUpperCase() + t.id.slice(1), { size: 12, weight: "Medium", color: t.text, colorVar: t.textVar });
    cmp.appendChild(label);
    cmp.resize(cmp.width || 80, 24);
    cmp.counterAxisSizingMode = "FIXED";
    variants.push(cmp);
  }
  const set = figma.combineAsVariants(variants, parent);
  set.name = "Badge";
  set.layoutMode = "HORIZONTAL";
  set.itemSpacing = 12;
  set.paddingTop = 24; set.paddingBottom = 24; set.paddingLeft = 24; set.paddingRight = 24;
  set.fills = solid(COLORS.gray[50]);
  set.cornerRadius = 12;
  return set;
}

/* ─── Avatar ──────────────────────────────────────────────────────── */
const AVATAR_SIZES = [
  { id: "xs",  px: 24, fs: 10 },
  { id: "sm",  px: 32, fs: 12 },
  { id: "md",  px: 40, fs: 14 },
  { id: "lg",  px: 48, fs: 16 },
  { id: "xl",  px: 56, fs: 18 },
  { id: "2xl", px: 64, fs: 20 },
];

async function buildAvatarSet(parent) {
  const variants = [];
  for (const s of AVATAR_SIZES) {
    const cmp = figma.createComponent();
    cmp.name = `size=${s.id}`;
    cmp.resize(s.px, s.px);
    cmp.cornerRadius = s.px / 2;
    cmp.fills = solid(COLORS.brand[500], 1, "color/brand/500");
    cmp.clipsContent = true;
    cmp.layoutMode = "HORIZONTAL";
    cmp.primaryAxisAlignItems = "CENTER";
    cmp.counterAxisAlignItems = "CENTER";
    cmp.primaryAxisSizingMode = "FIXED";
    cmp.counterAxisSizingMode = "FIXED";
    const label = text("OR", { size: s.fs, weight: "Semi Bold", color: COLORS.white, colorVar: "color/base/white" });
    cmp.appendChild(label);
    variants.push(cmp);
  }
  const set = figma.combineAsVariants(variants, parent);
  set.name = "Avatar";
  set.layoutMode = "HORIZONTAL";
  set.primaryAxisAlignItems = "MIN";
  set.counterAxisAlignItems = "MAX";
  set.itemSpacing = 16;
  set.paddingTop = 24; set.paddingBottom = 24; set.paddingLeft = 24; set.paddingRight = 24;
  set.fills = solid(COLORS.gray[50]);
  set.cornerRadius = 12;
  return set;
}

/* ─── Input ───────────────────────────────────────────────────────── */
async function buildInput(parent) {
  const cmp = figma.createComponent();
  cmp.name = "Input / default";
  cmp.layoutMode = "HORIZONTAL";
  cmp.primaryAxisSizingMode = "FIXED";
  cmp.counterAxisSizingMode = "FIXED";
  cmp.paddingLeft = 14; cmp.paddingRight = 14;
  cmp.itemSpacing = 8;
  cmp.cornerRadius = 8;
  cmp.fills = solid(COLORS.white, 1, "color/base/white");
  cmp.strokes = solid(COLORS.gray[300], 1, "color/gray/300"); cmp.strokeWeight = 1; cmp.strokeAlign = "INSIDE";
  cmp.effects = SHADOW_XS;
  cmp.resize(320, 40);
  const placeholder = text("Placeholder", { size: 16, weight: "Regular", color: COLORS.gray[500], colorVar: "color/gray/500" });
  cmp.appendChild(placeholder);
  parent.appendChild(cmp);
  return cmp;
}

/* ─── Card ────────────────────────────────────────────────────────── */
/* ─── Card ────────────────────────────────────────────────────────
   Surface primitive · mirrors src/components/Card.tsx contentVariants:
   - elevation · flat | xs (default) | sm | md | lg
   - radius    · md | lg | xl (default) | 2xl
   - bg-white · 1px gray-200 border
   Produces a 5×4 = 20-variant ComponentSet. Each specimen is empty
   (no header/content/footer) — this is the surface base; pattern cards
   (stat, feature, profile …) are separate components built on top.
   --------------------------------------------------------------- */
const CARD_ELEVATIONS = [
  { id: "flat", shadow: [] },
  { id: "xs",   shadow: [dropShadow(0, 1,  2, "#101828", 0.05)] },
  { id: "sm",   shadow: [
      dropShadow(0, 1, 2, "#101828", 0.06),
      dropShadow(0, 1, 3, "#101828", 0.10),
    ] },
  { id: "md",   shadow: [
      { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.06 }, offset: { x: 0, y: 2 },  radius: 4,  spread: -2, visible: true, blendMode: "NORMAL" },
      { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.10 }, offset: { x: 0, y: 4 },  radius: 8,  spread: -2, visible: true, blendMode: "NORMAL" },
    ] },
  { id: "lg",   shadow: [
      { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.03 }, offset: { x: 0, y: 4 },  radius: 6,  spread: -2, visible: true, blendMode: "NORMAL" },
      { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.08 }, offset: { x: 0, y: 12 }, radius: 16, spread: -4, visible: true, blendMode: "NORMAL" },
    ] },
];

const CARD_RADII = [
  { id: "md",  value: 6  },
  { id: "lg",  value: 8  },
  { id: "xl",  value: 12 }, // default
  { id: "2xl", value: 16 },
];

const CARD_SPECIMEN_W = 240;
const CARD_SPECIMEN_H = 140;

function buildCardSpecimen(elevation, radius) {
  const surface = figma.createFrame();
  surface.name = "surface";
  surface.resize(CARD_SPECIMEN_W, CARD_SPECIMEN_H);
  surface.cornerRadius = radius.value;
  surface.fills = solid(COLORS.white, 1, "color/base/white");
  surface.strokes = solid(COLORS.gray[200], 1, "color/gray/200");
  surface.strokeWeight = 1;
  surface.strokeAlign = "INSIDE";
  surface.effects = elevation.shadow;
  return surface;
}

// Documentation block builders — mirror the Pulse Showcase presentation
// so a designer landing on this page sees the same framing as the web doc.

function buildCardHeadingBlock() {
  const frame = autoFrame("heading", "VERTICAL", { gap: 10, fill: null });
  frame.primaryAxisSizingMode = "AUTO";
  frame.counterAxisSizingMode = "AUTO";
  const title = text("Card", { size: 36, weight: "Semi Bold", color: COLORS.gray[900], colorVar: "color/gray/900" });
  title.name = "title";
  title.textAutoResize = "HEIGHT";
  frame.appendChild(title);
  const subtitle = text(
    "Surface primitive · 5 elevations × 4 radii · composable Header / Content / Footer",
    { size: 16, weight: "Regular", color: COLORS.gray[600], colorVar: "color/gray/600" },
  );
  subtitle.name = "subtitle";
  subtitle.textAutoResize = "HEIGHT";
  frame.appendChild(subtitle);
  return frame;
}

function buildCardPrincipleBlock() {
  const frame = autoFrame("design-principle", "VERTICAL", {
    gap: 8, px: 24, py: 20, radius: 12,
    fill: COLORS.brand[50], fillVar: "color/brand/50",
  });
  frame.primaryAxisSizingMode = "AUTO";
  frame.counterAxisSizingMode = "FIXED";
  frame.resize(5 * CARD_SPECIMEN_W + 4 * 40 + 2 * 40, frame.height);

  const eyebrow = text("DESIGN PRINCIPLE", {
    size: 11, weight: "Semi Bold", color: COLORS.brand[700], colorVar: "color/brand/700",
    letterSpacing: 8,
  });
  eyebrow.name = "eyebrow";
  eyebrow.textAutoResize = "HEIGHT";
  frame.appendChild(eyebrow);

  const body = text(
    "Pulse treats the card as a surface, not a layout. It carries elevation, a radius, a 1-px border, and a white ground — nothing else. Content shape comes from the slots you compose inside: CardHeader, CardContent, CardFooter. Pick the lowest elevation that reads — bump up one level only on hover.",
    { size: 14, weight: "Regular", color: COLORS.gray[800], colorVar: "color/gray/800" },
  );
  body.name = "body";
  body.textAutoResize = "HEIGHT";
  body.layoutAlign = "STRETCH";
  frame.appendChild(body);
  return frame;
}

function buildCardLegendBlock() {
  // Renders a small key under the variant grid: "Rows: radius · Columns: elevation"
  const frame = autoFrame("legend", "HORIZONTAL", {
    gap: 24, px: 20, py: 14, radius: 8,
    fill: COLORS.white, fillVar: "color/base/white",
    stroke: COLORS.gray[200], strokeVar: "color/gray/200",
  });
  frame.primaryAxisSizingMode = "AUTO";
  frame.counterAxisSizingMode = "FIXED";
  frame.counterAxisAlignItems = "CENTER";
  frame.resize(5 * CARD_SPECIMEN_W + 4 * 40 + 2 * 40, frame.height);

  const pair = (label, value) => {
    const row = autoFrame("pair", "HORIZONTAL", { gap: 8, fill: null });
    row.primaryAxisSizingMode = "AUTO";
    row.counterAxisSizingMode = "AUTO";
    row.counterAxisAlignItems = "CENTER";
    const l = text(label, { size: 11, weight: "Semi Bold", color: COLORS.gray[500], colorVar: "color/gray/500", letterSpacing: 8 });
    l.textAutoResize = "HEIGHT";
    row.appendChild(l);
    const v = text(value, { size: 13, weight: "Medium", color: COLORS.gray[800], colorVar: "color/gray/800" });
    v.textAutoResize = "HEIGHT";
    row.appendChild(v);
    return row;
  };
  frame.appendChild(pair("ROWS", "Radius · md → lg → xl (default) → 2xl"));
  frame.appendChild(pair("COLUMNS", "Elevation · flat → xs (default) → sm → md → lg"));
  return frame;
}

function buildCardUsageBlock() {
  const outer = autoFrame("usage", "HORIZONTAL", {
    gap: 24, px: 24, py: 20, radius: 12,
    fill: COLORS.white, fillVar: "color/base/white",
    stroke: COLORS.gray[200], strokeVar: "color/gray/200",
  });
  outer.primaryAxisSizingMode = "AUTO";
  outer.counterAxisSizingMode = "FIXED";
  outer.resize(5 * CARD_SPECIMEN_W + 4 * 40 + 2 * 40, outer.height);

  const column = (eyebrowText, eyebrowColor, eyebrowColorVar, lines) => {
    const col = autoFrame("col", "VERTICAL", { gap: 10, fill: null });
    col.primaryAxisSizingMode = "AUTO";
    col.counterAxisSizingMode = "FIXED";
    col.layoutAlign = "STRETCH";
    col.layoutGrow = 1;

    const eyebrow = text(eyebrowText, {
      size: 11, weight: "Semi Bold", color: eyebrowColor, colorVar: eyebrowColorVar, letterSpacing: 8,
    });
    eyebrow.textAutoResize = "HEIGHT";
    col.appendChild(eyebrow);

    for (const line of lines) {
      const li = text(`·  ${line}`, {
        size: 13, weight: "Regular", color: COLORS.gray[700], colorVar: "color/gray/700",
      });
      li.textAutoResize = "HEIGHT";
      li.layoutAlign = "STRETCH";
      col.appendChild(li);
    }
    return col;
  };

  outer.appendChild(column(
    "WHEN TO USE",
    COLORS.success[700], "color/success/700",
    [
      "Wrap any grouped content that needs a visual boundary",
      "Dashboard tiles, settings panels, list items with structure",
      "Interactive cards where the whole surface is the click target",
      "Pick xs as the resting elevation; bump to md on hover",
    ],
  ));
  outer.appendChild(column(
    "WHEN NOT TO USE",
    COLORS.error[700], "color/error/700",
    [
      "A plain section of a page — use spacing + a divider instead",
      "Inside another card at the same elevation (shadows cancel)",
      "Full-bleed content that spans the viewport — cards need breathing room",
      "Decorative emphasis — use color or typography, not a wrapper",
    ],
  ));

  return outer;
}

// Dimension-showcase sections — mirror the web Cards page sections so
// a designer can see each dimension's values side by side with mono
// captions, not just as variant-panel entries.

function buildCardSectionHeader(title, subtitle, propPill) {
  const bar = autoFrame("section-header", "HORIZONTAL", {
    gap: 24, px: 24, py: 20, radius: 0,
    fill: COLORS.white, fillVar: "color/base/white",
  });
  bar.primaryAxisSizingMode = "AUTO";
  bar.counterAxisSizingMode = "FIXED";
  bar.counterAxisAlignItems = "CENTER";
  bar.primaryAxisAlignItems = "SPACE_BETWEEN";
  bar.layoutAlign = "STRETCH";

  const col = autoFrame("meta", "VERTICAL", { gap: 4, fill: null });
  col.primaryAxisSizingMode = "AUTO";
  col.counterAxisSizingMode = "AUTO";
  col.layoutGrow = 1;
  const eyebrow = text(title, { size: 11, weight: "Semi Bold", color: COLORS.gray[500], colorVar: "color/gray/500", letterSpacing: 8 });
  eyebrow.textAutoResize = "HEIGHT";
  col.appendChild(eyebrow);
  const sub = text(subtitle, { size: 14, weight: "Regular", color: COLORS.gray[600], colorVar: "color/gray/600" });
  sub.textAutoResize = "HEIGHT";
  col.appendChild(sub);
  bar.appendChild(col);

  if (propPill) {
    const pill = autoFrame("pill", "HORIZONTAL", {
      gap: 0, px: 8, py: 4, radius: 4,
      fill: COLORS.gray[100], fillVar: "color/gray/100",
    });
    pill.primaryAxisSizingMode = "AUTO";
    pill.counterAxisSizingMode = "AUTO";
    pill.appendChild(text(propPill, { size: 12, weight: "Medium", color: COLORS.gray[700], colorVar: "color/gray/700" }));
    bar.appendChild(pill);
  }
  return bar;
}

// One specimen with caption underneath (shared by Elevation / Radius /
// Interactive / Explicit state). `fillHex` overrides the surface fill
// (used for the pressed state).
function buildCaptionedSpecimen({ shadow, radius, w, h, caption, sub, isDefault, fillHex, fillVar }) {
  const col = autoFrame("specimen", "VERTICAL", { gap: 16, fill: null });
  col.primaryAxisSizingMode = "AUTO";
  col.counterAxisSizingMode = "AUTO";
  col.counterAxisAlignItems = "CENTER";

  const surface = figma.createFrame();
  surface.name = "surface";
  surface.resize(w, h);
  surface.cornerRadius = radius;
  surface.fills = solid(fillHex || COLORS.white, 1, fillVar || "color/base/white");
  surface.strokes = solid(COLORS.gray[200], 1, "color/gray/200");
  surface.strokeWeight = 1;
  surface.strokeAlign = "INSIDE";
  surface.effects = shadow || [];
  col.appendChild(surface);

  const captionRow = autoFrame("caption-row", "HORIZONTAL", { gap: 8, fill: null });
  captionRow.primaryAxisSizingMode = "AUTO";
  captionRow.counterAxisSizingMode = "AUTO";
  captionRow.counterAxisAlignItems = "CENTER";
  const cap = text(caption, { size: 13, weight: "Medium", color: COLORS.gray[900], colorVar: "color/gray/900" });
  cap.textAutoResize = "HEIGHT";
  captionRow.appendChild(cap);
  if (isDefault) {
    const chip = autoFrame("default-chip", "HORIZONTAL", {
      gap: 0, px: 6, py: 2, radius: 4,
      fill: COLORS.gray[200], fillVar: "color/gray/200",
    });
    chip.primaryAxisSizingMode = "AUTO";
    chip.counterAxisSizingMode = "AUTO";
    chip.appendChild(text("DEFAULT", { size: 9, weight: "Semi Bold", color: COLORS.gray[700], colorVar: "color/gray/700", letterSpacing: 8 }));
    captionRow.appendChild(chip);
  }
  col.appendChild(captionRow);

  if (sub) {
    const s = text(sub, { size: 12, weight: "Regular", color: COLORS.gray[600], colorVar: "color/gray/600" });
    s.textAutoResize = "HEIGHT";
    col.appendChild(s);
  }
  return col;
}

function buildCardDimensionFrame({ title, subtitle, propPill, specimens, ground }) {
  // Outer container: section header on white, then a gray-100 ground with
  // a horizontal row of specimens. Matches the Shadows & blurs / Cards
  // page section pattern in the web Showcase.
  const outer = autoFrame("dimension", "VERTICAL", {
    gap: 0, radius: 12,
    fill: COLORS.white, fillVar: "color/base/white",
    stroke: COLORS.gray[200], strokeVar: "color/gray/200",
  });
  outer.primaryAxisSizingMode = "AUTO";
  outer.counterAxisSizingMode = "FIXED";
  outer.clipsContent = true;
  outer.resize(5 * CARD_SPECIMEN_W + 4 * 40 + 2 * 40, outer.height);

  outer.appendChild(buildCardSectionHeader(title, subtitle, propPill));

  // Divider
  const div = figma.createFrame();
  div.name = "divider";
  div.resize(outer.width, 1);
  div.fills = solid(COLORS.gray[200], 1, "color/gray/200");
  div.layoutAlign = "STRETCH";
  outer.appendChild(div);

  const stage = autoFrame("stage", "HORIZONTAL", {
    gap: 32, px: 40, py: 48, radius: 0,
    fill: ground || COLORS.gray[100], fillVar: "color/gray/100",
  });
  stage.primaryAxisSizingMode = "AUTO";
  stage.counterAxisSizingMode = "AUTO";
  stage.counterAxisAlignItems = "CENTER";
  stage.primaryAxisAlignItems = "CENTER";
  stage.layoutAlign = "STRETCH";
  for (const s of specimens) stage.appendChild(s);
  outer.appendChild(stage);

  return outer;
}

function buildCardElevationSection() {
  const specimens = CARD_ELEVATIONS.map(el => buildCaptionedSpecimen({
    shadow: el.shadow,
    radius: 12, // show elevations at default xl radius
    w: 180, h: 110,
    caption: el.id,
    sub: el.id === "flat" ? "shadow-none" : `shadow-${el.id}`,
    isDefault: el.id === "xs",
  }));
  return buildCardDimensionFrame({
    title: "ELEVATION",
    subtitle: "From flat for in-page tables to lg for floating overlays",
    propPill: "elevation",
    specimens,
  });
}

function buildCardRadiusSection() {
  // Show at default xs elevation so radius is the variable
  const xsShadow = CARD_ELEVATIONS.find(e => e.id === "xs").shadow;
  const specimens = CARD_RADII.map(r => buildCaptionedSpecimen({
    shadow: xsShadow,
    radius: r.value,
    w: 180, h: 110,
    caption: r.id,
    sub: `${r.value}px`,
    isDefault: r.id === "xl",
  }));
  return buildCardDimensionFrame({
    title: "RADIUS",
    subtitle: "Match the card radius to the hierarchy it anchors — bigger cards wear bigger corners",
    propPill: "radius",
    specimens,
  });
}

function buildCardInteractiveSection() {
  // Show each hover-target shadow at its applied state (resting view of the
  // hover result) — same approach the web page uses.
  const sm  = CARD_ELEVATIONS.find(e => e.id === "sm").shadow;
  const md  = CARD_ELEVATIONS.find(e => e.id === "md").shadow;
  const lg  = CARD_ELEVATIONS.find(e => e.id === "lg").shadow;
  const glow = [{
    type: "DROP_SHADOW",
    color: { r: 255/255, g: 121/255, b: 24/255, a: 0.35 },
    offset: { x: 0, y: 0 }, radius: 24, spread: 0,
    visible: true, blendMode: "NORMAL",
  }];
  const defs = [
    { shadow: sm,  caption: "Subtle",     sub: "shadow-xs → sm",    propValue: 'hoverElevation="sm"' },
    { shadow: md,  caption: "Standard",   sub: "shadow-xs → md",    propValue: 'hoverElevation="md"',   isDefault: true },
    { shadow: lg,  caption: "Prominent",  sub: "shadow-xs → lg",    propValue: 'hoverElevation="lg"' },
    { shadow: glow,caption: "Brand glow", sub: "shadow-xs → glow",  propValue: 'hoverElevation="glow-brand"' },
  ];
  const specimens = defs.map(d => {
    const col = buildCaptionedSpecimen({
      shadow: d.shadow, radius: 12, w: 180, h: 110,
      caption: d.caption, sub: d.sub, isDefault: d.isDefault,
    });
    // append the propValue line in brand text
    const pv = text(d.propValue, { size: 11, weight: "Medium", color: COLORS.brand[700], colorVar: "color/brand/700" });
    pv.textAutoResize = "HEIGHT";
    col.appendChild(pv);
    return col;
  });
  return buildCardDimensionFrame({
    title: "INTERACTIVE",
    subtitle: "Every target resolves to a shadow token — the grid shows each card at its hover state so you can compare at rest",
    propPill: "hoverElevation",
    specimens,
  });
}

function buildCardExplicitStateSection() {
  const xsShadow = CARD_ELEVATIONS.find(e => e.id === "xs").shadow;
  const innerSm = [{
    type: "INNER_SHADOW",
    color: { r: 16/255, g: 24/255, b: 40/255, a: 0.06 },
    offset: { x: 0, y: 2 }, radius: 4, spread: 0,
    visible: true, blendMode: "NORMAL",
  }];
  const defaultCol = buildCaptionedSpecimen({
    shadow: xsShadow, radius: 12, w: 220, h: 120,
    caption: "Default", sub: "Resting surface",
  });
  defaultCol.appendChild(text("<Card>", { size: 11, weight: "Medium", color: COLORS.gray[700], colorVar: "color/gray/700" }));

  const pressedCol = buildCaptionedSpecimen({
    shadow: innerSm, radius: 12, w: 220, h: 120,
    caption: "Pressed", sub: "shadow-inner-sm · bg-gray-50",
    fillHex: COLORS.gray[50], fillVar: "color/gray/50",
  });
  const pv = text("<Card pressed>", { size: 11, weight: "Medium", color: COLORS.brand[700], colorVar: "color/brand/700" });
  pv.textAutoResize = "HEIGHT";
  pressedCol.appendChild(pv);

  return buildCardDimensionFrame({
    title: "EXPLICIT STATE",
    subtitle: "Not a hover transition — a prop you set when the card is selected, pinned, or active",
    propPill: "pressed",
    specimens: [defaultCol, pressedCol],
  });
}

async function buildCard(parent) {
  // Documentation siblings land in `parent` before and after the ComponentSet
  // so a designer opening this page sees the same framing as the Showcase.

  parent.appendChild(buildCardHeadingBlock());
  parent.appendChild(buildCardPrincipleBlock());

  // Per-dimension showcase sections (mirrors the web Cards page)
  parent.appendChild(buildCardElevationSection());
  parent.appendChild(buildCardRadiusSection());
  parent.appendChild(buildCardInteractiveSection());
  parent.appendChild(buildCardExplicitStateSection());

  const variants = [];
  // Order outer loop by radius so same-radius rows appear together in
  // the wrapped grid (one row per radius, 5 elevations across).
  for (const radius of CARD_RADII) {
    for (const elevation of CARD_ELEVATIONS) {
      const cmp = figma.createComponent();
      cmp.name = `Elevation=${elevation.id}, Radius=${radius.id}`;
      cmp.layoutMode = "VERTICAL";
      cmp.primaryAxisSizingMode = "AUTO";
      cmp.counterAxisSizingMode = "AUTO";
      cmp.itemSpacing = 0;
      cmp.fills = [];
      cmp.appendChild(buildCardSpecimen(elevation, radius));
      variants.push(cmp);
    }
  }
  const set = figma.combineAsVariants(variants, parent);
  set.name = "Card";
  // Horizontal wrap so the 20 variants read as a 5-col × 4-row grid.
  set.layoutMode = "HORIZONTAL";
  try { set.layoutWrap = "WRAP"; } catch (e) {}
  set.itemSpacing = 40;
  set.counterAxisSpacing = 40;
  set.paddingLeft = set.paddingRight = 40;
  set.paddingTop = set.paddingBottom = 40;
  set.primaryAxisSizingMode = "FIXED";
  set.counterAxisSizingMode = "AUTO";
  set.cornerRadius = 12;
  set.fills = solid(COLORS.gray[100], 1, "color/gray/100");
  // Pin width so exactly 5 columns fit: 5 × 240 + 4 × 40 gaps + 2 × 40 padding
  set.resize(5 * CARD_SPECIMEN_W + 4 * 40 + 2 * 40, set.height);

  parent.appendChild(buildCardLegendBlock());
  parent.appendChild(buildCardUsageBlock());

  await flushPendingTextStyles();
  return set;
}

/* ─── Tooltip ─────────────────────────────────────────────────────
   Mirrors src/components/Tooltip.tsx:
   - 2 variants (dark / light)
   - 3 sizes (sm / md / lg) with px/py/fs matching the cva variants
   - 4 sides (top / right / bottom / left) determining arrow position
   - shadow-md Tailwind drop shadow
   - 11×5 arrow (Radix TooltipPrimitive.Arrow defaults)
   --------------------------------------------------------------- */
// bgVar / textVar / borderVar bind the bubble's paints to Pulse
// variables. White now binds to color/base/white (added in tokens.json).
const TOOLTIP_VARIANTS = [
  { id: "dark",  bg: COLORS.gray[900], bgVar: "color/gray/900", text: COLORS.white,     textVar: "color/base/white", border: null,             borderVar: null },
  { id: "light", bg: COLORS.white,     bgVar: "color/base/white", text: COLORS.gray[900], textVar: "color/gray/900",  border: COLORS.gray[200], borderVar: "color/gray/200" },
];
const TOOLTIP_SIZES = [
  { id: "sm", px: 10, py: 6,  fs: 12 }, // Tailwind px-2.5 py-1.5 text-xs
  { id: "md", px: 12, py: 8,  fs: 12 }, // Tailwind px-3   py-2   text-xs
  { id: "lg", px: 14, py: 10, fs: 14 }, // Tailwind px-3.5 py-2.5 text-sm
];
// For each side we need to know:
//   layout     — HORIZONTAL means arrow stacks beside bubble (left/right)
//   arrowFirst — put arrow before bubble in children order
//   path       — SVG path for the arrow pointing *toward* the trigger
//   arrowW, arrowH — arrow bounding box
const TOOLTIP_SIDES = [
  { id: "top",    layout: "VERTICAL",   arrowFirst: false, arrowW: 11, arrowH: 5,
    path: "M 0 0 L 11 0 L 5.5 5 Z" }, // apex points down
  { id: "bottom", layout: "VERTICAL",   arrowFirst: true,  arrowW: 11, arrowH: 5,
    path: "M 0 5 L 11 5 L 5.5 0 Z" }, // apex points up
  { id: "left",   layout: "HORIZONTAL", arrowFirst: false, arrowW: 5,  arrowH: 11,
    path: "M 0 0 L 0 11 L 5 5.5 Z" }, // apex points right
  { id: "right",  layout: "HORIZONTAL", arrowFirst: true,  arrowW: 5,  arrowH: 11,
    path: "M 5 0 L 5 11 L 0 5.5 Z" }, // apex points left
];
// Tailwind shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)
const TOOLTIP_SHADOW = [
  dropShadow(0, 4, 6, "#000000", 0.1),
  dropShadow(0, 2, 4, "#000000", 0.06),
];

// Mode axis — matches TT_MODES in preview/index.html playground
// basic         : single text label (<Tooltip content="...">)
// description   : title + description stacked (TooltipRich)
// shortcut      : title + kbd chips inline right (TooltipRich)
// full          : title + shortcut inline + description stacked (TooltipRich)
const TOOLTIP_MODES = [
  { id: "basic" },
  { id: "description" },
  { id: "shortcut" },
  { id: "full" },
];

// Build a small kbd chip row (e.g. "⌘ S") — matches TooltipRich kbdBase styling
function buildShortcutRow(variant) {
  const row = autoFrame("shortcut", "HORIZONTAL", { gap: 2, fill: null });
  row.primaryAxisSizingMode = "AUTO";
  row.counterAxisSizingMode = "AUTO";
  const kbdBg     = variant.id === "light" ? COLORS.gray[100] : COLORS.gray[800];
  const kbdText   = variant.id === "light" ? COLORS.gray[600] : COLORS.gray[300];
  const kbdBorder = variant.id === "light" ? COLORS.gray[200] : COLORS.gray[700];
  for (const key of ["⌘", "S"]) {
    const chip = autoFrame("kbd", "HORIZONTAL", {
      px: 4, py: 0, radius: 3, fill: kbdBg, stroke: kbdBorder,
    });
    chip.primaryAxisSizingMode = "AUTO";
    chip.counterAxisSizingMode = "AUTO";
    chip.minWidth = 16;
    const t = text(key, { size: 10, weight: "Medium", color: kbdText });
    chip.appendChild(t);
    row.appendChild(chip);
  }
  return row;
}

// Build the inner bubble content based on mode. Returns the parent bubble frame.
function buildTooltipBubble(mode, size, variant) {
  const bubble = autoFrame("bubble", "HORIZONTAL", {
    px: size.px, py: size.py,
    radius: 6,
    fill: variant.bg,     fillVar: variant.bgVar,
    stroke: variant.border, strokeVar: variant.borderVar,
    shadow: TOOLTIP_SHADOW,
  });
  bubble.primaryAxisSizingMode = "AUTO";
  bubble.counterAxisSizingMode = "AUTO";

  // ─ Basic — single text label
  if (mode === "basic") {
    const label = text("Tooltip", { size: size.fs, weight: "Medium", color: variant.text, colorVar: variant.textVar });
    label.name = "label";
    bubble.appendChild(label);
    return bubble;
  }

  // ─ Rich modes — stack vertically
  bubble.layoutMode = "VERTICAL";
  bubble.counterAxisAlignItems = "MIN";
  bubble.itemSpacing = 4;
  const descColor    = variant.id === "light" ? COLORS.gray[600] : COLORS.gray[300];
  const descColorVar = variant.id === "light" ? "color/gray/600"  : "color/gray/300";

  // Title row — "Semi Bold" title + optional shortcut chips on the right
  const titleRow = autoFrame("title-row", "HORIZONTAL", { gap: 12, fill: null });
  titleRow.primaryAxisSizingMode = "AUTO";
  titleRow.counterAxisSizingMode = "AUTO";
  titleRow.counterAxisAlignItems = "CENTER";
  const title = text("Save your changes", { size: size.fs, weight: "Semi Bold", color: variant.text, colorVar: variant.textVar });
  title.name = "label";
  titleRow.appendChild(title);
  if (mode === "shortcut" || mode === "full") {
    titleRow.appendChild(buildShortcutRow(variant));
  }
  bubble.appendChild(titleRow);

  if (mode === "description" || mode === "full") {
    const desc = text(
      "Persists to draft. You can still discard before publishing.",
      { size: size.fs, weight: "Regular", color: descColor, colorVar: descColorVar }
    );
    desc.name = "description";
    bubble.appendChild(desc);
  }

  return bubble;
}

function createTooltipArrow(side, variant) {
  const vec = figma.createVector();
  vec.name = "arrow";
  vec.resize(side.arrowW, side.arrowH);
  vec.vectorPaths = [{ windingRule: "NONZERO", data: side.path }];
  vec.fills = solid(variant.bg, 1, variant.bgVar);
  if (variant.border) {
    vec.strokes = solid(variant.border, 1, variant.borderVar);
    vec.strokeWeight = 1;
    vec.strokeAlign = "INSIDE";
  }
  return vec;
}

async function buildTooltipSet(parent) {
  const variants = [];
  for (const v of TOOLTIP_VARIANTS) {
    for (const s of TOOLTIP_SIZES) {
      for (const side of TOOLTIP_SIDES) {
        for (const m of TOOLTIP_MODES) {
          const cmp = figma.createComponent();
          cmp.name = `Variant=${v.id}, Size=${s.id}, Side=${side.id}, Mode=${m.id}`;
          cmp.layoutMode = side.layout;
          cmp.primaryAxisAlignItems = "CENTER";
          cmp.counterAxisAlignItems = "CENTER";
          cmp.primaryAxisSizingMode = "AUTO";
          cmp.counterAxisSizingMode = "AUTO";
          cmp.itemSpacing = 0;
          cmp.fills = [];

          // Bubble body — basic (single line) or rich (title + description + shortcut)
          const bubble = buildTooltipBubble(m.id, s, v);

          const arrow = createTooltipArrow(side, v);

          if (side.arrowFirst) {
            cmp.appendChild(arrow);
            cmp.appendChild(bubble);
          } else {
            cmp.appendChild(bubble);
            cmp.appendChild(arrow);
          }

          cmp.primaryAxisSizingMode = "AUTO";
          cmp.counterAxisSizingMode = "AUTO";
          variants.push(cmp);
        }
      }
    }
  }

  // Step 2 — combine into variant set
  const set = figma.combineAsVariants(variants, parent);
  set.name = "Tooltip";
  set.description = "PULSE Tooltip · 2 variants × 3 sizes × 4 sides × 4 modes · property: Label";
  set.layoutMode = "VERTICAL";
  set.primaryAxisSizingMode = "AUTO";
  set.counterAxisSizingMode = "AUTO";
  set.itemSpacing = 24;
  set.paddingTop = 48; set.paddingBottom = 48; set.paddingLeft = 48; set.paddingRight = 48;
  set.fills = solid(COLORS.gray[50]);
  set.cornerRadius = 16;
  set.strokes = solid(COLORS.gray[200]);
  set.strokeWeight = 1;

  // Shared editable Label text property — recursive since rich modes nest the
  // title node inside a title-row inside the bubble
  const labelProp = set.addComponentProperty("Label", "TEXT", "Tooltip");
  function bindLabel(node) {
    if (node.name === "label" && node.type === "TEXT") {
      node.componentPropertyReferences = { characters: labelProp };
      return;
    }
    if ("children" in node) {
      for (const child of node.children) bindLabel(child);
    }
  }
  for (const variant of variants) bindLabel(variant);

  return set;
}

/* ─── Toast ───────────────────────────────────────────────────────
   Mirrors src/components/Toast.tsx + the 15 edge cases in the
   Showcase. Variant axes let designers compose every case directly:

   - Layout : Compact (hug 240..560) / Full width (fill container)
   - Intent : Info / Success / Warning / Error / Neutral (no icon)
   - Action : None / Text / Primary / Close / Text + Close
   - State  : Default / Loading (spinner swap) / Busy (action spins)

   Component properties (TEXT + BOOLEAN) let designers edit subject,
   message, action label, and the count pill without detaching.
   --------------------------------------------------------------- */

const TOAST_LAYOUTS = [
  { id: "compact",    label: "Compact",    padX: 16, minW: 240, maxW: 560, fill: false, actionPadX: 18 },
  { id: "full-width", label: "Full width", padX: 20, minW: 320, maxW: 960, fill: true,  actionPadX: 20 },
];

// Semantic colors matching src/components/Toast.tsx (intent icon strokes)
// `varPath` is the Figma variable path created by Tokens Studio when the
// user imports figma-export/tokens.json. Fills get bound to it when
// present, otherwise the raw hex falls through.
const TOAST_INTENTS = [
  { id: "info",    label: "Info",    hasIcon: true,  color: "#1570EF", varPath: "color/blue/600",    glyph: "i" },
  { id: "success", label: "Success", hasIcon: true,  color: "#059669", varPath: "color/success/600", glyph: "✓" },
  // warning-700 — 600 fails WCAG 3:1 against white
  { id: "warning", label: "Warning", hasIcon: true,  color: "#A16207", varPath: "color/warning/700", glyph: "!" },
  { id: "error",   label: "Error",   hasIcon: true,  color: "#DC2626", varPath: "color/error/600",   glyph: "✕" },
  { id: "neutral", label: "Neutral", hasIcon: false, color: COLORS.gray[500], varPath: "color/gray/500", glyph: "" },
];

const TOAST_ACTIONS = [
  { id: "none",           label: "None",           text: false, primary: false, close: false },
  { id: "text",           label: "Text",           text: true,  primary: false, close: false },
  { id: "primary",        label: "Primary",        text: false, primary: true,  close: false },
  { id: "close",          label: "Close",          text: false, primary: false, close: true  },
  { id: "text-and-close", label: "Text + Close",   text: true,  primary: false, close: true  },
];

const TOAST_STATES = [
  { id: "default", label: "Default", spinner: false, actionBusy: false },
  { id: "loading", label: "Loading", spinner: true,  actionBusy: false },
  { id: "busy",    label: "Busy",    spinner: false, actionBusy: true  },
];

// Tailwind shadow-lg · matches the React component
const TOAST_SHADOW = [
  dropShadow(0, 4,  6, "#101828", 0.03),
  dropShadow(0, 12, 16, "#101828", 0.08),
];

// ─── Helpers — simple, auto-sized, no STRETCH/layoutGrow gymnastics ─────

// 20px colored disc with a glyph placeholder — designers swap for a real
// Lucide icon via the Lucide Figma plugin (same pattern as Button).
function createToastIcon(intent) {
  const badge = figma.createFrame();
  badge.name = "icon";
  // Order matters: layoutMode + FIXED sizing BEFORE resize, otherwise
  // AUTO sizing collapses the frame to 0x0 when children get added.
  badge.layoutMode = "HORIZONTAL";
  badge.primaryAxisAlignItems = "CENTER";
  badge.counterAxisAlignItems = "CENTER";
  badge.primaryAxisSizingMode = "FIXED";
  badge.counterAxisSizingMode = "FIXED";
  badge.resize(20, 20);
  badge.cornerRadius = 10;
  badge.fills = solid(intent.color, 1, intent.varPath);
  if (intent.glyph) {
    const g = text(intent.glyph, { size: 11, weight: "Bold", color: COLORS.white, colorVar: "color/base/white" });
    badge.appendChild(g);
  }
  return badge;
}

function createToastSpinner() {
  return createSpinnerSlot("spinner", 20, COLORS.gray[500]);
}

// Count pill (×N) — rounded gray chip, toggled by the Show-count prop.
function createToastCountPill() {
  const pill = autoFrame("count", "HORIZONTAL", {
    px: 8, py: 2, radius: 9999, fill: COLORS.gray[100], gap: 0,
  });
  pill.primaryAxisSizingMode = "AUTO";
  pill.counterAxisSizingMode = "AUTO";
  pill.primaryAxisAlignItems = "CENTER";
  pill.counterAxisAlignItems = "CENTER";
  pill.visible = false;
  const t = text("×2", { size: 12, weight: "Semi Bold", color: COLORS.gray[700], colorVar: "color/gray/700" });
  t.name = "count-label";
  pill.appendChild(t);
  return pill;
}

// Message row — subject (bold) and message (regular gray-600)
function createToastMessageRow() {
  const row = autoFrame("message-row", "HORIZONTAL", { gap: 4, fill: null });
  row.primaryAxisSizingMode = "AUTO";
  row.counterAxisSizingMode = "AUTO";
  row.primaryAxisAlignItems = "MIN";
  row.counterAxisAlignItems = "CENTER";
  const subject = text("Saved.", { size: 14, weight: "Semi Bold", color: COLORS.gray[900], colorVar: "color/gray/900" });
  subject.name = "subject";
  row.appendChild(subject);
  const message = text("Your changes are safe.", { size: 14, weight: "Regular", color: COLORS.gray[600], colorVar: "color/gray/600" });
  message.name = "message";
  row.appendChild(message);
  return row;
}

// 1px vertical divider. Regular (non-autolayout) frame with explicit size
// so the parent HORIZONTAL auto-layout accepts it without any STRETCH
// trickery — the height matches the toast's natural 48px content rail.
function createVerticalDivider() {
  const d = figma.createFrame();
  d.name = "divider";
  d.resize(1, 48);
  d.fills = solid(COLORS.gray[200], 1, "color/gray/200");
  return d;
}

// Action zones — text (divider-separated) OR inset primary CTA
function createToastTextAction(busy, padX) {
  const wrap = autoFrame("action", "HORIZONTAL", {
    px: padX, py: 14, fill: null, gap: 8,
  });
  wrap.primaryAxisSizingMode = "AUTO";
  wrap.counterAxisSizingMode = "AUTO";
  wrap.primaryAxisAlignItems = "CENTER";
  wrap.counterAxisAlignItems = "CENTER";
  const label = text("Retry", { size: 14, weight: "Semi Bold", color: COLORS.gray[900], colorVar: "color/gray/900" });
  label.name = "action-label";
  wrap.appendChild(label);
  if (busy) wrap.opacity = 0.6;
  return wrap;
}

function createToastPrimaryCTA(busy) {
  const inset = autoFrame("action", "HORIZONTAL", {
    px: 8, py: 6, fill: null, gap: 0,
  });
  inset.primaryAxisSizingMode = "AUTO";
  inset.counterAxisSizingMode = "AUTO";
  inset.primaryAxisAlignItems = "CENTER";
  inset.counterAxisAlignItems = "CENTER";
  const btn = autoFrame("primary-cta", "HORIZONTAL", {
    px: 14, py: 8, radius: 8, fill: null, shadow: SHADOW_XS, gap: 0,
  });
  btn.fills = gradientBrandVertical();
  btn.strokes = solid(COLORS.brand[600], 1, "color/brand/600");
  btn.strokeWeight = 1;
  btn.strokeAlign = "INSIDE";
  btn.primaryAxisSizingMode = "AUTO";
  btn.counterAxisSizingMode = "AUTO";
  btn.primaryAxisAlignItems = "CENTER";
  btn.counterAxisAlignItems = "CENTER";
  const label = text("Update rates", { size: 14, weight: "Semi Bold", color: COLORS.white, colorVar: "color/base/white" });
  label.name = "action-label";
  btn.appendChild(label);
  if (busy) btn.opacity = 0.6;
  inset.appendChild(btn);
  return inset;
}

// Close zone — 32px X button
function createToastClose() {
  const wrap = autoFrame("close", "HORIZONTAL", {
    px: 12, py: 12, fill: null, gap: 0,
  });
  wrap.primaryAxisSizingMode = "AUTO";
  wrap.counterAxisSizingMode = "AUTO";
  wrap.primaryAxisAlignItems = "CENTER";
  wrap.counterAxisAlignItems = "CENTER";
  const x = text("✕", { size: 14, weight: "Medium", color: COLORS.gray[500], colorVar: "color/gray/500" });
  x.name = "close-glyph";
  wrap.appendChild(x);
  return wrap;
}

async function buildToastSet(parent) {
  const variants = [];
  for (const layout of TOAST_LAYOUTS) {
    for (const intent of TOAST_INTENTS) {
      for (const action of TOAST_ACTIONS) {
        for (const state of TOAST_STATES) {
          const cmp = figma.createComponent();
          cmp.name = `Layout=${layout.label}, Intent=${intent.label}, Action=${action.label}, State=${state.label}`;

          // Plain HORIZONTAL auto-layout, both axes AUTO. Matches the
          // Tooltip builder pattern exactly — no resize, no STRETCH, no
          // layoutGrow. The toast hugs its content; the ComponentSet
          // stacks variants vertically.
          cmp.layoutMode = "HORIZONTAL";
          cmp.primaryAxisAlignItems = "MIN";
          cmp.counterAxisAlignItems = "CENTER";
          cmp.primaryAxisSizingMode = "AUTO";
          cmp.counterAxisSizingMode = "AUTO";
          cmp.itemSpacing = 0;
          cmp.cornerRadius = 12;
          cmp.fills = solid(COLORS.white, 1, "color/base/white");
          cmp.strokes = solid(COLORS.gray[200], 1, "color/gray/200");
          cmp.strokeWeight = 1;
          cmp.strokeAlign = "INSIDE";
          cmp.effects = TOAST_SHADOW;

          // Content rail — icon + message + count pill
          const rail = autoFrame("content", "HORIZONTAL", {
            px: layout.padX, py: 12, gap: 10, fill: null,
          });
          rail.primaryAxisSizingMode = "AUTO";
          rail.counterAxisSizingMode = "AUTO";
          rail.primaryAxisAlignItems = "MIN";
          rail.counterAxisAlignItems = "CENTER";

          const icon = createToastIcon(intent);
          icon.visible = intent.hasIcon && !state.spinner;
          rail.appendChild(icon);
          const spinner = createToastSpinner();
          spinner.visible = state.spinner;
          rail.appendChild(spinner);

          rail.appendChild(createToastMessageRow());
          rail.appendChild(createToastCountPill());

          cmp.appendChild(rail);

          // Action zone
          if (action.text) {
            cmp.appendChild(createVerticalDivider());
            cmp.appendChild(createToastTextAction(state.actionBusy, layout.actionPadX));
          } else if (action.primary) {
            cmp.appendChild(createToastPrimaryCTA(state.actionBusy));
          }

          // Close zone (hidden during loading)
          if (action.close && !state.spinner) {
            cmp.appendChild(createVerticalDivider());
            cmp.appendChild(createToastClose());
          }

          variants.push(cmp);
        }
      }
    }
  }

  // Combine into the variant set, stacked vertically
  const set = figma.combineAsVariants(variants, parent);
  set.name = "Toast";
  set.description =
    "PULSE Toast · 2 layouts × 5 intents × 5 action types × 3 states · properties: Subject, Message, Action label, Show count, Count";
  set.layoutMode = "VERTICAL";
  set.primaryAxisSizingMode = "AUTO";
  set.counterAxisSizingMode = "AUTO";
  set.primaryAxisAlignItems = "MIN";
  set.counterAxisAlignItems = "MIN";
  set.itemSpacing = 12;
  set.paddingTop = 32; set.paddingBottom = 32; set.paddingLeft = 32; set.paddingRight = 32;
  set.fills = solid(COLORS.gray[50], 1, "color/gray/50");
  set.cornerRadius = 16;
  set.strokes = solid(COLORS.gray[200], 1, "color/gray/200");
  set.strokeWeight = 1;

  // Shared component properties (recursive binding)
  const subjectProp   = set.addComponentProperty("Subject",      "TEXT",    "Saved.");
  const messageProp   = set.addComponentProperty("Message",      "TEXT",    "Your changes are safe.");
  const actionProp    = set.addComponentProperty("Action label", "TEXT",    "Retry");
  const showCountProp = set.addComponentProperty("Show count",   "BOOLEAN", false);
  const countProp     = set.addComponentProperty("Count",        "TEXT",    "×2");

  function bindToast(node) {
    if (node.type === "TEXT") {
      if (node.name === "subject")      node.componentPropertyReferences = { characters: subjectProp };
      if (node.name === "message")      node.componentPropertyReferences = { characters: messageProp };
      if (node.name === "action-label") node.componentPropertyReferences = { characters: actionProp };
      if (node.name === "count-label")  node.componentPropertyReferences = { characters: countProp };
    }
    if (node.name === "count") {
      node.componentPropertyReferences = { visible: showCountProp };
    }
    if ("children" in node) {
      for (const child of node.children) bindToast(child);
    }
  }
  for (const variant of variants) bindToast(variant);

  return set;
}

/* ─── Dialog ──────────────────────────────────────────────────────
   Mirrors src/components/Dialog.tsx:
   - 4 sizes (sm 400 / md 480 / lg 600 / xl 720)
   - 2 tones (default / destructive) — destructive turns title red
   - Always-visible top-right close button
   - White surface, gray-200 border, shadow-xl, rounded 12
   --------------------------------------------------------------- */
const DIALOG_SIZES = [
  { id: "sm", width: 400 },
  { id: "md", width: 480 },
  { id: "lg", width: 600 },
  { id: "xl", width: 720 },
];
const DIALOG_TONES = [
  { id: "default",     titleColor: COLORS.gray[900],  titleColorVar: "color/gray/900",  ctaFill: COLORS.brand[600], ctaFillVar: "color/brand/600", ctaBorder: COLORS.brand[600], ctaBorderVar: "color/brand/600", ctaLabel: "Save changes" },
  { id: "destructive", titleColor: COLORS.error[700], titleColorVar: "color/error/700", ctaFill: COLORS.error[600], ctaFillVar: "color/error/600", ctaBorder: COLORS.error[600], ctaBorderVar: "color/error/600", ctaLabel: "Delete" },
];

const DIALOG_SHADOW = [
  { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.08 }, offset: { x: 0, y: 20 }, radius: 24, spread: -4, visible: true, blendMode: "NORMAL" },
  { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.03 }, offset: { x: 0, y: 8  }, radius:  8, spread: -4, visible: true, blendMode: "NORMAL" },
];

function buildDialogCloseButton() {
  const btn = autoFrame("close", "HORIZONTAL", {
    px: 6, py: 6, gap: 0, radius: 8, fill: null,
  });
  btn.primaryAxisSizingMode = "FIXED";
  btn.counterAxisSizingMode = "FIXED";
  btn.resize(32, 32);
  btn.primaryAxisAlignItems = "CENTER";
  btn.counterAxisAlignItems = "CENTER";
  const glyph = figma.createVector();
  glyph.name = "x";
  glyph.resize(20, 20);
  glyph.vectorPaths = [{ windingRule: "NONZERO", data: "M 15 5 L 5 15 M 5 5 L 15 15" }];
  glyph.strokes = solid(COLORS.gray[500], 1, "color/gray/500");
  glyph.strokeWeight = 2;
  glyph.strokeCap = "ROUND";
  btn.appendChild(glyph);
  return btn;
}

function buildDialogSurface(size, tone) {
  const dlg = autoFrame("Dialog", "VERTICAL", {
    gap: 0, radius: 12,
    fill: COLORS.white, fillVar: "color/base/white",
    stroke: COLORS.gray[200], strokeVar: "color/gray/200",
    shadow: DIALOG_SHADOW,
  });
  dlg.primaryAxisSizingMode = "AUTO";
  dlg.counterAxisSizingMode = "FIXED";
  dlg.resize(size.width, dlg.height);

  // Header
  const header = autoFrame("Header", "HORIZONTAL", { gap: 0, fill: null });
  header.layoutAlign = "STRETCH";
  header.primaryAxisSizingMode = "AUTO";
  header.counterAxisSizingMode = "FIXED";
  header.paddingLeft = 24;
  header.paddingRight = 16;
  header.paddingTop = 24;
  header.paddingBottom = 16;
  header.counterAxisAlignItems = "MIN";

  const titleBlock = autoFrame("TitleBlock", "VERTICAL", { gap: 4, fill: null });
  titleBlock.layoutGrow = 1;
  titleBlock.primaryAxisSizingMode = "AUTO";
  titleBlock.counterAxisSizingMode = "FIXED";
  const title = text(
    tone.id === "destructive" ? "Delete workspace" : "Publish changes",
    { size: 18, weight: "Semi Bold", color: tone.titleColor, colorVar: tone.titleColorVar }
  );
  title.name = "title";
  title.layoutSizingHorizontal = "FILL";
  title.textAutoResize = "HEIGHT";
  titleBlock.appendChild(title);
  const desc = text(
    tone.id === "destructive"
      ? "This cannot be undone. All flows, models and reports will be permanently deleted."
      : "3 changes will be published to production. This will be visible to all customers.",
    { size: 14, weight: "Regular", color: COLORS.gray[600], colorVar: "color/gray/600" }
  );
  desc.name = "description";
  desc.layoutSizingHorizontal = "FILL";
  desc.textAutoResize = "HEIGHT";
  titleBlock.appendChild(desc);
  header.appendChild(titleBlock);
  header.appendChild(buildDialogCloseButton());
  dlg.appendChild(header);

  // Body — hidden on sm (confirmation style), visible on md/lg/xl
  if (size.id !== "sm") {
    const body = autoFrame("Body", "VERTICAL", { gap: 0, fill: null });
    body.layoutAlign = "STRETCH";
    body.primaryAxisSizingMode = "AUTO";
    body.counterAxisSizingMode = "FIXED";
    body.paddingLeft = 24;
    body.paddingRight = 24;
    body.paddingTop = 8;
    body.paddingBottom = 8;
    const bodyText = text(
      "Review the changes carefully. A changelog entry will be generated automatically after you publish.",
      { size: 14, weight: "Regular", color: COLORS.gray[700], colorVar: "color/gray/700" }
    );
    bodyText.layoutSizingHorizontal = "FILL";
  bodyText.textAutoResize = "HEIGHT";
    body.appendChild(bodyText);
    dlg.appendChild(body);
  }

  // Footer
  const footer = autoFrame("Footer", "HORIZONTAL", { gap: 12, fill: null });
  footer.layoutAlign = "STRETCH";
  footer.primaryAxisSizingMode = "AUTO";
  footer.counterAxisSizingMode = "FIXED";
  footer.paddingLeft = 24;
  footer.paddingRight = 24;
  footer.paddingTop = 16;
  footer.paddingBottom = 24;
  footer.primaryAxisAlignItems = "MAX";

  const cancelBtn = autoFrame("cancel", "HORIZONTAL", {
    px: 16, py: 10, gap: 6, radius: 8,
    fill: COLORS.white, fillVar: "color/base/white",
    stroke: COLORS.gray[300], strokeVar: "color/gray/300",
    shadow: SHADOW_XS,
  });
  cancelBtn.primaryAxisSizingMode = "AUTO";
  cancelBtn.counterAxisSizingMode = "AUTO";
  cancelBtn.appendChild(text("Cancel", { size: 14, weight: "Semi Bold", color: COLORS.gray[700], colorVar: "color/gray/700" }));
  footer.appendChild(cancelBtn);

  const ctaBtn = autoFrame("cta", "HORIZONTAL", {
    px: 16, py: 10, gap: 6, radius: 8,
    fill: tone.ctaFill, fillVar: tone.ctaFillVar,
    stroke: tone.ctaBorder, strokeVar: tone.ctaBorderVar,
    shadow: SHADOW_XS,
  });
  ctaBtn.primaryAxisSizingMode = "AUTO";
  ctaBtn.counterAxisSizingMode = "AUTO";
  ctaBtn.appendChild(text(tone.ctaLabel, { size: 14, weight: "Semi Bold", color: COLORS.white, colorVar: "color/base/white" }));
  footer.appendChild(ctaBtn);

  dlg.appendChild(footer);
  return dlg;
}

async function buildDialogSet(parent) {
  const variants = [];
  for (const size of DIALOG_SIZES) {
    for (const tone of DIALOG_TONES) {
      const cmp = figma.createComponent();
      cmp.name = `Size=${size.id}, Tone=${tone.id}`;
      cmp.layoutMode = "VERTICAL";
      cmp.primaryAxisSizingMode = "AUTO";
      cmp.counterAxisSizingMode = "AUTO";
      cmp.itemSpacing = 0;
      cmp.fills = [];
      cmp.appendChild(buildDialogSurface(size, tone));
      variants.push(cmp);
    }
  }
  const set = figma.combineAsVariants(variants, parent);
  set.name = "Dialog";
  set.layoutMode = "VERTICAL";
  set.itemSpacing = 32;
  set.paddingLeft = set.paddingRight = 32;
  set.paddingTop = set.paddingBottom = 32;
  set.primaryAxisSizingMode = "AUTO";
  set.counterAxisSizingMode = "AUTO";
  set.cornerRadius = 12;
  set.fills = solid(COLORS.gray[50], 1, "color/gray/50");
  await flushPendingTextStyles();
  return set;
}

/* ─── Popover ─────────────────────────────────────────────────────
   Mirrors src/components/Popover.tsx:
   - 3 sizes (sm 224 / md 288 / lg 320)
   - Arrow off/on
   - White surface, gray-200 border, shadow-lg, rounded 8
   --------------------------------------------------------------- */
const POPOVER_SHADOW = [
  { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.08 }, offset: { x: 0, y: 12 }, radius: 16, spread: -4, visible: true, blendMode: "NORMAL" },
  { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.03 }, offset: { x: 0, y: 4  }, radius:  6, spread: -2, visible: true, blendMode: "NORMAL" },
];

/* ─── Shared Popover primitives ─── */

function pvAvatarInitials(initials) {
  const av = autoFrame("avatar", "HORIZONTAL", {
    gap: 0, radius: 999, fill: COLORS.gray[100], fillVar: "color/gray/100",
    px: 0, py: 0,
  });
  av.resize(32, 32);
  av.primaryAxisAlignItems = "CENTER";
  av.counterAxisAlignItems = "CENTER";
  const t = text(initials, { size: 11, weight: "Semi Bold", color: COLORS.gray[700], colorVar: "color/gray/700" });
  av.appendChild(t);
  return av;
}

function pvCheckbox(state) {
  // state: true | false | "indeterminate"
  const on = state === true || state === "indeterminate";
  const box = autoFrame("checkbox", "HORIZONTAL", {
    gap: 0, radius: 4,
    fill: on ? COLORS.brand[500] : COLORS.white,
    fillVar: on ? "color/brand/500" : "color/base/white",
    stroke: on ? COLORS.brand[500] : COLORS.gray[300],
    strokeVar: on ? "color/brand/500" : "color/gray/300",
  });
  box.resize(16, 16);
  box.primaryAxisAlignItems = "CENTER";
  box.counterAxisAlignItems = "CENTER";
  if (state === true) {
    // Checkmark rendered as a Unicode ✓ in white — avoids SVG vector-path
    // parsing issues and renders consistently across Figma zoom levels.
    const tick = text("✓", { size: 11, weight: "Bold", color: COLORS.white, colorVar: "color/base/white" });
    tick.name = "tick";
    box.appendChild(tick);
  } else if (state === "indeterminate") {
    const bar = figma.createFrame();
    bar.name = "indeterminate";
    bar.resize(8, 2);
    bar.fills = solid(COLORS.white, 1, "color/base/white");
    bar.cornerRadius = 1;
    box.appendChild(bar);
  }
  return box;
}

function pvToggle(on) {
  const track = autoFrame("toggle", "HORIZONTAL", {
    gap: 0, radius: 999,
    fill: on ? COLORS.brand[500] : COLORS.gray[300],
    fillVar: on ? "color/brand/500" : "color/gray/300",
  });
  track.resize(32, 18);
  track.counterAxisAlignItems = "CENTER";
  track.paddingLeft = track.paddingRight = 2;
  track.primaryAxisAlignItems = on ? "MAX" : "MIN";
  const knob = figma.createFrame();
  knob.name = "knob";
  knob.resize(14, 14);
  knob.cornerRadius = 999;
  knob.fills = solid(COLORS.white, 1, "color/base/white");
  track.appendChild(knob);
  return track;
}

function pvRadio(selected) {
  const ring = autoFrame("radio", "HORIZONTAL", {
    gap: 0, radius: 999,
    fill: COLORS.white, fillVar: "color/base/white",
    stroke: selected ? COLORS.brand[500] : COLORS.gray[300],
    strokeVar: selected ? "color/brand/500" : "color/gray/300",
  });
  ring.resize(16, 16);
  ring.primaryAxisAlignItems = "CENTER";
  ring.counterAxisAlignItems = "CENTER";
  if (selected) {
    const dot = figma.createFrame();
    dot.name = "dot";
    dot.resize(8, 8);
    dot.cornerRadius = 999;
    dot.fills = solid(COLORS.brand[500], 1, "color/brand/500");
    ring.appendChild(dot);
  }
  return ring;
}

function pvSeparator() {
  const sep = figma.createFrame();
  sep.name = "separator";
  sep.resize(1, 1);
  sep.fills = solid(COLORS.gray[200], 1, "color/gray/200");
  // layoutSizingHorizontal=FILL applied by caller via fillH() after appendChild
  return sep;
}

function pvSectionLabel(label) {
  const t = text(label, { size: 11, weight: "Semi Bold", color: COLORS.gray[500], colorVar: "color/gray/500" });
  t.name = "section-label";
  t.textAutoResize = "HEIGHT";
  // layoutSizingHorizontal=FILL applied by caller via fillH() after appendChild
  return t;
}

// Minimal Lucide-style icon set rendered via inline SVG so Figma gets real
// vector glyphs (not grey squares). Each key is the Lucide icon name; the
// path strings use only commas/spaces as separators (no implicit SVG
// separators like "H4a2"), which Figma's path parser accepts.
const ICON_SVGS = {
  "user":       '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  "settings":   '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  "user-plus":  '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>',
  "plus":       '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  "log-out":    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  "search":     '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  "chevron-right": '<polyline points="9 18 15 12 9 6"/>',
  "moon":       '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  "edit":       '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  "copy":       '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  "archive":    '<polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/>',
  "share":      '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
  "download":   '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  "trash":      '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  "check":        '<polyline points="20 6 9 17 4 12"/>',
  "check-square": '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  "clock":        '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  "layers":       '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
};

function pvRealIcon(name, size, hex) {
  const stroke = hex || "#697586";
  const body = ICON_SVGS[name] || ICON_SVGS["plus"];
  const svg = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + stroke + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  const node = figma.createNodeFromSvg(svg);
  node.name = name;
  node.resize(size, size);
  return node;
}

function pvIconPlaceholder(iconColor, iconColorVar) {
  // Retained for callers that still want a neutral swap target; now renders
  // a real "image" glyph instead of a hollow square.
  return pvRealIcon("plus", 16, rgbToHex(iconColor));
}

function rgbToHex(c) {
  const to = (v) => Math.round(v * 255).toString(16).padStart(2, "0");
  return "#" + to(c.r) + to(c.g) + to(c.b);
}

/* ─── Popover row builders (one per `kind`) ─── */

// Helper: safely apply horizontal-FILL after node is in an auto-layout parent.
// Figma throws if layoutSizingHorizontal is set on a node with no auto-layout parent.
function fillH(parent, child) {
  parent.appendChild(child);
  try { child.layoutSizingHorizontal = "FILL"; } catch (e) {}
  if (child.type !== "TEXT") {
    try { child.layoutSizingVertical = "HUG"; } catch (e) {}
  }
  return child;
}

// Map item labels → Lucide icon name so rows show the right glyph.
const LABEL_TO_ICON = {
  "View profile": "user",
  "Settings":     "settings",
  "Add account":  "user-plus",
  "Create team":  "plus",
  "Sign out":     "log-out",
  "Dark mode":    "moon",
};

function pvRowIcon(label, iconName) {
  const row = autoFrame("row-icon", "HORIZONTAL", { gap: 10, px: 10, py: 8, radius: 6, fill: null });
  row.counterAxisAlignItems = "CENTER";
  const name = iconName || LABEL_TO_ICON[label] || "plus";
  row.appendChild(pvRealIcon(name, 16, "#697586"));
  const lbl = text(label, { size: 14, weight: "Medium", color: COLORS.gray[700], colorVar: "color/gray/700" });
  lbl.name = "label";
  lbl.textAutoResize = "HEIGHT";
  fillH(row, lbl);
  return row;
}

function pvRowCheckbox(spec) {
  const row = autoFrame("row-check", "HORIZONTAL", { gap: 10, px: 10, py: 8, radius: 6, fill: null });
  row.counterAxisAlignItems = "CENTER";
  const state = spec.indeterminate ? "indeterminate" : !!spec.checked;
  row.appendChild(pvCheckbox(state));
  const lbl = text(spec.label, { size: 14, weight: "Medium", color: COLORS.gray[700], colorVar: "color/gray/700" });
  lbl.name = "label";
  lbl.textAutoResize = "HEIGHT";
  fillH(row, lbl);
  if (spec.hasChevron) {
    const chev = pvRealIcon("chevron-right", 14, "#98a2b3");
    chev.name = "chevron";
    row.appendChild(chev);
  }
  return row;
}

function pvRowToggle(spec) {
  const row = autoFrame("row-toggle", "HORIZONTAL", { gap: 10, px: 10, py: 8, radius: 6, fill: null });
  row.counterAxisAlignItems = "CENTER";
  const col = autoFrame("label-col", "VERTICAL", { gap: 2, fill: null });
  col.counterAxisAlignItems = "MIN";
  fillH(row, col);
  const lbl = text(spec.label, { size: 14, weight: "Medium", color: COLORS.gray[700], colorVar: "color/gray/700" });
  lbl.name = "label";
  lbl.textAutoResize = "HEIGHT";
  fillH(col, lbl);
  if (spec.desc) {
    const d = text(spec.desc, { size: 12, weight: "Regular", color: COLORS.gray[500], colorVar: "color/gray/500" });
    d.name = "description";
    d.textAutoResize = "HEIGHT";
    fillH(col, d);
  }
  row.appendChild(pvToggle(spec.on));
  return row;
}

function pvRowContact(spec) {
  const row = autoFrame("row-contact", "HORIZONTAL", { gap: 12, px: 10, py: 8, radius: 8, fill: null });
  row.counterAxisAlignItems = "CENTER";
  row.appendChild(pvAvatarInitials(spec.initials));
  const col = autoFrame("label-col", "VERTICAL", { gap: 0, fill: null });
  col.counterAxisAlignItems = "MIN";
  fillH(row, col);
  const name = text(spec.name, { size: 14, weight: "Semi Bold", color: COLORS.gray[900], colorVar: "color/gray/900" });
  name.name = "name";
  name.textAutoResize = "HEIGHT";
  fillH(col, name);
  const email = text(spec.email, { size: 13, weight: "Regular", color: COLORS.gray[500], colorVar: "color/gray/500" });
  email.name = "email";
  email.textAutoResize = "HEIGHT";
  fillH(col, email);
  return row;
}

function pvRowAccount(spec) {
  // Account-switcher row: smaller avatar + name/email + radio
  const row = autoFrame("row-account", "HORIZONTAL", { gap: 10, px: 10, py: 8, radius: 6, fill: null });
  row.counterAxisAlignItems = "CENTER";
  const av = pvAvatarInitials(spec.initials);
  av.resize(28, 28);
  row.appendChild(av);
  const col = autoFrame("label-col", "VERTICAL", { gap: 0, fill: null });
  col.counterAxisAlignItems = "MIN";
  fillH(row, col);
  const name = text(spec.name, { size: 14, weight: "Medium", color: COLORS.gray[900], colorVar: "color/gray/900" });
  name.name = "name";
  name.textAutoResize = "HEIGHT";
  fillH(col, name);
  const email = text(spec.email, { size: 11, weight: "Regular", color: COLORS.gray[500], colorVar: "color/gray/500" });
  email.name = "email";
  email.textAutoResize = "HEIGHT";
  fillH(col, email);
  row.appendChild(pvRadio(spec.selected));
  return row;
}

function pvAccountHeader(spec) {
  const header = autoFrame("account-header", "HORIZONTAL", { gap: 12, px: 10, py: 8, radius: 0, fill: null });
  header.counterAxisAlignItems = "CENTER";
  const av = pvAvatarInitials(spec.initials);
  av.resize(40, 40);
  header.appendChild(av);
  const col = autoFrame("meta", "VERTICAL", { gap: 1, fill: null });
  col.counterAxisAlignItems = "MIN";
  fillH(header, col);
  const title = text(spec.name, { size: 14, weight: "Semi Bold", color: COLORS.gray[900], colorVar: "color/gray/900" });
  title.name = "title";
  title.textAutoResize = "HEIGHT";
  fillH(col, title);
  const sub = text(spec.sub, { size: 12, weight: "Regular", color: COLORS.gray[500], colorVar: "color/gray/500" });
  sub.name = "sub";
  sub.textAutoResize = "HEIGHT";
  fillH(col, sub);
  return header;
}

function pvSearchField(placeholder) {
  const field = autoFrame("search", "HORIZONTAL", {
    gap: 8, px: 10, py: 8, radius: 6,
    fill: COLORS.gray[50], fillVar: "color/gray/50",
    stroke: COLORS.gray[200], strokeVar: "color/gray/200",
  });
  field.counterAxisAlignItems = "CENTER";
  field.appendChild(pvRealIcon("search", 16, "#98a2b3"));
  const ph = text(placeholder, { size: 13, weight: "Regular", color: COLORS.gray[500], colorVar: "color/gray/500" });
  ph.name = "placeholder";
  ph.textAutoResize = "HEIGHT";
  fillH(field, ph);
  return field;
}

function pvFooterButton(label) {
  const btn = autoFrame("footer-button", "HORIZONTAL", {
    gap: 8, px: 12, py: 8, radius: 8,
    fill: COLORS.white, fillVar: "color/base/white",
    stroke: COLORS.gray[300], strokeVar: "color/gray/300",
    shadow: SHADOW_XS,
  });
  btn.primaryAxisAlignItems = "CENTER";
  btn.counterAxisAlignItems = "CENTER";
  btn.appendChild(pvRealIcon("log-out", 16, "#697586"));
  const t = text(label, { size: 13, weight: "Semi Bold", color: COLORS.gray[700], colorVar: "color/gray/700" });
  t.name = "label";
  t.textAutoResize = "HEIGHT";
  btn.appendChild(t);
  return btn;
}

/* ─── Popover patterns (one per Storybook showcase) ─── */

const POPOVER_PATTERNS = [
  { id: "combobox", width: 288, items: [
    { kind: "search",  placeholder: "Search by name or email" },
    { kind: "contact", initials: "PN", name: "Priya Nair",    email: "priya@scienaptic.ai" },
    { kind: "contact", initials: "AS", name: "Arjun Shah",    email: "arjun@scienaptic.ai" },
    { kind: "contact", initials: "MI", name: "Meera Iyer",    email: "meera@scienaptic.ai" },
    { kind: "contact", initials: "VM", name: "Vikram Menon",  email: "vikram@scienaptic.ai" },
  ]},
  { id: "multi-select", width: 288, items: [
    { kind: "section-label", text: "Status" },
    { kind: "check", label: "Active",         checked: true  },
    { kind: "check", label: "Pending review", checked: true  },
    { kind: "check", label: "Archived",       checked: false },
    { kind: "check", label: "Rejected",       checked: false },
  ]},
  { id: "toggles", width: 288, items: [
    { kind: "toggle", label: "Auto-save",          desc: "Save every 30 seconds", on: true  },
    { kind: "toggle", label: "Keyboard shortcuts", desc: "Show hints in menus",   on: true  },
    { kind: "toggle", label: "Beta features",      desc: "Opt in to experiments", on: false },
  ]},
  { id: "account", width: 288, items: [
    { kind: "account-header", initials: "SK", name: "PRO account", sub: "Renews 10 August 2028" },
    { kind: "icon-row", label: "View profile" },
    { kind: "icon-row", label: "Settings" },
    { kind: "toggle",   label: "Dark mode", on: false },
    { kind: "separator" },
    { kind: "section-label", text: "Switch account" },
    { kind: "account-row", initials: "SK", name: "Sathish Kumar", email: "sathish@scienaptic.ai", selected: true  },
    { kind: "account-row", initials: "PN", name: "Priya Nair",    email: "priya@scienaptic.ai",   selected: false },
    { kind: "icon-row", label: "Add account" },
    { kind: "separator" },
    { kind: "footer-button", label: "Sign out" },
  ]},
  { id: "workspace", width: 288, items: [
    { kind: "section-label", text: "Teams" },
    { kind: "check", label: "Scienaptic Research", indeterminate: true, hasChevron: true },
    { kind: "check", label: "Shared team",         checked: true  },
    { kind: "check", label: "Personal workspace",  checked: false },
    { kind: "separator" },
    { kind: "icon-row", label: "Create team" },
  ]},
];

function buildPopoverPatternSurface(pattern) {
  // Matches src/components/Popover.tsx contentVariants: w-72 p-4 rounded-lg
  // (288 × 16px padding × 8px radius) + gray-200 border + shadow-lg.
  const pop = autoFrame("Popover", "VERTICAL", {
    gap: 2, radius: 8,
    px: 16, py: 16,
    fill: COLORS.white, fillVar: "color/base/white",
    stroke: COLORS.gray[200], strokeVar: "color/gray/200",
    shadow: POPOVER_SHADOW,
  });
  pop.primaryAxisSizingMode = "AUTO";
  pop.counterAxisSizingMode = "FIXED";
  pop.primaryAxisAlignItems = "MIN";       // top-align rows
  pop.counterAxisAlignItems = "MIN";       // left-align, don't center (CENTER blocks STRETCH on children)
  pop.resize(pattern.width, pop.height);

  for (const item of pattern.items) {
    let node = null;
    switch (item.kind) {
      case "section-label": node = pvSectionLabel(item.text); break;
      case "separator":     node = pvSeparator(); break;
      case "search":        node = pvSearchField(item.placeholder); break;
      case "contact":       node = pvRowContact(item); break;
      case "check":         node = pvRowCheckbox(item); break;
      case "toggle":        node = pvRowToggle(item); break;
      case "icon-row":      node = pvRowIcon(item.label); break;
      case "account-header":node = pvAccountHeader(item); break;
      case "account-row":   node = pvRowAccount(item); break;
      case "footer-button": node = pvFooterButton(item.label); break;
    }
    if (node) fillH(pop, node);
  }
  return pop;
}

async function buildPopoverSet(parent) {
  const variants = [];
  for (const pattern of POPOVER_PATTERNS) {
    const cmp = figma.createComponent();
    cmp.name = `Pattern=${pattern.id}`;
    cmp.layoutMode = "VERTICAL";
    cmp.primaryAxisAlignItems = "CENTER";
    cmp.counterAxisAlignItems = "CENTER";
    cmp.primaryAxisSizingMode = "AUTO";
    cmp.counterAxisSizingMode = "AUTO";
    cmp.itemSpacing = 0;
    cmp.fills = [];
    cmp.appendChild(buildPopoverPatternSurface(pattern));
    variants.push(cmp);
  }
  const set = figma.combineAsVariants(variants, parent);
  set.name = "Popover";
  set.layoutMode = "VERTICAL";
  set.itemSpacing = 32;
  set.paddingLeft = set.paddingRight = 32;
  set.paddingTop = set.paddingBottom = 32;
  set.primaryAxisSizingMode = "AUTO";
  set.counterAxisSizingMode = "AUTO";
  set.cornerRadius = 12;
  set.fills = solid(COLORS.gray[50], 1, "color/gray/50");
  await flushPendingTextStyles();
  return set;
}

/* ─── Dropdown ────────────────────────────────────────────────────
   Mirrors src/components/Dropdown.tsx menu patterns.
   Variants: Pattern × Destructive
     - Pattern = simple | icons | shortcuts | descriptions | sectioned
     - Width locked at 272 (md). Designers duplicate to resize.
   Items demonstrate the DropdownItem contract: leading icon slot,
   label, trailing addon (shortcut), optional second-line description.
   --------------------------------------------------------------- */
const DROPDOWN_SHADOW = [
  { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.08 }, offset: { x: 0, y: 12 }, radius: 16, spread: -4, visible: true, blendMode: "NORMAL" },
  { type: "DROP_SHADOW", color: { r: 16/255, g: 24/255, b: 40/255, a: 0.03 }, offset: { x: 0, y: 4  }, radius:  6, spread: -2, visible: true, blendMode: "NORMAL" },
];

const DROPDOWN_PATTERNS = [
  { id: "simple",       items: [
    { label: "Duplicate" },
    { label: "Move to…" },
    { label: "Export CSV" },
    { separator: true },
    { label: "Delete", tone: "destructive" },
  ]},
  { id: "icons", items: [
    { label: "Edit",       icon: "edit"      },
    { label: "Duplicate",  icon: "copy"      },
    { label: "Archive",    icon: "archive"   },
    { label: "Share",      icon: "share"     },
  ]},
  { id: "shortcuts", items: [
    { label: "Edit",       icon: "edit",     addon: "⌘E" },
    { label: "Duplicate",  icon: "copy",     addon: "⌘D" },
    { label: "Download",   icon: "download", addon: "⌘S" },
    { separator: true },
    { label: "Delete",     icon: "trash",    addon: "⌫",  tone: "destructive" },
  ]},
  { id: "descriptions", items: [
    { label: "Schedule publish", desc: "Publish at a specific date & time" },
    { label: "Publish as draft", desc: "Save without making it visible" },
    { label: "Publish now",      desc: "Make visible immediately" },
  ]},
  { id: "workspace-actions", items: [
    { label: "New flow" },
    { label: "Import JSON…" },
    { label: "Export workspace" },
    { separator: true },
    { label: "Workspace settings" },
  ]},
  { id: "sort", items: [
    { sectionLabel: "SORT BY" },
    { label: "Newest",   selected: true  },
    { label: "Oldest",   selected: false },
    { label: "Name A→Z", selected: false },
    { label: "Name Z→A", selected: false },
  ]},
  { id: "row-actions", items: [
    { label: "Rename" },
    { label: "Duplicate" },
    { label: "Move to…", submenu: true },
    { separator: true },
    { label: "Delete", tone: "destructive" },
  ]},
  { id: "rich-descriptions", items: [
    { label: "Publish now",      icon: "check-square", desc: "Make visible immediately"    },
    { label: "Schedule publish", icon: "clock",        desc: "Publish at a specific date & time" },
    { label: "Save as draft",    icon: "layers",       desc: "Keep private until you're ready" },
  ]},
];

function buildDropdownItem(spec) {
  // Separator — a thin 1-px gray line
  if (spec.separator) {
    const sep = figma.createFrame();
    sep.name = "separator";
    sep.layoutAlign = "STRETCH";
    sep.resize(1, 1);          // width will stretch via layoutAlign STRETCH
    sep.fills = solid(COLORS.gray[200], 1, "color/gray/200");
    return sep;
  }

  // Section label — mirrors Dropdown.tsx SectionLabel: px-2.5 pt-2 pb-1 +
  // text-xs font-semibold uppercase tracking-wider text-gray-500
  if (spec.sectionLabel) {
    const lbl = text(spec.sectionLabel, {
      size: 11, weight: "Semi Bold", color: COLORS.gray[500], colorVar: "color/gray/500",
      letterSpacing: 8,
    });
    lbl.name = "section-label";
    lbl.textAutoResize = "HEIGHT";
    return lbl;
  }

  // Row's own FILL is applied by caller via fillH() after it's appended to
  // the surface — setting it here (with no parent yet) throws.
  const row = autoFrame("item", "HORIZONTAL", {
    gap: 10, px: 10, py: 8, radius: 6, fill: null,
  });
  row.counterAxisAlignItems = "CENTER";

  const isDestructive = spec.tone === "destructive";
  const labelColor    = isDestructive ? COLORS.error[700] : COLORS.gray[700];
  const labelColorVar = isDestructive ? "color/error/700"  : "color/gray/700";

  // Leading slot: orange check mark for single-select "selected" items,
  // the mapped icon for icon rows, or nothing.
  if (spec.selected) {
    row.appendChild(pvRealIcon("check", 16, "#FF7918"));
  } else if (spec.icon) {
    const hex = isDestructive ? "#d92d20" : "#697586";
    row.appendChild(pvRealIcon(spec.icon, 16, hex));
  }

  if (spec.desc) {
    const col = autoFrame("label-col", "VERTICAL", { gap: 2, fill: null });
    col.counterAxisAlignItems = "MIN";
    fillH(row, col);
    const label = text(spec.label, { size: 14, weight: "Semi Bold", color: labelColor, colorVar: labelColorVar });
    label.name = "label";
    label.textAutoResize = "HEIGHT";
    fillH(col, label);
    const desc = text(spec.desc, { size: 12, weight: "Regular", color: COLORS.gray[500], colorVar: "color/gray/500" });
    desc.name = "description";
    desc.textAutoResize = "HEIGHT";
    fillH(col, desc);
  } else {
    const label = text(spec.label, { size: 14, weight: "Semi Bold", color: labelColor, colorVar: labelColorVar });
    label.name = "label";
    label.textAutoResize = "HEIGHT";
    fillH(row, label);
  }

  if (spec.addon) {
    const addon = text(spec.addon, { size: 12, weight: "Medium", color: COLORS.gray[500], colorVar: "color/gray/500" });
    addon.name = "addon";
    row.appendChild(addon);
  }

  // Trailing sub-menu chevron (e.g. "Move to…" opens a child menu)
  if (spec.submenu) {
    const chev = pvRealIcon("chevron-right", 14, "#98a2b3");
    chev.name = "submenu-chevron";
    row.appendChild(chev);
  }

  return row;
}

function buildDropdownSurface(pattern) {
  // Mirrors Dropdown.tsx contentVariants: p-1.5 rounded-lg + md min-w-[272px]
  const menu = autoFrame("Dropdown", "VERTICAL", {
    gap: 2, radius: 8,
    px: 6, py: 6,
    fill: COLORS.white, fillVar: "color/base/white",
    stroke: COLORS.gray[200], strokeVar: "color/gray/200",
    shadow: DROPDOWN_SHADOW,
  });
  menu.primaryAxisSizingMode = "AUTO";
  menu.counterAxisSizingMode = "FIXED";
  menu.primaryAxisAlignItems = "MIN";
  menu.counterAxisAlignItems = "MIN";
  menu.resize(272, menu.height);

  for (const spec of pattern.items) {
    fillH(menu, buildDropdownItem(spec));
  }
  return menu;
}

async function buildDropdownSet(parent) {
  const variants = [];
  for (const pattern of DROPDOWN_PATTERNS) {
    const cmp = figma.createComponent();
    cmp.name = `Pattern=${pattern.id}`;
    cmp.layoutMode = "VERTICAL";
    cmp.primaryAxisAlignItems = "CENTER";
    cmp.counterAxisAlignItems = "CENTER";
    cmp.primaryAxisSizingMode = "AUTO";
    cmp.counterAxisSizingMode = "AUTO";
    cmp.itemSpacing = 0;
    cmp.fills = [];
    cmp.appendChild(buildDropdownSurface(pattern));
    variants.push(cmp);
  }
  const set = figma.combineAsVariants(variants, parent);
  set.name = "Dropdown";
  set.layoutMode = "VERTICAL";
  set.itemSpacing = 32;
  set.paddingLeft = set.paddingRight = 32;
  set.paddingTop = set.paddingBottom = 32;
  set.primaryAxisSizingMode = "AUTO";
  set.counterAxisSizingMode = "AUTO";
  set.cornerRadius = 12;
  set.fills = solid(COLORS.gray[50], 1, "color/gray/50");
  await flushPendingTextStyles();
  return set;
}

/* ─── Gradients (paint styles) ────────────────────────────────────
   Gradients can't live in tokens.json cleanly (Tokens Studio's gradient
   support is partial), so they're created here as native Figma paint
   styles. Once created, designers apply them via the styles panel.
   --------------------------------------------------------------- */

// Figma gradient transform matrices for common CSS-equivalent angles.
// (gradient line goes from 0,0 → 1,0 in unit space; the matrix rotates it.)
const TR = {
  vertical:   [[0, 1, 0], [-1, 0, 1]],                              // 180deg · top → bottom
  horizontal: [[1, 0, 0], [0, 1, 0]],                               // 90deg  · left → right
  diagonal:   [[0.7071, 0.7071, -0.207], [-0.7071, 0.7071, 0.5]],   // 135deg · top-left → bottom-right
  diagonal45: [[0.7071, -0.7071, 0.5], [0.7071, 0.7071, -0.207]],   // 45deg  · bottom-left → top-right
};

function stop(position, hex, alpha = 1) {
  const c = hexToRgb(hex);
  return { position, color: { r: c.r, g: c.g, b: c.b, a: alpha } };
}

function linearPaint(transform, gradientStops) {
  return { type: "GRADIENT_LINEAR", gradientTransform: transform, gradientStops, visible: true, opacity: 1, blendMode: "NORMAL" };
}
function radialPaint(gradientStops) {
  return { type: "GRADIENT_RADIAL", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops, visible: true, opacity: 1, blendMode: "NORMAL" };
}
function conicPaint(gradientStops) {
  return { type: "GRADIENT_ANGULAR", gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops, visible: true, opacity: 1, blendMode: "NORMAL" };
}

function makePaintStyle(name, paint) {
  const style = figma.createPaintStyle();
  style.name = name;     // forward slashes create folder hierarchy in Figma's styles panel
  style.paints = [paint];
  return style;
}

async function buildGradientStyles() {
  let count = 0;

  /* ─── Brand ─── */
  makePaintStyle("Gradient/brand/vertical",   linearPaint(TR.vertical,   [stop(0, "#FF8C45"), stop(1, "#E5610A")]));
  makePaintStyle("Gradient/brand/horizontal", linearPaint(TR.horizontal, [stop(0, "#FF8C45"), stop(1, "#E5610A")]));
  makePaintStyle("Gradient/brand/diagonal",   linearPaint(TR.diagonal,   [stop(0, "#FFA168"), stop(1, "#BB4D08")]));
  makePaintStyle("Gradient/brand/soft",       linearPaint(TR.diagonal,   [stop(0, "#FFEEDD"), stop(1, "#FFC094")]));
  makePaintStyle("Gradient/brand/deep",       linearPaint(TR.diagonal,   [stop(0, "#FF7918"), stop(1, "#6D2D0E")]));
  makePaintStyle("Gradient/brand/fade",       linearPaint(TR.vertical,   [stop(0, "#FF7918", 1), stop(1, "#FF7918", 0)]));
  count += 6;

  /* ─── Soft / pastel ─── */
  makePaintStyle("Gradient/soft/blush",  linearPaint(TR.diagonal, [stop(0, "#FFEEDD"), stop(1, "#FCE7F6")]));
  makePaintStyle("Gradient/soft/cream",  linearPaint(TR.diagonal, [stop(0, "#FFF7F0"), stop(1, "#FEFBE8")]));
  makePaintStyle("Gradient/soft/mint",   linearPaint(TR.diagonal, [stop(0, "#CCFBEF"), stop(1, "#D1E9FF")]));
  makePaintStyle("Gradient/soft/lilac",  linearPaint(TR.diagonal, [stop(0, "#EBE9FE"), stop(1, "#FCE7F6")]));
  makePaintStyle("Gradient/soft/sand",   linearPaint(TR.diagonal, [stop(0, "#FAFAF9"), stop(1, "#F3EBE0")]));
  makePaintStyle("Gradient/soft/sky",    linearPaint(TR.diagonal, [stop(0, "#EFF8FF"), stop(1, "#FFFFFF")]));
  makePaintStyle("Gradient/soft/rose",   linearPaint(TR.diagonal, [stop(0, "#FFE4E8"), stop(1, "#FFEEDD")]));
  makePaintStyle("Gradient/soft/peach",  linearPaint(TR.diagonal, [stop(0, "#FFC094"), stop(1, "#FEF9C3")]));
  makePaintStyle("Gradient/soft/mist",   linearPaint(TR.diagonal, [stop(0, "#F1F5F9"), stop(1, "#EFF8FF")]));
  makePaintStyle("Gradient/soft/haze",   linearPaint(TR.diagonal, [stop(0, "#F9F5F0"), stop(1, "#FFF7F0")]));
  makePaintStyle("Gradient/soft/frost",  linearPaint(TR.diagonal, [stop(0, "#ECFDFF"), stop(1, "#FFFFFF")]));
  makePaintStyle("Gradient/soft/fog",    linearPaint(TR.diagonal, [stop(0, "#F5F5F4"), stop(1, "#FFFFFF")]));
  makePaintStyle("Gradient/soft/prism",  linearPaint(TR.diagonal, [stop(0, "#FFEEDD"), stop(0.5, "#EBE9FE"), stop(1, "#D1E9FF")]));
  makePaintStyle("Gradient/soft/coral",  linearPaint(TR.diagonal, [stop(0, "#FFDFC2"), stop(0.5, "#FFE4E8"), stop(1, "#FFEEDD")]));
  makePaintStyle("Gradient/soft/bloom",  linearPaint(TR.diagonal, [stop(0, "#FCE7F6"), stop(1, "#EBE9FE")]));
  count += 15;

  /* ─── Multi-color (warm) ─── */
  makePaintStyle("Gradient/multi/sunset",   linearPaint(TR.diagonal, [stop(0, "#FACC15"), stop(0.5, "#FF7918"), stop(1, "#EE46BC")]));
  makePaintStyle("Gradient/multi/sunrise",  linearPaint(TR.diagonal45, [stop(0, "#FFC094"), stop(0.5, "#FF7918"), stop(1, "#DC2626")]));
  makePaintStyle("Gradient/multi/ember",    linearPaint(TR.diagonal, [stop(0, "#FF7918"), stop(1, "#DC2626")]));
  makePaintStyle("Gradient/multi/peach",    linearPaint(TR.diagonal, [stop(0, "#FFDFC2"), stop(1, "#FAA7E0")]));
  makePaintStyle("Gradient/multi/mango",    linearPaint(TR.diagonal, [stop(0, "#FACC15"), stop(1, "#FF7918")]));
  makePaintStyle("Gradient/multi/blossom",  linearPaint(TR.diagonal, [stop(0, "#FAA7E0"), stop(1, "#F63D68")]));
  makePaintStyle("Gradient/multi/volcanic", linearPaint(TR.vertical, [stop(0, "#FF7918"), stop(1, "#7F1D1D")]));
  makePaintStyle("Gradient/multi/marigold", linearPaint(TR.diagonal, [stop(0, "#FDE047"), stop(0.5, "#FF8C45"), stop(1, "#DC2626")]));

  /* ─── Multi-color (cool) ─── */
  makePaintStyle("Gradient/multi/aurora",   linearPaint(TR.diagonal, [stop(0, "#FF8C45"), stop(0.5, "#D444F1"), stop(1, "#6172F3")]));
  makePaintStyle("Gradient/multi/ocean",    linearPaint(TR.diagonal, [stop(0, "#06AED4"), stop(0.5, "#2E90FA"), stop(1, "#6172F3")]));
  makePaintStyle("Gradient/multi/twilight", linearPaint(TR.diagonal, [stop(0, "#7A5AF8"), stop(0.5, "#DD2590"), stop(1, "#FF7918")]));
  makePaintStyle("Gradient/multi/glacier",  linearPaint(TR.diagonal, [stop(0, "#5FE9D0"), stop(1, "#84CAFF")]));
  makePaintStyle("Gradient/multi/lavender", linearPaint(TR.diagonal, [stop(0, "#BDB4FE"), stop(1, "#FAA7E0")]));
  makePaintStyle("Gradient/multi/arctic",   linearPaint(TR.diagonal, [stop(0, "#84CAFF"), stop(1, "#6172F3")]));
  makePaintStyle("Gradient/multi/nebula",   linearPaint(TR.diagonal, [stop(0, "#6172F3"), stop(0.5, "#BA24D5"), stop(1, "#F63D68")]));
  makePaintStyle("Gradient/multi/midnight", linearPaint(TR.vertical, [stop(0, "#121926"), stop(1, "#364152")]));

  /* ─── Multi-color (monochrome) ─── */
  makePaintStyle("Gradient/multi/silver",   linearPaint(TR.diagonal, [stop(0, "#F8FAFC"), stop(1, "#94A3B8")]));
  makePaintStyle("Gradient/multi/graphite", linearPaint(TR.diagonal, [stop(0, "#475569"), stop(1, "#0F172A")]));
  count += 18;

  /* ─── Radial / conic ─── */
  makePaintStyle("Gradient/radial/spot-brand", radialPaint([stop(0, "#FFC094"), stop(0.6, "#FFFFFF", 0)]));
  makePaintStyle("Gradient/radial/spot-cool",  radialPaint([stop(0, "#C7D7FE"), stop(0.6, "#FFFFFF", 0)]));
  makePaintStyle("Gradient/radial/halo-brand", radialPaint([stop(0, "#FF7918"), stop(0.7, "#FF7918", 0)]));
  makePaintStyle("Gradient/radial/conic-brand", conicPaint([stop(0, "#FF7918"), stop(0.33, "#EE46BC"), stop(0.66, "#6172F3"), stop(1, "#FF7918")]));
  makePaintStyle("Gradient/radial/conic-warm",  conicPaint([stop(0, "#FACC15"), stop(0.33, "#FF7918"), stop(0.66, "#DC2626"), stop(1, "#FACC15")]));
  count += 5;

  /* ─── Background fades ─── */
  makePaintStyle("Gradient/bg/warm",    linearPaint(TR.vertical, [stop(0, "#FFF7F0"), stop(1, "#FFFFFF")]));
  makePaintStyle("Gradient/bg/cool",    linearPaint(TR.vertical, [stop(0, "#F5F8FF"), stop(1, "#FFFFFF")]));
  makePaintStyle("Gradient/bg/neutral", linearPaint(TR.vertical, [stop(0, "#F8FAFC"), stop(1, "#FFFFFF")]));
  count += 3;

  return count;
}

/* ─── Foundations · Colors ───────────────────────────────────────
   Visual color library — 13 scales × 11 steps with WCAG contrast
   ratios against white rendered inline on each swatch. Mirrors the
   Colors page on the Vercel Showcase so designers see the same
   palette in Figma.
   --------------------------------------------------------------- */

// Section structure mirrors preview/index.html (the Vercel showcase):
//   Core · Neutrals extended · Semantic · Extended palette · Chart palette
// Any new scale added to FOUNDATION_COLORS below MUST also be placed in
// one of these section arrays, or it will not render on the page.
const FOUNDATION_SCALES = {
  core: [
    { id: "brand", label: "Brand",         desc: "Scienaptic orange — primary interactive color." },
    { id: "gray",  label: "Gray (modern)", desc: "Neutral — text, UI chrome, dividers." },
  ],
  neutralsExtended: [
    { id: "neutral",  label: "Neutral",    desc: "Pure-gray neutral scale." },
    { id: "slate",    label: "Slate",      desc: "Cool blue-gray neutral." },
    { id: "zinc",     label: "Zinc",       desc: "Balanced desaturated gray." },
    { id: "stone",    label: "Stone",      desc: "Warm beige-gray neutral." },
    { id: "warmGray", label: "Warm gray",  desc: "Coffee-warm neutral." },
    { id: "coolGray", label: "Cool gray",  desc: "Cool steel neutral." },
  ],
  semantic: [
    { id: "error",   label: "Error",   desc: "Destructive and failure states." },
    { id: "warning", label: "Warning", desc: "Risk and in-review states." },
    { id: "success", label: "Success", desc: "Positive confirmations." },
  ],
  extended: [
    { id: "blue",       label: "Blue",        desc: "Info and informational pills." },
    { id: "blueLight",  label: "Blue light",  desc: "Cool highlight accents." },
    { id: "indigo",     label: "Indigo",      desc: "Feature callouts." },
    { id: "purple",     label: "Purple",      desc: "AI / decisioning flags." },
    { id: "violet",     label: "Violet",      desc: "Deeper purple alternate." },
    { id: "fuchsia",    label: "Fuchsia",     desc: "Vivid magenta accent." },
    { id: "pink",       label: "Pink",        desc: "Human accents and tags." },
    { id: "rose",       label: "Rose",        desc: "Soft destructive variants." },
    { id: "orange",     label: "Orange",      desc: "Warm highlights not mapped to brand." },
    { id: "yellow",     label: "Yellow",      desc: "Bright attention accent." },
    { id: "teal",       label: "Teal",        desc: "Analytics and chart categories." },
    { id: "cyan",       label: "Cyan",        desc: "Cool highlight accent." },
    { id: "moss",       label: "Moss",        desc: "Organic green neutral." },
    { id: "greenLight", label: "Green light", desc: "Bright lime-green accent." },
  ],
};

// 12 distinct categorical hues for data-viz / charts.  Rendered as a
// single row of swatches (not an 11-step scale).
const CHART_PALETTE = [
  { name: "chart-1",  hex: "#FF7918", hue: "Brand orange" },
  { name: "chart-2",  hex: "#2E90FA", hue: "Blue" },
  { name: "chart-3",  hex: "#10B981", hue: "Emerald" },
  { name: "chart-4",  hex: "#7A5AF8", hue: "Purple" },
  { name: "chart-5",  hex: "#F63D68", hue: "Rose" },
  { name: "chart-6",  hex: "#EAB308", hue: "Amber" },
  { name: "chart-7",  hex: "#15B79E", hue: "Teal" },
  { name: "chart-8",  hex: "#6172F3", hue: "Indigo" },
  { name: "chart-9",  hex: "#DD2590", hue: "Pink" },
  { name: "chart-10", hex: "#06AED4", hue: "Cyan" },
  { name: "chart-11", hex: "#66C61C", hue: "Green light" },
  { name: "chart-12", hex: "#BA24D5", hue: "Fuchsia" },
];

const SCALE_STEPS = ["25","50","100","200","300","400","500","600","700","800","900"];

// Full 11-step palettes mirroring preview/index.html.  Any new scale
// MUST also be placed in FOUNDATION_SCALES above, or it will not render.
const FOUNDATION_COLORS = {
  brand:      {25:"#FFF7F0",50:"#FFEEDD",100:"#FFDFC2",200:"#FFC094",300:"#FFA168",400:"#FF8C45",500:"#FF7918",600:"#E5610A",700:"#BB4D08",800:"#913C0C",900:"#6D2D0E"},
  gray:       {25:"#FCFCFD",50:"#F8FAFC",100:"#EEF2F6",200:"#E3E8EF",300:"#CDD5DF",400:"#9AA4B2",500:"#697586",600:"#4B5565",700:"#364152",800:"#202939",900:"#121926"},
  neutral:    {25:"#FCFCFC",50:"#FAFAFA",100:"#F5F5F5",200:"#E5E5E5",300:"#D4D4D4",400:"#A3A3A3",500:"#737373",600:"#525252",700:"#404040",800:"#262626",900:"#171717"},
  slate:      {25:"#FBFCFD",50:"#F8FAFC",100:"#F1F5F9",200:"#E2E8F0",300:"#CBD5E1",400:"#94A3B8",500:"#64748B",600:"#475569",700:"#334155",800:"#1E293B",900:"#0F172A"},
  zinc:       {25:"#FCFCFD",50:"#FAFAFA",100:"#F4F4F5",200:"#E4E4E7",300:"#D4D4D8",400:"#A1A1AA",500:"#71717A",600:"#52525B",700:"#3F3F46",800:"#27272A",900:"#18181B"},
  stone:      {25:"#FDFCFB",50:"#FAFAF9",100:"#F5F5F4",200:"#E7E5E4",300:"#D6D3D1",400:"#A8A29E",500:"#78716C",600:"#57534E",700:"#44403C",800:"#292524",900:"#1C1917"},
  warmGray:   {25:"#FCFAF7",50:"#F9F5F0",100:"#F3EBE0",200:"#E5D5C0",300:"#CDB89F",400:"#A8927A",500:"#7E6C57",600:"#5E4F3F",700:"#443A2F",800:"#2D2620",900:"#1A1614"},
  coolGray:   {25:"#F9FAFB",50:"#F3F6FA",100:"#E5EDF3",200:"#C9D6E1",300:"#A6B7C7",400:"#7B8FA3",500:"#56697D",600:"#3F4F5F",700:"#2C3845",800:"#1B232C",900:"#10141A"},
  error:      {25:"#FFFBFA",50:"#FEF2F2",100:"#FEE2E2",200:"#FECACA",300:"#FCA5A5",400:"#F87171",500:"#EF4444",600:"#DC2626",700:"#B91C1C",800:"#991B1B",900:"#7F1D1D"},
  warning:    {25:"#FFFDF2",50:"#FEFCE8",100:"#FEF9C3",200:"#FEF08A",300:"#FDE047",400:"#FACC15",500:"#EAB308",600:"#CA8A04",700:"#A16207",800:"#854D0E",900:"#713F12"},
  success:    {25:"#F6FDF9",50:"#ECFDF5",100:"#D1FAE5",200:"#A7F3D0",300:"#6EE7B7",400:"#34D399",500:"#10B981",600:"#059669",700:"#047857",800:"#065F46",900:"#064E3B"},
  blue:       {25:"#F5FAFF",50:"#EFF8FF",100:"#D1E9FF",200:"#B2DDFF",300:"#84CAFF",400:"#53B1FD",500:"#2E90FA",600:"#1570EF",700:"#175CD3",800:"#1849A9",900:"#194185"},
  blueLight:  {25:"#F5FBFF",50:"#F0F9FF",100:"#E0F2FE",200:"#B9E6FE",300:"#7CD4FD",400:"#36BFFA",500:"#0BA5EC",600:"#0086C9",700:"#026AA2",800:"#065986",900:"#0B4A6F"},
  indigo:     {25:"#F5F8FF",50:"#EEF4FF",100:"#E0EAFF",200:"#C7D7FE",300:"#A4BCFD",400:"#8098F9",500:"#6172F3",600:"#444CE7",700:"#3538CD",800:"#2D31A6",900:"#2D3282"},
  purple:     {25:"#FAFAFF",50:"#F4F3FF",100:"#EBE9FE",200:"#D9D6FE",300:"#BDB4FE",400:"#9B8AFB",500:"#7A5AF8",600:"#6938EF",700:"#5925DC",800:"#4A1FB8",900:"#3E1C96"},
  violet:     {25:"#FBFAFF",50:"#F5F3FF",100:"#ECE9FE",200:"#DDD6FE",300:"#C3B5FD",400:"#A48AFB",500:"#875BF7",600:"#7839EE",700:"#6927DA",800:"#5720B7",900:"#491C96"},
  fuchsia:    {25:"#FEFAFF",50:"#FDF4FF",100:"#FBE8FF",200:"#F6D0FE",300:"#EEAAFD",400:"#E478FA",500:"#D444F1",600:"#BA24D5",700:"#9F1AB1",800:"#821890",900:"#6F1877"},
  pink:       {25:"#FEF6FB",50:"#FDF2FA",100:"#FCE7F6",200:"#FCCEEE",300:"#FAA7E0",400:"#F670C7",500:"#EE46BC",600:"#DD2590",700:"#C11574",800:"#9E165F",900:"#851651"},
  rose:       {25:"#FFF5F6",50:"#FFF1F3",100:"#FFE4E8",200:"#FECDD6",300:"#FEA3B4",400:"#FD6F8E",500:"#F63D68",600:"#E31B54",700:"#C01048",800:"#A11043",900:"#89123E"},
  orange:     {25:"#FEFAF5",50:"#FEF6EE",100:"#FDEAD7",200:"#F9DBAF",300:"#F7B27A",400:"#F38744",500:"#EF6820",600:"#E04F16",700:"#B93815",800:"#932F19",900:"#772917"},
  yellow:     {25:"#FEFDF0",50:"#FEFBE8",100:"#FEF7C3",200:"#FEEE95",300:"#FDE272",400:"#FAC515",500:"#EAAA08",600:"#CA8504",700:"#A15C07",800:"#854A0E",900:"#713B12"},
  teal:       {25:"#F6FEFC",50:"#F0FDF9",100:"#CCFBEF",200:"#99F6E0",300:"#5FE9D0",400:"#2ED3B7",500:"#15B79E",600:"#0E9384",700:"#107569",800:"#125D56",900:"#134E48"},
  cyan:       {25:"#F5FEFF",50:"#ECFDFF",100:"#CFF9FE",200:"#A5F0FC",300:"#67E3F9",400:"#22CCEE",500:"#06AED4",600:"#088AB2",700:"#0E7090",800:"#155B75",900:"#164C63"},
  moss:       {25:"#FAFDF7",50:"#F5FBEE",100:"#E6F4D7",200:"#CEEAB0",300:"#ACDC79",400:"#86CB3C",500:"#669F2A",600:"#4F7A21",700:"#3F621A",800:"#335015",900:"#2B4212"},
  greenLight: {25:"#FAFEF5",50:"#F3FEE7",100:"#E4FBCC",200:"#D0F8AB",300:"#A6EF67",400:"#85E13A",500:"#66C61C",600:"#4CA30D",700:"#3B7C0F",800:"#326212",900:"#2B5314"},
};

// WCAG 2.1 contrast ratio against white
function relLuminance(hex) {
  const h = hex.replace("#","");
  const r = parseInt(h.slice(0,2),16)/255;
  const g = parseInt(h.slice(2,4),16)/255;
  const b = parseInt(h.slice(4,6),16)/255;
  const f = c => c <= 0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4);
  return 0.2126*f(r) + 0.7152*f(g) + 0.0722*f(b);
}
function contrastVsWhite(hex) {
  return 1.05 / (relLuminance(hex) + 0.05);
}
function contrastBadge(hex) {
  const r = contrastVsWhite(hex);
  const txt = r.toFixed(2);
  if (r >= 7.0) return { label: "AAA " + txt, onDark: true };
  if (r >= 4.5) return { label: "AA " + txt,  onDark: true };
  if (r >= 3.0) return { label: txt,          onDark: false };
  return { label: txt, onDark: false };
}

function createColorSwatch(hex, step, scaleId) {
  // Outer column — color block on top, contrast badge, step, hex
  const col = autoFrame(`swatch-${step}`, "VERTICAL", { px: 0, py: 0, gap: 4, fill: null });
  col.primaryAxisSizingMode = "AUTO";
  col.counterAxisSizingMode = "FIXED";
  col.resize(84, 100);

  // Color block — auto-layout so the badge sits top-left cleanly.
  // When the scale lives in tokens.json (every family in Colors page
  // now does), its paint binds to color/<scale>/<step>.
  const block = autoFrame(`color-${step}`, "HORIZONTAL", {
    px: 8, py: 8, fill: hex, fillVar: scaleId ? `color/${scaleId}/${step}` : undefined, radius: 6,
  });
  block.primaryAxisSizingMode = "FIXED";
  block.counterAxisSizingMode = "FIXED";
  block.resize(84, 60);
  block.primaryAxisAlignItems = "MIN";
  block.counterAxisAlignItems = "MIN";
  block.strokes = solid(COLORS.gray[200]);
  block.strokeWeight = 1;
  block.strokeAlign = "INSIDE";

  // Contrast badge — just plain text at the top-left, 9px semibold.
  // Colors near white get dark text so it's legible.
  const b = contrastBadge(hex);
  const badgeText = text(b.label, {
    size: 9,
    weight: "Semi Bold",
    color: b.onDark ? COLORS.white : COLORS.gray[800],
    colorVar: b.onDark ? "color/base/white" : "color/gray/800",
  });
  badgeText.name = "contrast";
  block.appendChild(badgeText);
  col.appendChild(block);

  // Meta — step + hex
  const stepLbl = text(step, { size: 11, weight: "Semi Bold", color: COLORS.gray[900] });
  stepLbl.name = "step";
  col.appendChild(stepLbl);
  const hexLbl = text(hex, { size: 9, weight: "Regular", color: COLORS.gray[500] });
  hexLbl.name = "hex";
  col.appendChild(hexLbl);

  return col;
}

function createScaleRow(scale) {
  const row = autoFrame(`scale-${scale.id}`, "HORIZONTAL", { px: 0, py: 0, gap: 24, fill: null });
  row.primaryAxisSizingMode = "AUTO";
  row.counterAxisSizingMode = "AUTO";
  row.counterAxisAlignItems = "MIN";

  // Left — name + description
  const label = autoFrame(`lbl-${scale.id}`, "VERTICAL", { px: 0, py: 4, gap: 4, fill: null });
  label.primaryAxisSizingMode = "AUTO";
  label.counterAxisSizingMode = "FIXED";
  label.resize(160, 60);
  label.appendChild(text(scale.label, { size: 14, weight: "Semi Bold", color: COLORS.gray[900] }));
  label.appendChild(text(scale.desc, { size: 11, weight: "Regular", color: COLORS.gray[500] }));
  row.appendChild(label);

  // Swatches
  const swatchRow = autoFrame(`sw-${scale.id}`, "HORIZONTAL", { px: 0, py: 0, gap: 8, fill: null });
  swatchRow.primaryAxisSizingMode = "AUTO";
  swatchRow.counterAxisSizingMode = "AUTO";
  const palette = FOUNDATION_COLORS[scale.id] || {};
  for (const step of SCALE_STEPS) {
    const hex = palette[step];
    if (hex) swatchRow.appendChild(createColorSwatch(hex, step, scale.id));
  }
  row.appendChild(swatchRow);

  return row;
}

function sectionHeading(label, descText) {
  const h = autoFrame(`sh-${label}`, "VERTICAL", { px: 0, py: 0, gap: 4, fill: null });
  h.primaryAxisSizingMode = "AUTO";
  h.counterAxisSizingMode = "AUTO";
  h.appendChild(text(label, { size: 20, weight: "Semi Bold", color: COLORS.gray[900] }));
  if (descText) {
    h.appendChild(text(descText, { size: 12, weight: "Regular", color: COLORS.gray[600] }));
  }
  return h;
}

// Chart palette row — 12 categorical hues as uniform swatches (no 11-step
// scale here). Each block has the hex + hue label beneath it, matching
// the Vercel showcase's chart-palette strip.
function createChartPaletteRow() {
  const wrap = autoFrame("chart-palette", "VERTICAL", { px: 0, py: 0, gap: 12, fill: null });
  wrap.primaryAxisSizingMode = "AUTO";
  wrap.counterAxisSizingMode = "AUTO";
  wrap.counterAxisAlignItems = "MIN";

  const lbl = text("Chart palette · categorical", { size: 13, weight: "Semi Bold", color: COLORS.gray[800], colorVar: "color/gray/800" });
  lbl.name = "lbl-chart";
  wrap.appendChild(lbl);

  const row = autoFrame("sw-chart", "HORIZONTAL", { px: 0, py: 0, gap: 12, fill: null });
  row.primaryAxisSizingMode = "AUTO";
  row.counterAxisSizingMode = "AUTO";

  for (const c of CHART_PALETTE) {
    const cell = autoFrame(`cell-${c.name}`, "VERTICAL", { px: 0, py: 0, gap: 6, fill: null });
    cell.primaryAxisSizingMode = "FIXED";
    cell.counterAxisSizingMode = "AUTO";
    cell.resize(88, 90);
    cell.counterAxisAlignItems = "MIN";

    const block = figma.createFrame();
    block.name = "block";
    block.resize(88, 48);
    block.cornerRadius = 6;
    block.fills = solid(c.hex);
    block.strokes = solid("#101828", 0.06);
    block.strokeWeight = 1;
    block.strokeAlign = "INSIDE";
    cell.appendChild(block);

    const name = text(c.name, { size: 10, weight: "Semi Bold", color: COLORS.gray[800], colorVar: "color/gray/800" });
    name.name = "name";
    cell.appendChild(name);

    const hue = text(c.hue + " · " + c.hex, { size: 9, weight: "Regular", color: COLORS.gray[500], colorVar: "color/gray/500" });
    hue.name = "hue";
    cell.appendChild(hue);

    row.appendChild(cell);
  }

  wrap.appendChild(row);
  return wrap;
}

async function buildColorsPage(parent) {
  // Replace the plugin's standard "Base Components" section fill since
  // Foundations pages read better on a light background.
  parent.fills = solid(COLORS.white, 1, "color/base/white");

  // Page header
  const header = autoFrame("page-header", "VERTICAL", { px: 0, py: 0, gap: 8, fill: null });
  header.primaryAxisSizingMode = "AUTO";
  header.counterAxisSizingMode = "AUTO";
  header.appendChild(text("Colors", { size: 30, weight: "Semi Bold", color: COLORS.gray[900] }));
  header.appendChild(text(
    "The full Pulse color system — mirrors the Vercel showcase. Each swatch includes its WCAG contrast ratio against white.",
    { size: 14, weight: "Regular", color: COLORS.gray[600] }
  ));
  parent.appendChild(header);

  // Core — brand + primary gray
  parent.appendChild(sectionHeading("Core", "The core identity — brand and primary gray."));
  for (const scale of FOUNDATION_SCALES.core) {
    parent.appendChild(createScaleRow(scale));
  }

  // Neutrals · extended — alternate neutral scales (different temperatures)
  parent.appendChild(sectionHeading("Neutrals · extended", "Alternate neutral scales — pick when the primary gray doesn't match the surface temperature."));
  for (const scale of FOUNDATION_SCALES.neutralsExtended) {
    parent.appendChild(createScaleRow(scale));
  }

  // Semantic — error / warning / success
  parent.appendChild(sectionHeading("Semantic", "Intents wired into components — destructive, risk, confirmation."));
  for (const scale of FOUNDATION_SCALES.semantic) {
    parent.appendChild(createScaleRow(scale));
  }

  // Extended palette — everything else
  parent.appendChild(sectionHeading("Extended palette", "Accents used sparingly for pills, alerts, callouts, chart categories."));
  for (const scale of FOUNDATION_SCALES.extended) {
    parent.appendChild(createScaleRow(scale));
  }

  // Chart palette — 12 categorical hues for data-viz
  parent.appendChild(sectionHeading("Chart palette", "Twelve distinct hues for data-viz categorical series. Ordered for max sequential contrast."));
  parent.appendChild(createChartPaletteRow());
}

/* ─── Foundations · Typography ───────────────────────────────────
   Inter type specimen — 11 sizes × 4 weights = 44 styles, each with
   a sample word and its size/line-height/letter-spacing spec row,
   following a specimen-style format.
   --------------------------------------------------------------- */

const TYPE_SCALE = [
  { label: "Display 2xl", size: 72, lh: 90, ls: -2 },
  { label: "Display xl",  size: 60, lh: 72, ls: -2 },
  { label: "Display lg",  size: 48, lh: 60, ls: -2 },
  { label: "Display md",  size: 36, lh: 44, ls: -2 },
  { label: "Display sm",  size: 30, lh: 38, ls: 0  },
  { label: "Display xs",  size: 24, lh: 32, ls: 0  },
  { label: "Text xl",     size: 20, lh: 30, ls: 0  },
  { label: "Text lg",     size: 18, lh: 28, ls: 0  },
  { label: "Text md",     size: 16, lh: 24, ls: 0  },
  { label: "Text sm",     size: 14, lh: 20, ls: 0  },
  { label: "Text xs",     size: 12, lh: 18, ls: 0  },
];

const TYPE_WEIGHTS = [
  { label: "Regular",  weight: "Regular" },
  { label: "Medium",   weight: "Medium" },
  { label: "Semibold", weight: "Semi Bold" },
  { label: "Bold",     weight: "Bold" },
];

function createTypeRow(spec) {
  const wrap = autoFrame(`type-${spec.label}`, "VERTICAL", { px: 0, py: 0, gap: 8, fill: null });
  wrap.primaryAxisSizingMode = "AUTO";
  wrap.counterAxisSizingMode = "AUTO";

  // Meta row — label left, specs right
  const meta = autoFrame(`meta-${spec.label}`, "HORIZONTAL", { px: 0, py: 0, gap: 16, fill: null });
  meta.primaryAxisSizingMode = "AUTO";
  meta.counterAxisSizingMode = "AUTO";
  meta.counterAxisAlignItems = "CENTER";
  meta.appendChild(text(spec.label, { size: 10, weight: "Regular", color: COLORS.gray[500] }));
  const specsStr =
    `Font size: ${spec.size}px / ${(spec.size/16).toFixed(3)}rem  ·  ` +
    `Line height: ${spec.lh}px / ${(spec.lh/16).toFixed(3)}rem` +
    (spec.ls ? `  ·  Letter spacing: ${spec.ls}%` : "");
  meta.appendChild(text(specsStr, { size: 10, weight: "Regular", color: COLORS.gray[500] }));
  wrap.appendChild(meta);

  // Sample row — 4 weights side by side
  const samples = autoFrame(`samples-${spec.label}`, "HORIZONTAL", { px: 0, py: 0, gap: 24, fill: null });
  samples.primaryAxisSizingMode = "AUTO";
  samples.counterAxisSizingMode = "AUTO";
  samples.counterAxisAlignItems = "MIN";

  for (const w of TYPE_WEIGHTS) {
    const col = autoFrame(`${spec.label}-${w.weight}`, "VERTICAL", { px: 0, py: 0, gap: 2, fill: null });
    col.primaryAxisSizingMode = "AUTO";
    col.counterAxisSizingMode = "FIXED";
    col.resize(280, Math.max(60, spec.lh + 24));
    col.appendChild(text(spec.label, { size: spec.size, weight: w.weight, color: COLORS.gray[900], letterSpacing: spec.ls }));
    col.appendChild(text(w.label, { size: 13, weight: "Regular", color: COLORS.gray[600] }));
    samples.appendChild(col);
  }
  wrap.appendChild(samples);

  return wrap;
}

async function buildTypographyPage(parent) {
  parent.fills = solid(COLORS.white, 1, "color/base/white");

  // Header
  const header = autoFrame("page-header", "VERTICAL", { px: 0, py: 0, gap: 8, fill: null });
  header.primaryAxisSizingMode = "AUTO";
  header.counterAxisSizingMode = "AUTO";
  header.appendChild(text("Typography", { size: 30, weight: "Semi Bold", color: COLORS.gray[900] }));
  header.appendChild(text(
    "Pulse's typographic scale — Inter across 11 sizes × 4 weights = 44 styles. Same scale as the Vercel Showcase.",
    { size: 14, weight: "Regular", color: COLORS.gray[600] }
  ));
  parent.appendChild(header);

  // "Inter" specimen
  const fontBlock = autoFrame("font-specimen", "VERTICAL", { px: 0, py: 0, gap: 16, fill: null });
  fontBlock.primaryAxisSizingMode = "AUTO";
  fontBlock.counterAxisSizingMode = "AUTO";
  fontBlock.appendChild(text("Inter", { size: 20, weight: "Regular", color: COLORS.gray[500] }));
  fontBlock.appendChild(text("Ag", { size: 96, weight: "Regular", color: COLORS.gray[900] }));
  fontBlock.appendChild(text("ABCDEFGHIJKLMNOPQRSTUVWXYZ", { size: 18, weight: "Regular", color: COLORS.gray[700] }));
  fontBlock.appendChild(text("abcdefghijklmnopqrstuvwxyz", { size: 18, weight: "Regular", color: COLORS.gray[700] }));
  fontBlock.appendChild(text("0123456789  !@#$%^&*()", { size: 18, weight: "Regular", color: COLORS.gray[700] }));
  parent.appendChild(fontBlock);

  // Type scale rows
  for (const spec of TYPE_SCALE) {
    parent.appendChild(createTypeRow(spec));
  }
}

/* ─── Page setup + execute ───────────────────────────────────────── */
// One page per component, so designers can jump straight to Buttons or
// Toasts in Figma's page sidebar. The 🧩 prefix keeps them grouped and
// alphabetically ordered together.
// `command` matches the manifest.json menu entries so designers can rebuild
// a single page without touching the rest. Running the plugin from the top
// level (no submenu click) rebuilds everything (same as "all").
const COMPONENT_PAGES = [
  // Foundations come first so designers land on the palette / type scale
  // before they dive into components.
  { name: "🎨 Colors",     build: buildColorsPage,     kind: "foundation", command: "colors" },
  { name: "🔤 Typography", build: buildTypographyPage, kind: "foundation", command: "typography" },
  // Components
  { name: "🧩 Buttons",    build: buildButtonSet,  command: "buttons"  },
  { name: "🧩 Badges",     build: buildBadgeSet,   command: "badges"   },
  { name: "🧩 Avatars",    build: buildAvatarSet,  command: "avatars"  },
  { name: "🧩 Inputs",     build: buildInput,      command: "inputs"   },
  { name: "🧩 Cards",      build: buildCard,       command: "cards"    },
  { name: "🧩 Tooltips",   build: buildTooltipSet, command: "tooltips" },
  { name: "🧩 Toasts",     build: buildToastSet,   command: "toasts"   },
  { name: "🧩 Dialogs",    build: buildDialogSet,   command: "dialogs"   },
  { name: "🧩 Popovers",   build: buildPopoverSet,  command: "popovers"  },
  { name: "🧩 Dropdowns",  build: buildDropdownSet, command: "dropdowns" },
];

async function ensurePage(name) {
  let page = figma.root.children.find(p => p.name === name);
  if (!page) {
    page = figma.createPage();
    page.name = name;
  }
  return page;
}

// Prepares a fresh "Base Components" section on the given page. If one
// already exists (re-run), it's torn down so the rebuild stays clean.
async function ensureComponentSection(pageName) {
  const page = await ensurePage(pageName);
  await figma.setCurrentPageAsync(page);
  for (const child of page.children.slice()) {
    if (child.name === "Base Components") child.remove();
  }
  const section = autoFrame("Base Components", "VERTICAL", { gap: 32, px: 32, py: 32, fill: COLORS.gray[50], radius: 16 });
  section.primaryAxisSizingMode = "AUTO";
  section.counterAxisSizingMode = "AUTO";
  section.layoutAlign = "MIN";
  page.appendChild(section);
  return { page, section };
}

async function main() {
  await loadFonts();
  // Warm the variable cache so individual builders can bind paints to
  // Pulse tokens synchronously. 0 = user hasn't imported tokens.json yet.
  const varCount = await loadColorVariables();
  if (varCount > 0) {
    // Log a sample so the user can confirm the format Tokens Studio used.
    console.log(`[DS Builder] Loaded ${varCount} color variables. Sample names:`, sampleVariableNames(10));
  } else {
    console.log("[DS Builder] No color variables found — import figma-export/tokens.json via Tokens Studio to enable binding.");
  }
  // Warm the text-style cache so text() can queue typography/* style
  // bindings for flushing after the build.
  const textStyleCount = await loadTextStyles();
  if (textStyleCount > 0) {
    console.log(`[DS Builder] Loaded ${textStyleCount} text styles.`);
  } else {
    console.log("[DS Builder] No text styles found — import figma-export/tokens.json via Tokens Studio to enable typography binding.");
  }

  // Filter by the manifest menu command (empty string / "all" → everything).
  // When a user runs e.g. "🧩 Toasts only" from the plugin menu we rebuild
  // JUST that one page and leave everything else untouched.
  const cmd = figma.command || "all";
  const pagesToBuild = cmd === "all"
    ? COMPONENT_PAGES
    : COMPONENT_PAGES.filter(cfg => cfg.command === cmd);

  if (pagesToBuild.length === 0) {
    figma.notify(`✗ No page matches command "${cmd}"`, { error: true });
    figma.closePlugin();
    return;
  }

  // Build each selected page. Each iteration is isolated so one page's
  // failure never blocks the rest.
  const builtPages = [];
  const failed = [];
  for (const cfg of pagesToBuild) {
    try {
      const { page, section } = await ensureComponentSection(cfg.name);
      await cfg.build(section);
      builtPages.push({ cfg, page, section });
    } catch (err) {
      console.error(`[DS Builder] ${cfg.name} failed:`, err);
      failed.push({ name: cfg.name, err });
    }
  }

  // Flush queued typography/* text-style bindings for every text node
  // the builders created in this run.  Sync `text()` could not call
  // setTextStyleIdAsync itself (dynamic-page mode requires async), so
  // we drain the queue here after the builders have returned.
  const textStylesApplied = await flushPendingTextStyles();
  if (textStylesApplied > 0) {
    console.log(`[DS Builder] Applied ${textStylesApplied} typography/* text-style bindings.`);
  }

  // Gradient paint styles are expensive to regen and the API doesn't
  // dedupe them — only rebuild them on a full "all" run.
  const gradientCount = cmd === "all" ? await buildGradientStyles() : 0;

  // Center on the first page we built so the designer lands on it
  if (builtPages.length) {
    const first = builtPages[0];
    await figma.setCurrentPageAsync(first.page);
    figma.viewport.scrollAndZoomIntoView([first.section]);
  }

  // Mention the legacy single "🧩 Components" page so the user can delete it
  const legacy = figma.root.children.find(p => p.name === "🧩 Components");
  const legacyNote = legacy ? " · legacy 🧩 Components page can now be deleted" : "";

  const foundations = builtPages.filter(p => p.cfg.kind === "foundation").length;
  const components = builtPages.length - foundations;
  if (failed.length) {
    // Surface the first error message directly in the toast so the user
    // doesn't have to open the Figma console to see what went wrong.
    const first = failed[0];
    const msg = (first.err && (first.err.message || String(first.err))) || "unknown error";
    const shortMsg = msg.length > 120 ? msg.slice(0, 117) + "…" : msg;
    figma.notify(`⚠ ${first.name} failed · ${shortMsg}`, { timeout: 12000, error: true });
  } else if (cmd === "all") {
    figma.notify(`✓ Scaffolded ${foundations} Foundation + ${components} Component pages · ${gradientCount} gradient styles · ${varCount} color variables · ${textStylesApplied} text-styles bound${legacyNote}`);
  } else {
    // Single-page run
    const varNote = varCount > 0 ? ` · ${varCount} color vars` : " · (no Pulse color vars — import tokens.json)";
    const tsNote  = textStylesApplied > 0 ? ` · ${textStylesApplied} text-styles bound` : "";
    figma.notify(`✓ Rebuilt ${builtPages[0].cfg.name}${varNote}${tsNote}`);
  }
  figma.closePlugin();
}

main().catch(e => {
  console.error(e);
  figma.notify("Error: " + e.message, { error: true });
  figma.closePlugin();
});
