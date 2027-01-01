# Release validation · 2027-01-01

## Creator tools

Collection release: `449108c082c158e9847d425bf7d502430bec4f4f`. [CI and Pages deployment](https://github.com/shirmtry/huytking-ideas-100/actions/runs/53099422383) both succeeded at this commit.

- `npm test`: 58 passing unit/data tests.
- `npm run build`: builds the dashboard and UTM, Teleprompter, B-roll and Interview static apps.
- `npm run test:e2e`: 60 passing browser tests across desktop and mobile Chromium projects.
- Release verifier confirmed HTTP 200 for all four integrated apps, public repository visibility, successful CI at public HEAD and successful Pages deployment matching that commit.

Browser coverage includes CRUD/reorder, Vietnamese filters, JSON/CSV/TXT download and restore, literal rendering of imported HTML, malformed/BOM files, blocked storage, cross-tab conflicts, edited drafts, delayed/superseded imports, printing/PDF, teleprompter timed scrolling and keyboard controls, fullscreen fallback focus/Escape, dashboard reloadable filters, retry, clipboard fallback and bookmark focus.

Mobile checks use Chromium viewport/touch emulation, including narrow 320px layout checks in the tool tests. These checks do not constitute a Safari or Firefox compatibility run. Real fullscreen availability depends on browser permissions and device; the teleprompter also supports window presentation.

## Standalone releases

| Tool | Release commit | Validation |
| --- | --- | --- |
| Subtitle Studio | `ae6c873147746126cc854500ec518dffc55b3cad` | 16 unit tests, 12 desktop/mobile Playwright tests; CI/Pages success; HTTP 200 |
| Shot Planner | `b14b1fb10140f1d3c376608714fc1304f67e579b` | 8 unit tests, browser CRUD/import/export/PDF/reset/confirmation checks and mobile layout; CI/Pages success; HTTP 200 |

Release snapshots are recorded in `data/completed.json`. The follow-up progress commit references the tested application commit; it updates the archive and generated idea list without changing application behavior.
