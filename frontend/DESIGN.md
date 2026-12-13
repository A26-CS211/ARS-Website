# ARS Design System — Precision Additive Manufacturing / Industrial Studio

Direction for the ARS frontend (`frontend/`). The product is a real fabrication &
server-engineering operation (PT Andalan Rapi Sejahtera): Bambu Lab P2S 3D-print
fleet, onsite server racking, OrcaSlicer-driven quoting. The UI reads like a
**workshop spec sheet / engineering document**, not a SaaS landing page.

All changes respect the existing theme mechanism: `ThemeContext.jsx` writes
`data-theme="light|dark"` on `<html>` and `styles.css` maps Tailwind utilities onto
CSS variables. Components keep using plain Tailwind utilities; the re-skin flows
through the token layer.

---

## 1. Aesthetic direction

**Daylight-first industrial studio.** A workshop bench in good light: cool neutral
canvas, white spec surfaces, crisp 1px hairlines doing the structural work, and the
logo's **Cobalt Blue** reserved for actions and live data. Dark mode is the same
document after hours — same layout, inverted values, no neon.

Principles:

- **Structure over decoration.** Hairline rules, tables, and alignment encode
  hierarchy. No gradient washes, glow orbs, blur blobs, or floating sticker badges.
- **Data is the ornament.** Mono-set specs (layer heights, materials, gram weights,
  prices, tolerances, job IDs) are displayed prominently and precisely instead of
  marketing adjectives.
- **Asymmetric, left-aligned composition.** Hero copy starts at the left edge;
  supporting spec panels sit to the right like an annex to a drawing.
- **Numbering only for real sequences.** "Cara kerja" (01→02→03) is a sequence and
  keeps numbers. Capability cards are not a sequence and lose theirs.
- **One radius, near-square.** `2px` on cards/panels, `4px` on interactive controls.
  No `rounded-full` pills except status dots; no `rounded-2xl` anywhere.
- **The logo is the focal point of the chrome.** `ARS_Logo.png` renders only on
  solid `--surface` header/footer with crisp padding and a 1px hairline — never
  over gradients or busy backgrounds. Cobalt Blue stays the single dominant action
  color so the 3-color logo owns the navbar.

---

## 2. Color tokens (matched to `ARS_Logo.png`)

Logo palette: Cobalt Blue `#0E71B8`, Amber Gold `#F7B724`, Cyan `#1EA6E0`,
Deep Navy `#18224A` gear outlines.

### Light theme (default)

| Token | Hex | Role |
|---|---|---|
| `--page` | `#F4F6F9` | Base canvas — cool industrial off-white |
| `--surface` | `#FFFFFF` | Elevated card / spec-sheet surface (also header/footer) |
| `--border` | `#D6DCE5` | 1px structural hairline |
| `--text` | `#141B33` | Primary ink — deep navy-charcoal, matches logo gear outlines |
| `--text-muted` | `#525E75` | Muted technical label ink |
| `--accent` | `#0E71B8` | **Logo Cobalt Blue** — single dominant action color (CTAs, active nav, live values). White button text. Hover `#0A5A94` |
| `--amber` | `#F7B724` | **Logo Amber Gold** — secondary status highlight only (tags/indicators), always with `#141B33` dark text, never as a background wash behind white text |

### Dark theme (parity, not a second identity)

| Token | Hex |
|---|---|
| `--page` | `#101524` |
| `--surface` | `#171E33` |
| `--border` | `#2A3450` |
| `--text` | `#EEF2F7` |
| `--text-muted` | `#94A0B8` |
| `--accent` | `#2494E0` (brightened cobalt for dark backgrounds) |
| `--amber` | `#F7B724` (with `#101524` dark text) |

Rules:

- Cobalt appears only where something happens: primary buttons, active nav, the
  live infill readout, the slice-cost figure. Never as decoration or washes.
- Amber is a *highlight* (status tags, indicators, selection accents), always paired
  with dark text for contrast. It is never a CTA color.
- Status colors (success/danger) stay semantic and quiet. Warning states use amber.
- `--shadow-card` / `--shadow-raised` collapse to `0 1px 2px` max, used only for
  true overlays (dropdowns, floating consult button). Cards get hairlines.

---

## 3. Typography

| Role | Font | Treatment |
|---|---|---|
| Display / headings | **Space Grotesk** | `font-bold`, `tracking-tight`, `line-height 1.1`. Big and flat — no gradient text, no single-word accent coloring |
| Body / UI | **IBM Plex Sans** | Engineering-heritage sans; body copy `max-w-prose` (~65ch), `leading-7` |
| Technical data | **IBM Plex Mono** | Materials, presets, layer heights, gram weights, prices, order/invoice/job IDs, tolerances |

Rules:

- **No tracked-out ALL-CAPS eyebrow labels.** Section context is a short hairline
  rule plus a plain sentence-case mono label (e.g. `Layanan ARS`).
- Headlines are never "one word in accent color." Emphasis comes from scale and
  placement.
- Line lengths < 80ch everywhere; body copy in Indonesian, plain and specific.

---

## 4. Component & layout rules

### Kill list (AI-slop patterns removed)

1. `blueprint-grid` + `hero-orb` + blur glow blobs — replaced by flat ruled surfaces
   and real spec panels.
2. `shadow-card` / `shadow-xl` glows on cards → 1px `--border` hairlines.
3. 3-column icon-in-a-rounded-box service cards with `hover:-translate-y-1` →
   ruled spec rows (name / scope / mono specs + link).
4. Fake `01/02/03` numbering on non-sequential content → removed; kept only on the
   real 3-step process.
5. Buzzword copy ("Precision at every layer", "ENGINEERED FOR REAL-WORLD WORK",
   middle-dot chrome strings) → real ARS operational facts.
6. `→` arrows appended to CTAs → removed.
7. Centered-everything empty/loading states → left-aligned, directive copy.
8. `rounded-full` category pills / `rounded-2xl` cards → 2px spec tags / 2px panels.

### Component rules

- **Logo:** `ARS_Logo.png` (from `public/`) sits in the header on solid `--surface`
  with a 1px bottom hairline; height ~36–40px, no filter, no rounded container.
- **Buttons:** 4px radius, solid `--accent` (white text) for the single primary
  action per view; hairline-outline ghost otherwise. Color-shift hovers only.
- **Cards / panels:** `--surface`, `1px solid --border`, 2px radius, `divide`
  hairlines internally.
- **Forms:** labels sentence case; technical values (infill %, layer height) in mono.
- **Dark "ink" panels** (Slicing quote aside): stay dark in both themes as the
  "quote ticket" — hairline-divided mono rows, cobalt cost figure.
- **Hero (Home):** left-aligned headline + copy + CTAs (~55%); right side is a
  "Spesifikasi operasional" job-ticket panel separated by a vertical hairline.
- **Floating consult button:** 4px radius, cobalt, single 2px shadow.
- **Header nav active state:** cobalt text + 2px underline offset.
- **Footer:** legal line, WhatsApp dispatch link, mono company descriptor.

### Accessibility floor

- `#0E71B8` with white text ≈ 4.8:1 — safe for button text at all sizes.
- `#F7B724` always carries `#141B33` (light) / `#101524` (dark) text.
- Visible `:focus-visible` ring in cobalt on both themes.
- `prefers-reduced-motion` respected.

---

## 5. Copy grounding (from `docs/ARS_AGENT.md`)

- Hero headline: "Fabrikasi 3D presisi & instalasi server onsite."
- Hero sub: "Cetak 3D fungsional di armada Bambu Lab P2S (PETG, PETG-CF, ABS) dan
  instalasi server 1U–4U di lokasi Anda. Estimasi biaya dihitung dari berat
  filament — Rp 450/gram — sebelum Anda memesan."
- Spec panel data: `ISO 2768-m · ±0.02 mm`, `Gyroid 40% — rekomendasi braket rack`,
  `0.20 mm Standard @BBL P2S`, `Rp 450.000/kunjungan` onsite.
- Business constraints surfaced: "Hardware disediakan klien", "On-premise saja —
  tanpa cloud publik", "Tanpa kode promo — harga tarif baku".
- Process 01–03: Konsultasi → Estimasi → Eksekusi & QC.

---

## 6. Implementation notes

- Token layer: `src/styles/styles.css` maps Tailwind utilities (incl. literal
  `bg-blue-600/700`, `text-blue-*`, `ring-blue-*`) onto the CSS variables above, so
  untouched pages (Cart, Checkout, Payment, Profile, Admin, Ticket, chat widgets)
  inherit the palette automatically.
- Fonts: one link change in `index.html` + `fontFamily` entries in
  `tailwind.config.js`.
- No changes to `lib/api.js`, `App.jsx`, `ProtectedRoute.jsx`, contexts, or data
  props. `npm test` and `npm run build` must stay green.
