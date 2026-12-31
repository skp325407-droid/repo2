# PlateBuilder — Food Group Plate Builder

A modern, responsive single-page web application for building balanced meals from the five food groups. Built with **HTML5**, **React 18 + TypeScript**, **Vite**, and **Tailwind CSS** — no backend required.

**Department: BCA • Year: II • Project: Food Group Plate Builder**

## Palette

| Role | Tailwind family | Feel |
| --- | --- | --- |
| Fresh greens | `leaf` | Vegetables & primary actions |
| Warm oranges | `citrus` | Grains & highlights |
| Coral reds | `coral` | Fruits & accents |
| Sky blues | `sky` | Protein, dairy & calm surfaces |
| Soft whites | `sand` / white | Airy, health-focused canvas |

## Architecture

```
index.html                     HTML5 shell + Google Fonts (DM Sans, Fraunces)
src/
  main.tsx                     React entry point
  App.tsx                      3-column dashboard, state, scoring, presets & persistence
  index.css                    Tailwind layers, palette backgrounds, animations
  data/foods.ts                Food group definitions, 44 foods, meal presets & tips
  components/
    Header.tsx                 Custom SVG plate logo, title + 5 scroll-aware nav tabs
    PlateCanvas.tsx            Realistic SVG plate, dynamic wedges, quick-add badges & drag tray
    PlateSplitControls.tsx     Percentage sliders that rebalance the 5 wedges to 100%
    PortionControls.tsx        Serving-size selector + per-group serving steppers
    FoodPantry.tsx             Searchable, group-tabbed, diet-filterable food library
    SavedPlates.tsx            Save, name, reload & delete plates in localStorage
    ProjectInfoFooter.tsx      Bottom project pill + Problem/Solution overview modal
  utils/
    portions.ts                Rebalancing math that always sums to 100%
tailwind.config.js             Custom color tokens, font families & shadows
vite.config.ts                 Vite + React plugin config
```

## Interactive Visual Plate (Phase 2)

- **Realistic SVG plate** with ceramic rim, soft drop shadow, subtle sheen, and five color-coded wedges:
  Vegetables (green), Whole Grains (amber/gold), Proteins (coral red), Fruits (orange), and Dairy & Healthy Fats (blue).
- **Dynamic wedge resizing** — `rebalancePercentages()` in `src/utils/portions.ts` redistributes the remaining percentage proportionally whenever a slider moves, so all five wedges always total exactly 100%. An **Auto-split from plate contents** button derives the percentages from your current servings.
- **On-plate labels** — each wedge shows its food-group icon, name, and live percentage. Full names show at ≥12%, abbreviated names at 8–11%, and below 8% the name is hidden to prevent overlap.
- **Floating quick-add badges** — seven circular `+` food badges (broccoli, carrots, brown rice, chicken, salmon, apple, avocado) orbit the outer rim; clicking one adds a portion to that group and bounces its wedge.
- **HTML5 drag-and-drop** — drag items from the Quick Drag Tray directly onto the matching wedge for a bounce animation; dropping onto the wrong wedge shows a friendly hint.

## Header & Navigation

- Custom inline SVG **plate logo** showing the four plate quadrants plus a dairy side cup.
- Title **PlateBuilder** with subtitle **BCA Project • Food & Nutrition**.
- Five tabs with active state and smooth scroll:
  **Plate Builder**, **Food Database**, **Meal Balance**, **Nutrition Insights**, **Saved Plates**.

## Three-Column Dashboard

A balanced `lg:grid-cols-12` layout (three 4-column tracks) that stacks cleanly on tablet and mobile:

| Column | Contents |
| --- | --- |
| **Left** — Interactive visual plate | Color-coded SVG plate with dynamic wedges, floating quick-add badges, drag tray, food tokens, and Copy / Shuffle / Clear actions |
| **Center** — Portion controls & filters | Plate Split sliders (always 100%), serving-size selector (0.75×–1.5×), per-group `−/+` serving steppers, and the searchable, diet-filterable Food Database |
| **Right** — Live breakdown & score | Animated balance score gauge (0–100), per-group serving bars, nutrition totals, macro mix, fiber progress, variety counts, and removable food chips |

## Project Info Footer

A fixed bottom pill displays **Department: BCA • Year: II • Project: Food Group Plate Builder** and toggles a modal with the **Problem Description** and **Solution Overview** (close with the button, backdrop, or `Esc`).

## Additional Features

- Meal presets and **Surprise me** plate generator.
- **Saved Plates** — name and store favorite plates locally, then reload or delete them.
- **Copy plate** — copies a readable meal summary to the clipboard.
- Active plate persisted in `localStorage`; keyboard-navigable plate sections and reduced-motion support.

## Setup & Scripts

```bash
npm install        # install dependencies
npm run dev        # start the Vite dev server (http://localhost:5173)
npm run build      # type-check and produce a production build in dist/
npm run preview    # preview the production build
```
