# Contributing

Thank you for your interest in improving Investment Analyzer! This guide outlines the recommended development workflow and contribution process.

## Local Development

1. **Install Node.js 20** and clone the repository.
2. Install dependencies with `npm install`.
3. Start the dev server:
   ```bash
   npm run dev
   ```
   The app will be available at <http://localhost:5173>.

Unit tests are run with Vitest. Execute all tests using:
```bash
npm test
```

## Coding Guidelines

- Use TypeScript for all source files.
- Keep components in `src/components` and core calculation logic in `src/logic`.
- Follow the existing formatting and naming conventions. We recommend Prettier for code style consistency.
- Include tests for new functionality in the `tests` directory.

## Pull Requests

1. Create a feature branch from `main`.
2. Ensure `npm test` passes and the application builds with `npm run build` before opening a pull request.
3. Provide a clear description of the change and reference any related issues.
4. GitHub Actions will run tests automatically. Only merge when all checks succeed.

## Updating ETF Data

The repository includes a script (`scripts/update-etfs.js`) that fetches historical ETF performance data. A scheduled GitHub Action runs this script monthly, but you can run it locally if needed:
```bash
node ./scripts/update-etfs.js
```
This will regenerate `src/data/etfLibrary.js` with the latest information.

We welcome improvements, bug fixes and new calculators. Thanks for helping make Investment Analyzer better!
