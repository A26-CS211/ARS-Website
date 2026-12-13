import { describe, expect, it } from "vitest";
import { COLORS } from "../components/three/palette.js";

/*
  The hero gears are cobalt wireframes. On light mode they sit over pure white
  (--surface: #ffffff), which washes them out far more than the dark navy field
  does — so the light palette must carry at least as much opacity as the dark
  one, or the gear disappears in light mode.
*/
describe("HeroScene palette", () => {
  it("keeps the gear wire at least as visible in light mode as in dark mode", () => {
    expect(COLORS.light.opacity).toBeGreaterThanOrEqual(COLORS.dark.opacity);
    expect(COLORS.light.gridOpacity).toBeGreaterThanOrEqual(COLORS.dark.gridOpacity);
  });

  it("keeps the light-mode gear above the barely-visible threshold", () => {
    expect(COLORS.light.opacity).toBeGreaterThanOrEqual(0.4);
  });
});
