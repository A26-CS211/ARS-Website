# ARS Design System — Precision Additive Manufacturing / Industrial Studio

> PENDING APPROVAL. On approval, this file becomes `frontend/DESIGN.md` and drives
> the component restyle.

Direction for the ARS frontend (`frontend/`). The product is a real fabrication &
server-engineering operation (PT Andalan Rapi Sejahtera): Bambu Lab P2S 3D-print
fleet, onsite server racking, OrcaSlicer-driven quoting. The UI should read like a
**workshop spec sheet / engineering document**, not a SaaS landing page.

All changes respect the existing theme mechanism: `ThemeContext.jsx` writes
`data-theme="light|dark"` on `<html>` and `styles.css` maps Tailwind utilities onto
CSS variables. We keep that architecture and retune the tokens.

---

## 1. Aesthetic direction

**Daylight-first industrial studio.** A workshop bench in good light: cool neutral
canvas, white spec surfaces, crisp 1px hairlines doing the structural work, and one
safety-marking orange reserved for actions and live data. Dark mode is the same
document after hours — same layout, inverted values, no neon.

Principles:

- **Structure over decoration.** Hairline rules, tables, and alignment encode
  hierarchy. No gradient washes, glow orbs, blur blobs, or floating sticker badges.
- **Data is the ornament.** Mono-set specs (layer heights, materials, gram weights,
  prices, tolerances, job IDs) are displayed prominently and precisely instead of
  marketing adjectives.
- **Asymmetric, left-aligned composition.** Hero copy starts at the left edge on a
  ruled grid; supporting spec panels sit to the right like an annex to a drawing.
- **Numbering only for real sequences.** "Cara kerja" (01→02→03) is a sequence and
  keeps numbers. Capability cards are not a sequence and lose theirs.
- **One radius, near-square.** `2px` on cards/panels, `4px` on interactive controls.
  No `rounded-full` pills except status dots; no `rounded-2xl` anywhere.

---

## 2. Color tokens

### Light theme (default)

| Token | Hex | Role |
|---|---|---|
| `--page` | `#F2F4F6` | Base canvas — cool workshop grey |
| `--surface` | `#FFFFFF` | Elevated card / spec-sheet surface |
| `--border` | `#D8DDE3` | 1px structural hairline |
| `--text` | `#14181D` | Primary ink — near-black graphite |
| `--text-muted` | `#5A6470` | Muted technical label ink |
| `--accent` | `#D9480F` | **Safety orange** — the one deliberate accent (CTAs, active states, live values). Hover `#B93A0C` |

### Dark theme (parity, not a second identity)

| Token | Hex |
|---|---|
| `--page` | `#14181C` |
| `--surface` | `#1B2027` |
| `--border` | `#30363F` |
| `--text` | `#ECEFF2` |
| `--text-muted` | `#98A1AC` |
| `--accent` | `#F0652A` (brightened for dark backgrounds) |

Rules:

- Accent appears only where something happens: primary buttons, active nav, the
  live infill readout, the slice-cost figure. Never as decoration or washes.
- Status colors (success/warning/danger) stay semantic and quiet; they are
  operational signals, not brand color.
- `--shadow-card` / `--shadow-raised` collapse to `0 1px 2px rgba(0,0,0,.06)` max,
  used only for true overlays (dropdowns, floating consult button). Cards get
  hairlines, not shadows.

---

## 3. Typography

| Role | Font | Treatment |
|---|---|---|
| Display / headings | **Space Grotesk** (already loaded) | `font-bold`, `tracking-tight`, `line-height 1.1`. Used big and flat — no gradient text, no single-word accent coloring |
| Body / UI | **IBM Plex Sans** | Replaces Plus Jakarta Sans. Engineering-heritage sans; shares DNA with the mono face. Body copy `max-w-prose` (~65ch), `leading-7` |
| Technical data | **IBM Plex Mono** | Replaces JetBrains Mono for family coherence. Materials, presets, layer heights, gram weights, prices, order/invoice/job IDs, tolerances |

Rules:

- **No tracked-out ALL-CAPS eyebrow labels.** Section context is given by a short
  hairline rule plus a plain sentence-case mono label (e.g. `Layanan ARS`), used
  only where it disambiguates.
- Headlines are never "one word in accent color." Emphasis comes from scale and
  placement.
- Line lengths < 80ch everywhere; body copy in Indonesian, plain and specific.

---

## 4. Component & layout rules

### Kill list (AI-slop patterns found in the audit)

1. `blueprint-grid` + `hero-orb` + `bg-blue-200/50 blur-3xl` glow blob in the Home
   hero — replace with a flat ruled surface and a real spec panel.
2. `shadow-card` / `shadow-xl` / `shadow-lg` glows on cards and the floating
   button → 1px `--border` hairlines; overlays get one 2px ambient shadow max.
3. 3-column icon-in-a-rounded-box `ServiceCard` grid with `hover:-translate-y-1`
   → a ruled list/spec table: left column = service name (display font), middle =
   plain-language scope, right = mono specs + link. Icons optional and small.
4. Generic numbered markers `01/02/03` on non-sequential capability cards →
   removed; kept only on the actual 3-step process.
5. Buzzword copy: "Precision at every layer", "ENGINEERED FOR REAL-WORLD WORK",
   "PHYSICAL INFRASTRUCTURE" pill, footer "ON-PREMISE · PRECISION · TRANSPARENT"
   → replaced with real ARS facts (see §5).
6. Floating sticker badge overlapping the hero card corner → removed.
7. `→` arrows appended to every CTA/link → removed; a button's label is enough.
8. Middle-dot meta strings ("A · B · C") in header/footer chrome → plain mono
   labels or removed.
9. Centered-everything empty/loading states → left-aligned, directive copy.
10. `rounded-full` `Pill` for categories → squared 2px spec tag or plain mono text.

### Component rules

- **Buttons:** 4px radius, solid `--accent` for the single primary action per view;
  everything else is a hairline-outline ghost. No translate/scale hover gimmicks —
  color shift only.
- **Cards / panels:** `--surface` background, `1px solid --border`, 2px radius,
  internal divisions via `divide` hairlines.
- **Forms:** keep current field anatomy; labels in sentence case, values in mono
  where technical (infill %, layer height).
- **Dark "ink" panels** (`bg-slate-950` summary aside in Slicing): allowed to stay
  dark in both themes as the "quote ticket" — but rebuilt as a spec receipt:
  hairline-divided rows, mono figures, one accent total.
- **Hero (Home):** left-aligned headline + paragraph + CTAs on the left ~55%;
  right side is a "job ticket" style panel listing real capabilities and live
  specs (materials, presets, tolerance), separated by a vertical hairline on
  desktop. No orb, no glow, no sticker.
- **Floating consult button:** keep position/function; square-ish (4px), hairline
  border, accent background, single small shadow.
- **Header:** hairline bottom border stays; logo tile becomes ink with an accent
  CPU glyph; nav active state = accent text + 2px underline offset, not a pill.
- **Footer:** three quiet columns max — legal line, WhatsApp dispatch link
  (`Hubungi dispatch ARS`), and the real company descriptor in mono.

### Accessibility floor

- `--accent` `#D9480F` with white text ≈ 4.0:1 — used for large/bold button text
  (≥14px bold) and graphical accents; body-size text links use `--text` with
  underline on hover.
- Visible `:focus-visible` ring in accent on both themes (already in place, retune
  color).
- `prefers-reduced-motion` respected (already in place).

---

## 5. Copy grounding (from `docs/ARS_AGENT.md`)

Replace marketing fluff with operational facts:

- Hero headline: "Fabrikasi 3D presisi & instalasi server onsite." — no accent word.
- Hero sub: materials + fleet + tolerance in one sentence:
  "Cetak 3D fungsional di armada Bambu Lab P2S (PETG, PETG-CF, ABS) dan instalasi
  server 1U–4U onsite. Estimasi biaya dihitung dari berat filament — Rp 450/gram —
  sebelum Anda memesan."
- Spec panel data: `ISO 2768-m · ±0.02 mm`, `Gyroid 40% — rekomendasi braket rack`,
  `Preset 0.20 mm Standard @BBL P2S`, `Onsite racking — Rp 450.000/kunjungan`.
- Capabilities section title: "Layanan ARS" with the three real scopes
  (Fabrikasi 3D / Server onsite & racking / Tracking & QC digital).
- Process keeps 01–03 because it is genuinely sequential: Konsultasi → Estimasi →
  Eksekusi & QC.
- Business constraints surfaced, not hidden: "Hardware disediakan klien",
  "On-premise saja — tanpa cloud publik", "Tanpa kode promo — harga tarif baku".

---

## 6. Implementation notes (for the build phase)

- All changes flow through the existing token mapping in `src/styles/styles.css`;
  components keep using plain Tailwind utilities (`bg-white`, `border-slate-200`,
  `text-slate-500`). The orange accent replaces the blue variable values, so most
  components re-skin without class edits. Class edits are reserved for the kill
  list (orbs, shadows, translate hovers, radius, copy).
- Font swap = one `index.html` link change + two `fontFamily` entries in
  `tailwind.config.js`.
- No changes to `lib/api.js`, `App.jsx`, `ProtectedRoute.jsx`, contexts, or data
  props. `npm test` (9 files, 21 tests) must keep passing.
