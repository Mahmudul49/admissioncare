import { describe, it, expect } from "vitest";
import { buildThemeCss, DEFAULT_THEME } from "../lib/theme.js";

describe("buildThemeCss", () => {
  it("returns empty string for null/undefined", () => {
    expect(buildThemeCss(null)).toBe("");
    expect(buildThemeCss(undefined)).toBe("");
  });
  it("derives CTA gradient + shadows from the primary color", () => {
    const css = buildThemeCss({ primary: "#ff0000" });
    expect(css).toContain("--primary:#ff0000");
    expect(css).toContain("--gradient-cta");
    expect(css).toContain("--shadow-cta");
  });
  it("maps every default theme token", () => {
    const css = buildThemeCss(DEFAULT_THEME);
    expect(css).toContain(`--primary:${DEFAULT_THEME.primary}`);
    expect(css).toContain(`--secondary:${DEFAULT_THEME.secondary}`);
    expect(css).toContain(`--warning:${DEFAULT_THEME.warning}`);
    expect(css).toContain(`--brand:${DEFAULT_THEME.brand}`);
    expect(css).toContain(`--radius:${DEFAULT_THEME.radius}`);
  });
});
