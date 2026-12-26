# Nova — Interactive Pricing Cards

A responsive, interactive pricing section built from scratch with **HTML, CSS, and vanilla JavaScript** (no frameworks or libraries). It was completed as part of the **Interndom Frontend Development internship** (Task 2).

Four plans — **Free, Basic, Pro, and Premium** — are rendered from a JavaScript data array, with a monthly/yearly switch, category filters, and smooth hover effects.

## Preview

```
┌───────────┬───────────┬───────────┬───────────┐
│   Free    │   Basic   │    Pro    │  Premium  │
│   $0      │   $12     │   $29     │   $59     │
│           │           │ ★ Popular │           │
└───────────┴───────────┴───────────┴───────────┘
      Monthly  [ ●——— ]  Yearly · Save 20%
```

> Open `index.html` in a browser to see it live.

## Features

### Cards
- 4 pricing cards: Free, Basic, Pro, Premium
- Each card includes an SVG icon, title, description, price, billing label, feature list, and call-to-action button
- Exactly one card (Pro) is marked **Most Popular** with a visible badge, dark gradient background, and a purple glow
- Card layout is generated entirely by JavaScript from the `PLANS` array

### JavaScript
1. **Monthly / Yearly toggle**
   - A real accessible switch (`role="switch"` + `aria-checked`)
   - Recalculates every price in place (no reload) and swaps `/month` ↔ `/year`
   - Yearly prices are 20% off (`yearly = monthly × 12 × 0.8`), with a **Save 20%** chip
   - The active billing label and helper text update too
2. **Category filters**
   - **All / Basic / Premium** buttons with hand-tagged cards via `data-category`
   - The active filter has a filled gradient style; cards animate in and out
   - Filter logic uses DOM properties (`hidden`) and `aria-pressed` states
3. **Hover effect**
   - Cards lift, gain a deeper shadow, and change border color with a smooth transition
   - The popular card has an extra glow on hover

### Layout & UX
- **CSS Grid:** 4 columns on desktop, 2 on tablet (≤1140px), 1 on mobile (≤640px)
- No horizontal scrolling at any width
- One color palette defined with CSS custom properties
- Extra polish: toast feedback on plan selection, animated card entrance, screen-reader live announcements, and `prefers-reduced-motion` support

### Accessibility
- Semantic landmarks (`header`, `main`, `footer`, `section`)
- Keyboard-focusable switch, filters, and CTAs with visible focus rings
- `aria-pressed` on filters, `aria-checked` on the switch
- Live region announces price and filter changes
- Decorative SVGs are hidden from assistive tech

## Filter categories

The filter row has three buttons while there are four plans, so the plans are grouped into two tiers:

| Filter | Cards shown |
| --- | --- |
| **All** | Free, Basic, Pro, Premium |
| **Basic** | Free, Basic |
| **Premium** | Pro, Premium |

The mapping lives in the `category` field of each plan in `script.js`.

## File structure

```
Task 2/
├── index.html      # Page structure, hero, switch, filters, card mount point
├── style.css       # Design tokens, layout, cards, responsive rules, animations
├── script.js       # Plan data, rendering, billing toggle, filters, toast
├── README.md
└── .gitignore
```

## How to run

No build step or dependencies are required.

**Option 1 — open directly**

Double-click `index.html`, or right-click → *Open with* your browser.

**Option 2 — local server (recommended)**

```bash
# Python 3
python -m http.server 5500
```

Then visit <http://localhost:5500>.

**Option 3 — VS Code Live Server**

Install the *Live Server* extension, right-click `index.html`, and choose **Open with Live Server**.

> Note: the page loads the Inter font from Google Fonts. Offline, it falls back to the system font stack — everything still works.

## Tech used

- HTML5 (semantic markup, ARIA)
- CSS3 (custom properties, CSS Grid, Flexbox, transitions, keyframes, media queries)
- Vanilla JavaScript (ES6+: arrays, `map`/`find`/`forEach`, template literals, event delegation, Web Animations API)
- Git + GitHub

## What I practiced

- Separating data from presentation with a render function
- Updating the DOM efficiently instead of re-rendering everything
- Building accessible interactive components
- Responsive design with Grid and container padding
- Organizing CSS with variables, comments, and clear sections

## Author

Ahmed — Frontend Development Intern @ Interndom
