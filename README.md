# Meridian

Privacy-first wealth planning platform with on-device AI. Runs entirely in the browser with no backend, no API keys, and no data leaving your device.

[![Build and Deploy](https://github.com/mmostagirbhuiyan/meridian/actions/workflows/deploy.yml/badge.svg)](https://github.com/mmostagirbhuiyan/meridian/actions/workflows/deploy.yml)
[![Tests](https://github.com/mmostagirbhuiyan/meridian/actions/workflows/test.yml/badge.svg)](https://github.com/mmostagirbhuiyan/meridian/actions/workflows/test.yml)

## Features

### On-Device AI Financial Advisor

- Powered by WebLLM running Llama 3.2 1B entirely in-browser
- WebGPU acceleration for responsive inference
- Context-aware analysis of your portfolio data
- Zero server costs, complete privacy

### Portfolio Modeling

- REIT analysis with cash-out refinancing and 1031 exchange modeling
- Retirement accounts: Roth IRA, 401(k), HSA projections
- Brokerage portfolios with dividend reinvestment
- Aggregate view combining multiple investment strategies

### Monte Carlo Simulation

- Probabilistic projections using historical market distributions
- Configurable iterations and confidence intervals
- Goal probability analysis for retirement planning
- FIRE (Financial Independence, Retire Early) calculator

### 3D Visualization

- Interactive portfolio charts built with React Three Fiber
- WebGL-accelerated rendering
- Light/dark theme support

### Additional Tools

- Risk analysis with Sharpe ratio and volatility metrics
- PDF report generation
- Shareable plans via URL encoding

## Architecture

| Layer        | Technology                   |
| ------------ | ---------------------------- |
| UI           | React 18, TypeScript         |
| Styling      | Tailwind CSS v4              |
| Components   | Material-UI                  |
| Charts       | Chart.js, React Three Fiber  |
| AI Inference | WebLLM (WebGPU)              |
| Storage      | Yjs + IndexedDB              |
| Build        | Vite                         |
| Testing      | Vitest                       |
| Hosting      | GitHub Pages                 |

Everything runs client-side. No backend required.

## Development

```bash
git clone https://github.com/mmostagirbhuiyan/meridian.git
cd meridian
npm install
npm run dev
```

Development server: `http://localhost:5173`

```bash
npm test        # Run tests
npm run build   # Production build
npm run deploy  # Deploy to GitHub Pages
```

## Browser Requirements

- Chrome 113+ or Edge 113+ for AI Advisor (WebGPU)
- Any modern browser for core features
- AI model: ~500MB download, cached after first load

## Privacy

All data stays on your device:

- Plans stored in IndexedDB via Yjs
- AI inference via local WebGPU
- No external API calls
- Export/import plans as JSON

## License

MIT
