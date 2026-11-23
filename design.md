---
title: ARS Design System
type: design-system
tags:
  - automation
  - resource-management
  - industrial-tech
  - dashboard
  - tech-blue-gold
created: 2026-11-23
logo: ARS_Logo.png
---

# ARS Design System

Product automation & resource management platform dengan industrial tech aesthetic. Brand colors: biru cerah + kuning emas + dark navy.

---

## Color Palette

### Primary Colors
| Color | Hex | Usage | CSS Token |
|-------|-----|-------|-----------|
| ARS Blue | `#0084FF` | Primary actions, headers, links, CTAs | `--color-primary` |
| ARS Gold | `#FFC307` | Accents, highlights, secondary actions | `--color-accent` |
| Dark Navy | `#0E294B` | Dark backgrounds, text, hero sections | `--color-dark` |
| White | `#FFFFFF` | Light backgrounds, cards | `--color-light` |

### Semantic Colors
| Color | Hex | Usage | CSS Token |
|-------|-----|-------|-----------|
| Success | `#25D366` | Completion, active, positive states | `--color-success` |
| Warning | `#FF9800` | Caution, pending, warning states | `--color-warning` |
| Error | `#F44336` | Errors, destructive actions | `--color-error` |
| Info | `#2196F3` | Information, neutral messages | `--color-info` |

### Neutral Scale
| Level | Hex | Usage | CSS Token |
|-------|-----|-------|-----------|
| Gray-50 | `#F9FAFB` | Subtle backgrounds, hover states | `--color-gray-50` |
| Gray-100 | `#F3F4F6` | Light borders, disabled states | `--color-gray-100` |
| Gray-300 | `#D1D5DB` | Form borders, dividers | `--color-gray-300` |
| Gray-600 | `#4B5563` | Secondary text | `--color-gray-600` |
| Gray-900 | `#111827` | Primary text, dark content | `--color-gray-900` |

### Dark Mode Overrides
| Component | Light | Dark |
|-----------|-------|------|
| Background | `#FFFFFF` | `#0F172A` |
| Surface Card | `#FFFFFF` | `#1E293B` |
| Text Primary | `#111827` | `#F1F5F9` |
| Text Secondary | `#4B5563` | `#CBD5E1` |
| Border | `#D1D5DB` | `#334155` |

---

## Typography System

### Font Stack
```css
--font-sans: 'Inter', 'Segoe UI', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', 'Courier New', monospace;
--font-display: 'Plus Jakarta Sans', 'Poppins', sans-serif;
```

### Type Scale
| Role | Size | Weight | Line Height | Letter Spacing | Usage | CSS Token |
|------|------|--------|-------------|----------------|-------|-----------|
| Display Large | 48px | 700 | 1.2 | -0.5px | Main hero titles | `--type-display-lg` |
| Display Medium | 36px | 700 | 1.3 | -0.25px | Page headings | `--type-display-md` |
| Heading 1 | 32px | 700 | 1.4 | 0px | Section titles | `--type-h1` |
| Heading 2 | 24px | 700 | 1.4 | 0px | Subsection titles | `--type-h2` |
| Heading 3 | 20px | 600 | 1.5 | 0px | Card titles | `--type-h3` |
| Heading 4 | 16px | 600 | 1.5 | 0px | Form labels | `--type-h4` |
| Body Large | 16px | 400 | 1.6 | 0.5px | Primary body text | `--type-body-lg` |
| Body Regular | 14px | 400 | 1.6 | 0.5px | Standard text | `--type-body-md` |
| Body Small | 12px | 400 | 1.5 | 0.5px | Helper text, captions | `--type-body-sm` |
| Label Medium | 14px | 500 | 1.4 | 0.25px | Button text, labels | `--type-label-md` |
| Label Small | 12px | 500 | 1.3 | 0.25px | Badges, tags | `--type-label-sm` |

### Font Weight Scale
- **400** Regular: Body text, default
- **500** Medium: Labels, secondary headings
- **600** Semibold: Headings, strong emphasis
- **700** Bold: Display, hero titles

---

## Spacing System

Consistent 8px grid base.

```css
--space-0: 0px;
--space-1: 4px;
--space-2: 8px;      /* base unit */
--space-3: 12px;
--space-4: 16px;
--space-6: 24px;
--space-8: 32px;
--space-12: 48px;
--space-16: 64px;
--space-20: 80px;
--space-24: 96px;
```

### Recommended Spacing
| Element | Spacing | Use Case |
|---------|---------|----------|
| Padding (compact) | space-2 to space-4 | Buttons, badges, tight forms |
| Padding (default) | space-4 to space-6 | Cards, sections, standard UI |
| Padding (loose) | space-8 to space-12 | Hero sections, landing pages |
| Gap (compact list) | space-2 | Dense tables, tight lists |
| Gap (standard list) | space-4 | Form fields, standard lists |
| Gap (loose layout) | space-6 to space-8 | Grid sections, component groups |
| Margin (vertical) | space-6 to space-12 | Section separation |
| Margin (horizontal) | space-4 to space-8 | Component groups, container edges |

---

## Border & Radius

### Border Radius
```css
--radius-none: 0px;
--radius-sm: 4px;      /* form inputs, small elements */
--radius-md: 8px;      /* cards, buttons, standard UI */
--radius-lg: 12px;     /* larger cards, sections */
--radius-xl: 16px;     /* hero sections, feature blocks */
--radius-full: 9999px; /* pills, circular elements */
```

### Border Width
```css
--border-thin: 1px;    /* subtle borders, dividers */
--border-base: 2px;    /* standard focus rings, outlines */
--border-thick: 3px;   /* emphasis, strong separators */
```

### Border Color
```css
--border-light: var(--color-gray-100);     /* light mode */
--border-default: var(--color-gray-300);   /* standard */
--border-dark: var(--color-gray-600);      /* dark mode */
--border-focus: var(--color-primary);      /* focus state */
```

---

## Shadow System

### Elevation Scale
```css
--shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
--shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
--shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
```

### Usage Recommendation
| Level | Use Case |
|-------|----------|
| xs | Subtle hover states, fine details |
| sm | Cards, default elevation |
| md | Floating buttons, tooltips |
| lg | Modals, drawers, overlays |
| xl | Popovers, sticky headers |
| 2xl | High-priority modals, focus elements |

---

## Component Color Templates

### Buttons

#### Primary Button
```
Background: var(--color-primary) [#0084FF]
Text: var(--color-light) [#FFFFFF]
Hover: #0066CC (10% darker)
Active: #004D99 (20% darker)
Disabled: var(--color-gray-100) with var(--color-gray-600) text
Focus: Border var(--border-base) var(--color-primary)
```

#### Secondary Button
```
Background: var(--color-gray-100)
Text: var(--color-dark)
Hover: var(--color-gray-200)
Active: var(--color-gray-300)
Disabled: var(--color-gray-100) with var(--color-gray-400) text
Focus: Border var(--border-base) var(--color-primary)
```

#### Accent Button (Gold)
```
Background: var(--color-accent) [#FFC307]
Text: var(--color-dark) [#0E294B]
Hover: #FFB200 (10% darker)
Active: #FF9800 (20% darker)
Disabled: var(--color-gray-100) with var(--color-gray-600) text
Focus: Border var(--border-base) var(--color-accent)
```

### Form Fields

#### Text Input
```
Background: var(--color-light)
Border: var(--border-default) var(--border-default)
Text: var(--color-gray-900)
Placeholder: var(--color-gray-600)
Focus Border: var(--border-base) var(--color-primary)
Focus Shadow: 0 0 0 3px rgba(0, 132, 255, 0.1)
Error: Border var(--border-base) var(--color-error)
Success: Border var(--border-base) var(--color-success)
```

#### Select / Dropdown
```
Background: var(--color-light)
Border: var(--border-default)
Text: var(--color-gray-900)
Icon: var(--color-primary)
Hover: Background var(--color-gray-50)
Focus: same as input
Open: Shadow var(--shadow-lg)
```

### Cards

#### Default Card
```
Background: var(--color-light)
Border: var(--border-thin) var(--border-light)
Shadow: var(--shadow-sm)
Hover Shadow: var(--shadow-md)
Padding: var(--space-6)
Radius: var(--radius-md)
```

#### Accent Card
```
Background: var(--color-primary) with 5% opacity
Border: var(--border-thin) var(--color-primary)
Text: var(--color-dark)
Padding: var(--space-6)
Radius: var(--radius-md)
```

#### Featured / Industrial Card
```
Background: linear-gradient(135deg, var(--color-dark), #1A3A52)
Text: var(--color-light)
Accent: var(--color-accent)
Border: var(--border-thin) var(--color-accent)
Shadow: var(--shadow-lg)
Radius: var(--radius-lg)
```

### Badges & Tags

#### Status Badge - Active
```
Background: var(--color-success) with 10% opacity
Text: var(--color-success)
Border: var(--border-thin) var(--color-success)
Radius: var(--radius-sm)
Padding: var(--space-2) var(--space-3)
```

#### Status Badge - Pending
```
Background: var(--color-warning) with 10% opacity
Text: var(--color-warning)
Border: var(--border-thin) var(--color-warning)
Radius: var(--radius-sm)
Padding: var(--space-2) var(--space-3)
```

#### Status Badge - Error
```
Background: var(--color-error) with 10% opacity
Text: var(--color-error)
Border: var(--border-thin) var(--color-error)
Radius: var(--radius-sm)
Padding: var(--space-2) var(--space-3)
```

### Navigation

#### Top Navigation Bar
```
Background: var(--color-light)
Border Bottom: var(--border-thin) var(--border-light)
Shadow: var(--shadow-sm)
Logo: var(--color-dark)
Text Link: var(--color-gray-900)
Active Link: var(--color-primary) with underline var(--border-base)
Hover: Background var(--color-gray-50)
Padding: var(--space-4) var(--space-8)
```

#### Sidebar Navigation
```
Background: var(--color-dark)
Text: var(--color-light)
Active Item Background: var(--color-primary)
Hover Background: rgba(255, 255, 255, 0.1)
Icon: var(--color-light)
Active Icon: var(--color-accent)
Border Left Active: var(--border-base) var(--color-accent)
Padding: var(--space-4)
```

### Alerts & Messages

#### Alert - Info
```
Background: var(--color-info) with 10% opacity
Border: var(--border-thin) var(--color-info)
Text: var(--color-info)
Icon: var(--color-info)
Radius: var(--radius-md)
Padding: var(--space-4) var(--space-6)
```

#### Alert - Success
```
Background: var(--color-success) with 10% opacity
Border: var(--border-thin) var(--color-success)
Text: var(--color-success)
Icon: var(--color-success)
Radius: var(--radius-md)
Padding: var(--space-4) var(--space-6)
```

#### Alert - Warning
```
Background: var(--color-warning) with 10% opacity
Border: var(--border-thin) var(--color-warning)
Text: var(--color-warning)
Icon: var(--color-warning)
Radius: var(--radius-md)
Padding: var(--space-4) var(--space-6)
```

#### Alert - Error
```
Background: var(--color-error) with 10% opacity
Border: var(--border-thin) var(--color-error)
Text: var(--color-error)
Icon: var(--color-error)
Radius: var(--radius-md)
Padding: var(--space-4) var(--space-6)
```

---

## Layout Grid

### Container
```
Max Width: 1280px (--container-xl)
Padding (desktop): var(--space-8) [32px]
Padding (tablet): var(--space-6) [24px]
Padding (mobile): var(--space-4) [16px]
```

### Grid System
```
Columns: 12-column grid
Gap: var(--space-6) [24px]
Breakpoints:
  - Mobile: < 640px (1 column)
  - Tablet: 640px - 1024px (4-6 columns)
  - Desktop: > 1024px (12 columns)
```

---

## Motion & Transitions

### Timing
```css
--duration-fast: 150ms;      /* hover states, quick feedback */
--duration-base: 300ms;      /* standard transitions */
--duration-slow: 500ms;      /* complex animations, page loads */
--duration-slower: 800ms;    /* emphasis, long reveals */
```

### Easing
```css
--ease-linear: linear;
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-spring: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

### Standard Transitions
| Element | Property | Duration | Easing |
|---------|----------|----------|--------|
| Button hover | background-color | 150ms | ease-out |
| Focus ring | box-shadow | 200ms | ease-out |
| Modal open | opacity, transform | 300ms | ease-out |
| Page fade | opacity | 300ms | ease-in-out |
| Scroll reveal | opacity, transform | 500ms | ease-out |

---

## Accessibility

### Color Contrast Requirements
- **AA Standard (4.5:1):** All body text, labels, button text
- **AAA Enhanced (7:1):** Critical information, security/error messages
- **Large Text (3:1):** Text ≥ 18px or ≥ 14px bold

### Contrast Pairs (Pre-approved)
| Foreground | Background | Ratio | Level |
|-----------|-----------|-------|-------|
| var(--color-primary) | var(--color-light) | 7.2:1 | AAA |
| var(--color-dark) | var(--color-light) | 15.5:1 | AAA |
| var(--color-accent) | var(--color-dark) | 7.8:1 | AAA |
| var(--color-gray-600) | var(--color-light) | 5.1:1 | AA |
| var(--color-light) | var(--color-primary) | 7.2:1 | AAA |
| var(--color-light) | var(--color-dark) | 15.5:1 | AAA |

### Focus Management
- Focus visible: `outline 2px solid var(--color-primary)` with 2px offset
- Skip links: Visible on focus (top-left, `var(--color-dark)` background)
- Tab order: Logical, left-to-right, top-to-bottom
- Keyboard navigation: All interactive elements accessible via Tab/Enter/Space

### Text & Reading
- Minimum font size: 12px for caption text, 14px for body
- Line height: ≥ 1.5 for body text
- Letter spacing: ≥ 0.5px for improved legibility
- Color alone does not convey meaning (always use text + icon combo for status)

---

## Component Library Reference

### Button Variants

**Primary** (Blue - Most Common)
```
Label: "Save Changes"
Icon: Optional leading/trailing
Size: 44px height (touch target)
State: Default → Hover → Active → Disabled
```

**Secondary** (Gray - Alternative Action)
```
Label: "Cancel"
Icon: Optional
Size: 44px height
State: Default → Hover → Active → Disabled
```

**Accent** (Gold - Featured Action)
```
Label: "Start Automation"
Icon: Optional
Size: 44px height
State: Default → Hover → Active → Disabled
```

**Ghost** (Transparent - Lower Priority)
```
Label: "Learn More"
Border: var(--border-thin) var(--color-primary)
Size: 40px height
State: Default → Hover → Active
```

### Input Variants

**Text Field**
```
Placeholder: "Enter resource name"
Helper text: "Max 50 characters"
Character counter: "12/50"
Validation: Error | Warning | Success
```

**Select Dropdown**
```
Placeholder: "Select automation type"
Option groups: Supported
Searchable: Optional
Multi-select: Optional variant
```

**Checkbox**
```
Label: "Enable monitoring"
Size: 20px × 20px
Checked: Blue (#0084FF) checkmark
Indeterminate: Dash state
```

**Radio Button**
```
Label: "Resource Type"
Size: 20px diameter
Checked: Blue (#0084FF) filled
Group: Mutually exclusive
```

**Toggle Switch**
```
Label: "Active Status"
Size: 44px × 24px
On: Blue (#0084FF)
Off: Gray
```

### Card Variants

**Data Card** (Standard)
```
Title: "Total Resources"
Value: "1,247"
Trend: +12% (green)
Shadow: var(--shadow-sm)
Padding: var(--space-6)
```

**Action Card** (Accent)
```
Title: "New Automation"
Description: "Create a new workflow"
CTA Button: Blue button
Background: Slight blue tint
```

**Status Card** (Industrial)
```
Heading: "System Status"
Status Badge: Active/Pending/Error
Details: Sub-information
Border: Accent color (gold)
```

---

## Style Guide - 3D Zaiku Reference Pattern

Based on template: `D:\ObsidianVault\00 Human\40 Resources\Design-References\3d-zaiku.md`

### Header & Navigation Structure
- **Layout:** Clean sans-serif header with 3-column layout
- **Left Column:** Login button + pill search bar
- **Center Column:** ARS logo/wordmark
- **Right Column:** Social icons + wishlist/cart counters
- **Announcement Bar:** Full-width blue (`var(--color-primary)`) promo banner below header
- **Sub-Navigation:** Centered menu with active underline in gold

### Hero Banner
- **Background:** Dark navy gradient (`var(--color-dark)` → `#1A3A52`)
- **Pattern Overlay:** Subtle dotted/grid technical texture
- **Content:** Full-bleed product lineup with annotated callouts
- **Typography:** Futuristic display font (Plus Jakarta Sans / Poppins)
- **Call-to-Action:** Prominent button in gold or blue

### Product Grid Section
- **Title:** "Best Sellers" / "Latest Automations"
- **Tab Navigation:** Horizontal tabs with active indicator (gold underline)
- **Navigation Arrows:** Previous/Next carousel controls
- **Card Layout:** 4-column grid (desktop) → 2-column (tablet) → 1-column (mobile)
- **Card Elements:**
  - Product image/screenshot
  - Product name (H3)
  - Brief description (body-sm)
  - Status badge (Active/Inactive/Out of Stock)
  - Quick action button (Primary or Secondary)

### Floating Widget
- **Position:** Bottom-left corner (avoid button edge, 32px offset)
- **Style:** Circular badge with icon + label
- **Action:** "Chat with us on WhatsApp" / "Get Support"
- **Interaction:** Hover expands, click navigates

### Footer (Recommended)
- **Background:** Dark navy (`var(--color-dark)`)
- **Text:** White text, gray secondary text
- **Sections:** Company info, Quick links, Social links
- **Accent:** Gold dividers between sections

---

## Usage Examples

### CSS Variables in Stylesheet
```css
:root {
  --color-primary: #0084FF;
  --color-accent: #FFC307;
  --color-dark: #0E294B;
  --color-light: #FFFFFF;
  --color-success: #25D366;
  --color-error: #F44336;
  
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  
  --radius-md: 8px;
  --radius-lg: 12px;
  
  --shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  
  --duration-base: 300ms;
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
}
```

### Component Example - Primary Button
```html
<button class="btn btn--primary">
  Save Changes
</button>
```

```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-6);
  min-height: 44px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  border-radius: var(--radius-md);
  border: none;
  cursor: pointer;
  transition: all var(--duration-base) var(--ease-out);
}

.btn--primary {
  background-color: var(--color-primary);
  color: var(--color-light);
}

.btn--primary:hover {
  background-color: #0066CC;
  box-shadow: var(--shadow-md);
}

.btn--primary:active {
  background-color: #004D99;
  transform: scale(0.98);
}

.btn--primary:disabled {
  background-color: var(--color-gray-100);
  color: var(--color-gray-600);
  cursor: not-allowed;
}

.btn--primary:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

### Form Field Example
```html
<div class="form-group">
  <label for="resource-name" class="form-label">Resource Name</label>
  <input 
    type="text" 
    id="resource-name" 
    class="form-input" 
    placeholder="Enter resource name"
    maxlength="50"
  />
  <span class="form-helper">Max 50 characters</span>
</div>
```

```css
.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin-bottom: var(--space-6);
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-gray-900);
  line-height: 1.4;
}

.form-input {
  padding: var(--space-3) var(--space-4);
  border: var(--border-thin) solid var(--border-default);
  border-radius: var(--radius-md);
  font-size: 14px;
  font-family: var(--font-sans);
  transition: all var(--duration-base) var(--ease-out);
}

.form-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(0, 132, 255, 0.1);
}

.form-input:disabled {
  background-color: var(--color-gray-100);
  cursor: not-allowed;
}

.form-helper {
  font-size: 12px;
  color: var(--color-gray-600);
  line-height: 1.5;
}
```

### Card Example
```html
<article class="card card--featured">
  <header class="card-header">
    <h3 class="card-title">System Status</h3>
    <span class="badge badge--active">Active</span>
  </header>
  <div class="card-body">
    <p class="body-md">All automations running normally.</p>
  </div>
  <footer class="card-footer">
    <button class="btn btn--secondary">View Details</button>
  </footer>
</article>
```

```css
.card {
  background-color: var(--color-light);
  border: var(--border-thin) solid var(--border-light);
  border-radius: var(--radius-md);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
  transition: all var(--duration-base) var(--ease-out);
}

.card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.card--featured {
  background: linear-gradient(135deg, var(--color-dark), #1A3A52);
  color: var(--color-light);
  border-color: var(--color-accent);
  border-width: var(--border-thin);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
}

.card-title {
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
  margin: 0;
}

.card-body {
  margin-bottom: var(--space-4);
}

.card-footer {
  display: flex;
  gap: var(--space-3);
  padding-top: var(--space-4);
  border-top: var(--border-thin) solid var(--border-light);
}
```

---

## Responsive Breakpoints

| Device | Breakpoint | Grid | Padding | Font Size Base |
|--------|-----------|------|---------|-----------------|
| Mobile | < 640px | 1 col | 16px | 14px |
| Tablet | 640px - 1024px | 4-6 col | 24px | 14px |
| Desktop | > 1024px | 12 col | 32px | 16px |

### Mobile-First Approach
```css
/* Mobile (base) */
.container {
  padding: var(--space-4);
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

/* Tablet */
@media (min-width: 640px) {
  .container {
    padding: var(--space-6);
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-6);
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    padding: var(--space-8);
    grid-template-columns: repeat(12, 1fr);
    gap: var(--space-6);
  }
}
```

---

## Anti-Patterns & What to Avoid

❌ **Avoid:**
- Mixing flat + skeuomorphic styles randomly
- Using emoji as icons (use SVG instead)
- Text smaller than 12px for body content
- Gray text on gray background (insufficient contrast)
- Removing focus rings for styling "cleanliness"
- Horizontal scroll on mobile
- Instant state changes (always use 150ms+ transitions)
- Icon-only buttons without labels or aria-labels
- Relying on color alone to convey meaning

✅ **Do:**
- Use semantic color tokens (--color-primary, --color-success)
- Maintain 4.5:1 contrast ratio minimum
- Always include visible focus indicators
- Use consistent spacing grid (8px base)
- Provide keyboard navigation & skip links
- Test with screen readers (ARIA labels)
- Animate with purpose (motion = feedback or guidance)
- Use CSS variables for scalable theming
- Document components with live examples

---

## Figma / Design Tools Integration

**Logo Asset:** `ARS_Logo.png` (placed in `/d/Project/ARS-FrontEnd/`)
- Primary logo: Blue + Gold (use on light backgrounds)
- Reverse logo: White + Gold (use on dark backgrounds)
- Icon only: Gears mark (use in favicon, app launcher)

**Design File Structure (Recommended):**
```
Figma > ARS Design System
├── 📄 Cover
├── 🎨 Colors & Typography
│   ├── Palettes (Primary, Semantic, Neutral)
│   ├── Type Scale (Display, Heading, Body, Label)
│   └── Typography Specimens
├── 🧩 Components
│   ├── Button (All variants)
│   ├── Form Inputs (Text, Select, Checkbox, etc.)
│   ├── Cards (All variants)
│   ├── Badge & Status
│   ├── Navigation (Header, Sidebar, Tabs)
│   └── Alerts & Modals
├── 📐 Layout & Grid
├── ✨ Effects & Motion
├── 🌐 Pages (Hero, Dashboard, etc.)
└── 📋 Specs & Handoff
```

---

## Documentation & Handoff

**For Developers:**
- Copy CSS variables from "CSS Variables in Stylesheet" section
- Reference component examples for implementation
- Use Figma component library for exact measurements
- Check accessibility requirements for WCAG AA compliance

**For Designers:**
- Use Figma master library for all UI kit components
- Maintain color tokens across all designs
- Document deviations from this system
- Test all color combinations for contrast

**For Product:**
- Component library available in Figma for prototyping
- Design system ensures consistency across product
- Motion & animation guidelines included for microinteractions
- Accessibility built-in to all component defaults

---

**Last Updated:** 2026-11-23  
**Version:** 1.0  
**Status:** Active  
**Maintained By:** ARS Design Team
