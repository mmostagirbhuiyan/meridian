# Investment Analyzer

A client-side financial planning toolkit for modeling long-term investment strategies. Supports REIT cash flow analysis, retirement accounts (Roth IRA, 401k, HSA), and brokerage portfolios with Monte Carlo simulation.

[![Build and Deploy](https://github.com/mmostagirbhuiyan/multi-fund-model/actions/workflows/deploy.yml/badge.svg)](https://github.com/mmostagirbhuiyan/multi-fund-model/actions/workflows/deploy.yml)
[![Tests](https://github.com/mmostagirbhuiyan/multi-fund-model/actions/workflows/test.yml/badge.svg)](https://github.com/mmostagirbhuiyan/multi-fund-model/actions/workflows/test.yml)

## Features

### Financial Calculators

- REIT analysis with cash-out refinancing and 1031 exchange modeling
- Retirement account projections (Roth IRA, 401k, HSA)
- Brokerage portfolio growth with dividend reinvestment
- Aggregate portfolio view combining multiple investment plans

### Monte Carlo Simulation

- Probabilistic projections using historical market distributions
- Configurable iteration count and confidence intervals
- Goal probability analysis for retirement planning

### On-Device AI Advisor

- Financial guidance powered by WebLLM (Llama 3.2 1B)
- Runs entirely in-browser via WebGPU acceleration
- No API keys, no server costs, complete data privacy
- Context-aware analysis of your portfolio data

### 3D Portfolio Visualization

- Interactive growth charts using React Three Fiber
- WebGL-accelerated rendering with orbit controls
- Theme-aware styling (light/dark mode support)

### Additional Tools

- FIRE (Financial Independence, Retire Early) calculator
- Risk analysis with Sharpe ratio and volatility metrics
- PDF report generation
- Shareable plan links via URL encoding

## Technical Architecture

| Layer        | Technology                    |
| ------------ | ----------------------------- |
| UI Framework | React 18 + TypeScript         |
| Styling      | Tailwind CSS + CSS Variables  |
| Components   | Material-UI (MUI)             |
| Charts       | Chart.js, React Three Fiber   |
| AI Inference | WebLLM (WebGPU)               |
| Build        | Vite                          |
| Testing      | Vitest                        |
| Deployment   | GitHub Pages (static)         |

The application runs entirely client-side. All calculations, AI inference, and data storage occur in the browser. No backend services are required.

## Getting Started

```bash
# Clone and install
git clone https://github.com/mmostagirbhuiyan/multi-fund-model.git
cd multi-fund-model
npm install

# Development server
npm run dev

# Run tests
npm test

# Production build
npm run build
```

The development server runs at `http://localhost:5173`.

## Deployment

The application deploys to GitHub Pages via the `gh-pages` branch:

```bash
npm run deploy
```

This runs the build and publishes the `dist` directory. Ensure the `base` path in `vite.config.ts` matches your repository name.

## Project Structure

```
src/
  components/     UI components and forms
  components/3d/  Three.js visualization components
  hooks/          Custom React hooks (useWebLLM, etc.)
  logic/          Financial calculation engines
  utils/          Monte Carlo simulation, chart config
  data/           ETF library (auto-updated monthly)
```

## Browser Requirements

- Chrome 113+ or Edge 113+ for AI Advisor (WebGPU required)
- Any modern browser for core functionality
- AI model download (~500MB, cached after first load)

## Data Privacy

All data remains on your device:

- Plans stored in browser localStorage
- AI inference runs locally via WebGPU
- No external API calls for calculations
- Optional: export/import plans as JSON files

## License

MIT
