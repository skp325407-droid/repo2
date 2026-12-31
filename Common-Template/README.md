# PlateBuilder — Food Group Plate Builder

A modern, responsive single-page web application for building balanced meals from the five food groups. Built with **HTML5**, **React 18 + TypeScript**, **Vite**, **Tailwind CSS**, and **Chart.js** — no backend required.

**Department: BCA • Year: II • Project: Food Group Plate Builder**

## Palette

| Role | Tailwind family | Feel |
| --- | --- | --- |
| Fresh greens | `leaf` | Vegetables & primary actions |
| Warm oranges | `citrus` | Grains & highlights |
| Coral reds | `coral` | Proteins & accents |
| Soft oranges | `orange` | Fruits & warmth |
| Sky blues | `sky` | Dairy & healthy fats, calm surfaces |
| Soft whites | `sand` / white | Airy, health-focused canvas |

## Architecture

```
index.html                     HTML5 shell + Google Fonts (DM Sans, Fraunces)
src/
  main.tsx                     React entry point
  App.tsx                      View switching, state, scoring, recommendations & persistence
  index.css                    Tailwind layers, custom sliders, dark theme, animations & print CSS
  data/
    foods.ts                   Food group definitions, 46 foods, meal presets & tips
    plans.ts                   Meal types, diets, targets, guidelines & real-world recommendations
  hooks/
    useAnimatedPercentages.ts  Cubic-bezier easing for wedge & slider transitions
  components/
    Header.tsx                 Custom SVG plate logo, title, 5 view tabs & dark-mode toggle
    PlateCanvas.tsx            Realistic SVG plate, dynamic wedges, hover tooltips & drag tray
    CustomizationPanel.tsx     Meal type, diet pills, 5 locked sliders & reset controls
    PortionControls.tsx        Small/Medium/Large serving size + per-group steppers
    BalanceScoreRing.tsx       Animated 0–100% score ring
    TargetActualBars.tsx       Target vs. actual bars with target markers
    BenefitsFeedback.tsx       Dynamic rule-based benefits & tips
    MealSummaryCard.tsx        Calories, fiber, protein & carbs summary
    FoodPantry.tsx             Searchable, group-tabbed, diet-filterable food database
    NutritionCharts.tsx        Chart.js macro doughnut & guideline comparison bar chart
    RecommendationsModal.tsx   Real-world meal ideas ranked by ratio match
    WelcomeTour.tsx            3-step interactive onboarding tour
    ConfettiBurst.tsx          Celebratory confetti at 95%+ score
    SavedPlates.tsx            Save, name, reload & delete full plate setups in localStorage
    ProjectInfoFooter.tsx      Bottom project pill + Problem/Solution overview modal
  utils/
    portions.ts                Locked-group rebalancing math that always sums to 100%
    nutrition.ts               Proportion-based nutrition estimates & macro shares
tailwind.config.js             Custom color tokens, font families, shadows & dark mode
vite.config.ts                 Vite + React plugin config (relative base for Android assets)
android/                       Native Android WebView shell (Gradle + AGP 9.3.1)
scripts/build-apk.ps1          Builds web bundle and packages the installable APK
apk/platebuilder-1.0.0.apk     Generated release APK (signed with debug key)
```

## Interactive Visual Plate (Phase 2)

- **Realistic SVG plate** with ceramic rim, soft drop shadow, subtle sheen, and five color-coded wedges:
  Vegetables (green), Whole Grains (amber/gold), Proteins (coral red), Fruits (orange), and Dairy & Healthy Fats (blue).
- **Dynamic wedge resizing** — `rebalancePercentages()` in `src/utils/portions.ts` redistributes the remaining percentage proportionally (respecting user locks) so all five wedges always total exactly 100%. An **Auto-split from foods** button derives percentages from current servings.
- **On-plate labels** — each wedge shows its icon, name, and live percentage. Full names show at ≥12%, abbreviated names at 8–11%, and below 8% the name is hidden to prevent overlap.
- **Hover tooltips** explain what each food group contributes and its live share.
- **Floating quick-add badges** — seven circular `+` food badges orbit the outer rim; clicking one adds a portion to that group and bounces its wedge.
- **HTML5 drag-and-drop** — drag items from the Quick Drag Tray directly onto the matching wedge for a bounce animation; dropping onto the wrong wedge shows a friendly hint.

## Customization & Live Analytics (Phases 3 & 4)

- **Meal Type** segmented control (Breakfast, Lunch, Dinner, Snack) with tailored percentage targets.
- **Dietary Preference** pills (Balanced, Vegetarian, Vegan, High-Protein, Keto/Low-Carb) that smoothly animate wedges and sliders and filter appropriate foods.
- **Five synchronized sliders** with color fills, recommended target markers, and per-group **lock** buttons; locked groups stay fixed while the others rebalance to 100%.
- **Plate Balance Score** ring (0–100%) measured against the selected meal type + diet target, with animated **target vs. actual** bars and dynamic **Key Benefits & Tips** (e.g. *High Fiber*, *Add more protein for satiety*).
- **Live summary card** for Calories (kcal), Fiber (g), Protein (g), and Carbs (g) with **Small / Medium / Large** portion scaling.

## Multi-View Features (Phase 5)

Header tabs switch main content views instantly (single page, no reloads):

| View | What's inside |
| --- | --- |
| **Plate Builder** | 3-column dashboard: visual plate + actions, customization & food pantry, live breakdown & score |
| **Food Database** | 46 foods grouped by category with search, group tabs, diet filters, serving sizes, calories, and **Add to My Plate** |
| **Meal Balance** | Plate preview + score ring, target bars, benefits & summary |
| **Nutrition Insights** | Chart.js doughnut for Carbs/Protein/Fats and bar comparison to standard dietary guidelines |
| **Saved Plates** | Save full setups (foods, percentages, meal type, diet, portion size) with reload and delete |

- **Get Meal Recommendations** modal ranks real-world meals (e.g. *Grilled Salmon Quinoa Bowl*, *Mediterranean Chickpea Plate*) by how closely they match your current ratios and diet.
- **Reset to Ideal Plate** restores target ratios and diet-appropriate foods in one click.

## Visual Polish & Accessibility (Phase 6)

- Cubic-bezier transitions across wedges, sliders, bars, and modals; celebratory **confetti** when reaching a 95%+ balance score.
- **3-step interactive welcome tour**, **dark/light mode toggle**, **Download / Print Plate** via a clean `@media print` stylesheet, and clipboard summary copy.
- WCAG AA-conscious contrast, keyboard-operable SVG wedge sections, ARIA roles/labels/live regions, and `prefers-reduced-motion` support.

## Project Info Footer

A fixed bottom pill displays **Department: BCA • Year: II • Project: Food Group Plate Builder** and toggles a modal with the **Problem Description** and **Solution Overview** (close with the button, backdrop, or `Esc`).

## Setup & Scripts

```bash
npm install        # install dependencies
npm run dev        # start the Vite dev server (http://localhost:5173)
npm run build      # type-check and produce a production build in dist/
npm run preview    # preview the production build
npm run build:apk  # build the installable Android APK into apk/platebuilder-1.0.0.apk (Windows)
```

## Android APK

`android/` is a minimal native Android WebView shell (package `edu.bca.platebuilder`,
minSdk 24, targetSdk 36) that bundles the built SPA into `assets/www` and serves it from a
virtual HTTPS origin so ES modules and `localStorage` work offline. Run `npm run build:apk`
to produce `apk/platebuilder-1.0.0.apk` and `public/PlateBuilder.apk`, then install with
`adb install -r apk\platebuilder-1.0.0.apk`. The release build uses the debug signing config
for sideloading; configure a production keystore before publishing to a store.

**Direct download in the web app:** the download buttons point to the public HTTPS file
(`https://raw.githubusercontent.com/skp325407-droid/repo2/main/Common-Template/public/PlateBuilder.apk`)
so Android can install it from any network, with a "local copy" fallback served at
`/PlateBuilder.apk` (`application/vnd.android.package-archive`) for offline / same-Wi-Fi use.
Tap **Download Android APK** (hero), the **📲 APK** button in the header, or the **Install APK**
banner on Android, then open the downloaded file (allow "Install unknown apps" if prompted).
