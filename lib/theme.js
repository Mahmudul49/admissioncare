// Backend-driven theming — ported from the source app.
// A client sets a few brand colors + corner roundness (stored in the `theme`
// content record). buildThemeCss() turns those into :root CSS-variable
// overrides that re-skin the whole site at runtime. Derived shades use
// color-mix() so one brand color produces matching gradients and shadows.

/**
 * @typedef {Object} SiteTheme
 * @property {string} [primary]
 * @property {string} [secondary]
 * @property {string} [warning]
 * @property {string} [brand]
 * @property {string} [radius]
 */

/** @type {Required<SiteTheme>} */
export const DEFAULT_THEME = {
  primary: "#cf2230",
  secondary: "#1e9e57",
  warning: "#f5c518",
  brand: "#20264f",
  radius: "0.9rem",
};

const lighten = (c, pct) => `color-mix(in oklab, ${c}, white ${pct}%)`;
const darken = (c, pct) => `color-mix(in oklab, ${c}, black ${pct}%)`;
const alpha = (c, pct) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;

/**
 * Returns a `:root{…}` override string for the given theme, or "" if nothing set.
 * @param {SiteTheme | null | undefined} theme
 * @returns {string}
 */
export function buildThemeCss(theme) {
  if (!theme) return "";
  const rules = [];
  const { primary: p, secondary: s, warning: w, brand: b, radius: r } = theme;

  if (p) {
    rules.push(`--primary:${p}`, `--destructive:${p}`, `--ring:${p}`);
    rules.push(`--gradient-cta:linear-gradient(135deg, ${p} 0%, ${lighten(p, 16)} 100%)`);
    rules.push(`--shadow-cta:0 8px 32px -6px ${alpha(p, 45)}, 0 2px 8px -2px ${alpha(p, 20)}`);
    rules.push(`--shadow-glow:0 0 0 3px ${alpha(p, 14)}`);
  }
  if (s) rules.push(`--secondary:${s}`, `--success:${s}`);
  if (w) {
    rules.push(`--warning:${w}`);
    rules.push(`--gradient-warning:linear-gradient(90deg, ${lighten(w, 6)} 0%, ${darken(w, 6)} 100%)`);
  }
  if (b) {
    rules.push(`--brand:${b}`);
    const mid = p ? `color-mix(in oklab, ${b}, ${p} 30%)` : darken(b, 12);
    rules.push(`--gradient-hero:linear-gradient(135deg, ${darken(b, 6)} 0%, ${b} 45%, ${mid} 100%)`);
  }
  if (r) rules.push(`--radius:${r}`);

  return rules.length ? `:root{${rules.join(";")}}` : "";
}
