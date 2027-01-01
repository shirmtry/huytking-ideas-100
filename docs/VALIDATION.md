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

## Completion of the 100-idea batch

Application commit: `d3af55876b1859137a6b516e7a55d191ad534be5`. [CI and Pages](https://github.com/shirmtry/huytking-ideas-100/actions/runs/53142384874) completed successfully for this commit.

| Check | Result |
| --- | --- |
| Logic | 329 passed; 0 failed; 0 skipped |
| Build | 98 integrated tools; 2 standalone releases checked separately |
| Playwright | 430 passed (215 desktop + 215 mobile); 0 failed, skipped or flaky |
| Release verifier | All 100 idea slugs verified in one fresh invocation; exit 0 |

The verifier checked public visibility, successful CI at public HEAD, a successful matching Pages deployment, and HTTP 200 HTML. Integrated tools also matched the deployed build manifest. The archive contains 100 current ideas and seven historical projects; historical projects are excluded from the /100 count.

The old handoff confused the progress line `[372/430]` with a final result. The full old log ended with `430 passed (4.7m)`; there were no 58 failures to classify. This session reran the full suite and independently checked the JSON reporter.

New and modified files use LF under `.gitattributes` (`* text=auto eol=lf`). All seven batches, IDEA-019 through IDEA-100, were normalized; staged whitespace checks passed. The bundled YAML library retains its ISC license.

[Machine-readable evidence](release-audit.json) records test statistics, CI jobs, every verifier argument, release totals, and newline batches. [Release snapshots](../data/completed.json) contain each verified commit, CI URL, Pages deployment and timestamp. The follow-up progress commit records this application release.

Additional live validation: 98/98 integrated tools passed browser checks on the deployed application commit, including JSON backup downloads for legacy tools, computed output for the new tools, browser errors and mobile overflow. The verifier now creates sample content through the UTM, Teleprompter and Landing Brief Builder interfaces before testing their content-dependent export buttons. Initial harness failures and corrected reruns are recorded in the audit JSON. The dashboard with all 100 current ideas verified also passed 20/20 desktop/mobile tests, with no skipped or flaky cases.
