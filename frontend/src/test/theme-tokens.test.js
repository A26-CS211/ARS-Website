import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cssPath = join(srcDir, "styles", "styles.css");
const cssRaw = readFileSync(cssPath, "utf8");
// Selectors are written `.hover\:bg-x`; compare against the unescaped form.
const css = cssRaw.replace(/\\/g, "");

// Colour utilities that already read correctly on both themes, so they need no
// mapping: white/current inherit the intent, transparent is a hit area, and the
// remaining pairs live on surfaces that stay dark (ink panels) or are brand
// blues with enough contrast on either surface.
const THEME_NEUTRAL = new Set([
  "text-white",
  "text-current",
  "text-amber-100",
  "border-transparent",
  "border-t-transparent",
  "border-slate-800",
  "border-slate-950/20",
  "border-blue-600",
  "ring-blue-600",
  "bg-amber-400/10",
]);

const VARIANT_PREFIXES =
  /^(?:sm|md|lg|xl|2xl|hover|focus|focus-visible|active|disabled|group-hover|first|last|odd|even):/;
const COLOR_UTILITY = /^(?:bg|text|border|ring|divide|from|to|via|placeholder|fill|stroke)-/;
const SHADE = /(?:-(?:white|black|transparent|current)|-\d{2,3}(?:\/\d{1,3})?)$/;

function jsxFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "test") jsxFiles(full, out);
    } else if (entry.name.endsWith(".jsx")) {
      out.push(full);
    }
  }
  return out;
}

function colourUtilitiesUsed() {
  const used = new Map();
  for (const file of jsxFiles(srcDir)) {
    for (const raw of readFileSync(file, "utf8").split(/\s+/)) {
      const token = raw.replace(/^["'`<{]+/, "").replace(/["'`}>].*$/, "");
      const variant = token.slice(0, token.indexOf(":") + 1);
      const base = token.includes(":") ? token.slice(token.indexOf(":") + 1) : token;
      if (token.includes(":") && !VARIANT_PREFIXES.test(variant)) continue;
      if (!COLOR_UTILITY.test(base) || !SHADE.test(base)) continue;
      if (THEME_NEUTRAL.has(token)) continue;
      if (!used.has(token)) used.set(token, new Set());
      used.get(token).add(relative(srcDir, file).replace(/\\/g, "/"));
    }
  }
  return used;
}

function tokenBlock(selector) {
  const start = cssRaw.indexOf(selector);
  if (start === -1) throw new Error(`missing token block ${selector}`);
  const open = cssRaw.indexOf("{", start);
  const close = cssRaw.indexOf("\n}", open);
  const block = cssRaw.slice(open, close);
  const tokens = {};
  for (const [, name, value] of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    tokens[name.trim()] = value.trim();
  }
  return tokens;
}

function luminance(hex) {
  const clean = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
  const channel = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

const themes = {
  light: tokenBlock(":root {"),
  dark: tokenBlock('[data-theme="dark"] {'),
};

// Text the theme promises to keep readable. Same pairs the audit measured in
// the browser at 1440x900.
const CONTRAST_PAIRS = [
  ["text", "surface"],
  ["text", "surface-muted"],
  ["text-muted", "surface"],
  ["text-muted", "surface-muted"],
  ["text-subtle", "surface"],
  ["text-subtle", "surface-muted"],
  ["accent", "surface"],
];

const WHITE = "#ffffff";
const FILL_PAIRS = [
  ["accent-fill", WHITE],
  ["accent-fill-hover", WHITE],
  ["accent-fill-strong", WHITE],
];

describe("theme utilities", () => {
  it("maps every colour utility used by the app onto a theme token", () => {
    const unmapped = [...colourUtilitiesUsed()].filter(([token]) => {
      const pattern = new RegExp(
        "\\." + token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w/-])",
      );
      return !pattern.test(css);
    });

    expect(
      unmapped.map(([token, files]) => `${token} (${[...files].join(", ")})`),
    ).toEqual([]);
  });

  it("keeps theme token pairs above the 4.5:1 contrast floor", () => {
    const failures = [];
    for (const [theme, tokens] of Object.entries(themes)) {
      for (const [fgName, bgName] of CONTRAST_PAIRS) {
        const fg = tokens[`--${fgName}`];
        const bg = tokens[`--${bgName}`];
        if (!fg || !bg) {
          failures.push(`${theme}: missing token --${!fg ? fgName : bgName}`);
          continue;
        }
        const ratio = contrast(fg, bg);
        if (ratio < 4.5) {
          failures.push(
            `${theme}: --${fgName} on --${bgName} is ${ratio.toFixed(2)}:1`,
          );
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it("keeps white button labels above 4.5:1 on every accent fill", () => {
    const failures = [];
    for (const [theme, tokens] of Object.entries(themes)) {
      for (const [fillName, label] of FILL_PAIRS) {
        const fill = tokens[`--${fillName}`];
        if (!fill) {
          failures.push(`${theme}: missing token --${fillName}`);
          continue;
        }
        const ratio = contrast(label, fill);
        if (ratio < 4.5) {
          failures.push(`${theme}: ${label} on --${fillName} is ${ratio.toFixed(2)}:1`);
        }
      }
    }
    expect(failures).toEqual([]);
  });
});
