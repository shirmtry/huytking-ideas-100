# Validation · 2027-01-01

- Node core suite: 17 passed, 0 failed.
- Static build: passed, no runtime dependencies.
- Chromium browser checks on local HTTP server: passed.
- Verified workflow: demo batch → two URLs → retain query/hash → copy fallback → save → duplicate save skipped → reload → search → delete → undo → JSON download → invalid JSON rejected atomically → validated import merged → HTML displayed as plain text → CSV downloaded with UTF-8 BOM.
- Form edits disable previous result actions. Invalid URL displays original line number. Keyboard labels and live status are present.
- Desktop screenshot at 1440px and mobile screenshots at 390px/320px inspected. No horizontal page overflow at either mobile width; zero page runtime errors.
- Browser smoke test is repeatable in tests/browser-smoke.mjs; optional Playwright comes from the local development environment and is not shipped to users.

Live deployment status must be checked on GitHub Actions and with an HTTP request. The repository contains the Pages workflow; a local build alone does not establish a live deployment.
