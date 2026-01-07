# Investment Analyzer

A professional, web-based toolkit for modeling long-term investment strategies. The application supports multiple calculators including real estate investment trusts (REITs), Roth IRA, 401k, health savings accounts (HSAs) and standard brokerage portfolios. Plans can be combined for a holistic view of projected growth.

[![Build and Deploy](https://github.com/mmostagirbhuiyan/multi-fund-model/actions/workflows/deploy.yml/badge.svg)](https://github.com/mmostagirbhuiyan/multi-fund-model/actions/workflows/deploy.yml)
[![Tests](https://github.com/mmostagirbhuiyan/multi-fund-model/actions/workflows/test.yml/badge.svg)](https://github.com/mmostagirbhuiyan/multi-fund-model/actions/workflows/test.yml)

## Key Features

- **Multiple Calculators** – REIT cash flow analysis, Roth IRA and 401k growth projections, HSA tracking and brokerage account modeling.
- **Aggregate Portfolio View** – Model several plans together and analyze combined performance, including Monte Carlo ranges.
- **Interactive Visuals** – Dynamic charts for contributions, portfolio value and asset allocation with configurable time horizons.
- **Real Estate Tools** – Support for cash-out refinancing, 1031 exchanges and property tracking.
- **Shareable Reports** – Generate printable PDF reports and share plan summaries via a single link.
- **Offline-Ready** – Installable PWA with responsive UI built on React and Tailwind CSS.
- **Automatic ETF Data** – GitHub Actions update historical ETF returns used for portfolio assumptions.

## Technology Stack

- **Frontend:** React + TypeScript
- **UI Components:** Material‑UI (MUI)
- **Charts:** Chart.js via react-chartjs-2
- **Build Tool:** Vite
- **Testing:** Vitest

## Getting Started

1. **Clone the repository**

   ```bash
   git clone <repository_url>
   cd multi-fund-model
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Run in development mode**

   ```bash
   npm run dev
   ```

   Open <http://localhost:5173> in your browser.

## Running Tests

Execute the full test suite with:

```bash
npm test
```

Tests run automatically on every pull request via GitHub Actions.

## Building for Production

Create an optimized build in the `dist` directory:

```bash
npm run build
```

The output can be deployed to any static hosting provider.

### Deployment to GitHub Pages

1. Ensure the `gh-pages` package is installed as a dev dependency.
2. Set the `base` path in `vite.config.ts` to your repository name.
3. Add the following scripts to `package.json` if not present:

   ```json
   "predeploy": "npm run build",
   "deploy": "gh-pages -d dist"
   ```

4. Run `npm run deploy` and enable GitHub Pages for the `gh-pages` branch.

## Directory Structure

```
src/
  components/     React components and forms
  logic/          Financial calculation engines
  utils/          Shared utilities including Monte Carlo simulation
  data/           Auto-generated ETF library
public/           PWA manifest and static assets
```

## Automated Data Updates

A scheduled GitHub Action retrieves historical ETF data monthly and updates `src/data/etfLibrary.js`.

## Technical Lessons & Architecture

### Styling & Tailwind CDN

A key learning in this project is the interaction between the **Tailwind Play CDN** and local CSS files.

- **CDN Precedence:** The project uses `<script src="https://cdn.tailwindcss.com"></script>` in `index.html`. This is convenient for rapid development but means that Tailwind utility classes are generated on-the-fly in the browser.
- **CSS Loading Gotcha:** Local styles in `src/index.css` may not reflect in the application if:
    1. They are not explicitly imported in the JavaScript entry point (`src/main.tsx`).
    2. They conflict with CDN-generated styles (standard CSS specificity rules apply).
- **Critical Resets:** To ensure "break-glass" UI fixes (like custom dropdown arrows or scrollbar hiding) always apply regardless of the build environment, vital global styles are maintained directly in the `<style>` block of `index.html`. Always check both `index.html` and `src/index.css` when debugging layout issues.

## Mobile Deployment via Capacitor

Because the application is already an installable PWA, you can package it for iOS and Android with very few code changes using [Capacitor](https://capacitorjs.com/).

1. Install Capacitor:

   ```bash
   npm install @capacitor/core @capacitor/cli --save
   ```

2. Initialize with your app name and package ID:

   ```bash
   npx cap init
   ```

3. Add platforms and sync the built web assets:

   ```bash
   npx cap add ios
   npx cap add android
   npm run build
   npx cap copy
   ```

4. Open the native projects to adjust icons, splash screens and signing settings:

   ```bash
   npx cap open ios    # Xcode
   npx cap open android # Android Studio
   ```

The UI will look the same as the PWA. Rewriting with React Native could offer more native components but requires replacing the existing React codebase.

---

MIT License
