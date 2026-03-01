# Contributing

Guidelines for contributing to Investment Analyzer.

## Development Setup

Prerequisites: Node.js 20+

```bash
git clone https://github.com/mmostagirbhuiyan/multi-fund-model.git
cd multi-fund-model
npm install
npm run dev
```

The development server runs at `http://localhost:5173`.

## Testing

Run the test suite before submitting changes:

```bash
npm test
```

Tests run automatically on pull requests via GitHub Actions.

## Code Standards

- TypeScript for all source files
- Components in `src/components/`, calculation logic in `src/logic/`
- Follow existing formatting conventions
- Include tests for new functionality

## Pull Request Process

1. Create a feature branch from `main`
2. Ensure `npm test` passes and `npm run build` succeeds
3. Provide a clear description of changes
4. Reference any related issues
5. Wait for CI checks to pass before merging

## ETF Data Updates

ETF reference data (30-year CAGR and expense ratios) is maintained manually in `src/data/etfLibrary.js`. These values rarely change, so no automation is needed.
