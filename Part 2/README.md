# MenuSnap CW2

Start with [the complete project plan](docs/00-project-plan.md), then use the numbered [module index](docs/modules/README.md).

Open coursework/Azure assumptions and the files to revisit are tracked in the [change register](docs/change-register.md).

Modules 01–04 provide the local foundation, responsive design and read-only diner gallery. Explore six local sample images, combined search/category filters and full-photo details. Staff demo now supports upload, metadata editing and confirmed deletion. Changes live in memory until page reload; Azure integration follows in later modules.

The [visual system guide](docs/design-system.md) documents styling, reusable components, accessibility behaviour and asset provenance.

## Run locally

Prerequisites: Node.js 22 or newer, npm, and Python 3 available as `python3`. Development was checked with Node 24.15.0, npm 11.12.1 and Python 3.14.4. There are no third-party packages to install.

From the project root:

```bash
cd "Part 2"
npm run dev
```

Open <http://127.0.0.1:5173>. Stop the server with Ctrl+C. The server binds to loopback only. If port 5173 is occupied, stop the conflicting process or use the manual command below with another port.

`npm run dev` first creates `frontend/public/config.json` from the safe example if it is missing. It preserves existing settings. The Python server serves only `frontend/`, so backend and project documentation are outside the served root. Refresh the browser after source changes; there is no hot reload.

Manual equivalent:

```bash
npm run setup
python3 -m http.server 5173 --bind 127.0.0.1 --directory frontend
```

If your Python executable is named `python` or `py`, substitute that executable in the manual command. Python is a local static server, not the production backend.

## Check the scaffold

```bash
npm run check
```

This checks JavaScript syntax and the example configuration. It is not an end-to-end test or proof of Azure integration. Browser checks and module results are recorded in the module guide.

## Configuration and services

The generated `frontend/public/config.json` is ignored by Git. Its default mode is `mock`, with restaurant `rest-demo` and empty Azure endpoint fields. The example is safe to commit. Reset local settings by removing only the generated config file and running `npm run setup` again.

All frontend configuration is readable by the browser: never add Storage account keys, Cosmos keys or account credentials. Future signed Logic App callback URLs are also exposed when used by a browser, even if their local configuration file is ignored by Git.

The service factory in `frontend/src/services/photo-service.js` defines the shared API surface. The mock adapter now supports restaurant-scoped list/detail reads. Mock writes update only this service instance. The Azure adapter now sends real fetch requests to configured endpoints; failures never fall back to mock data. Its request behavior is tested offline; live Azure verification remains pending. Keep mock mode for the sample demo until endpoints and mode-specific copy are verified.

The default restaurant is configured as `rest-demo`; `?restaurant=rest-demo` can select it explicitly. Unknown restaurant IDs display an unavailable state. Search matches all entered words across dish name, caption and tags, ignoring casing and extra whitespace, and combines with the selected category. Clear search preserves the category; Clear filters resets both.

## Specification and tests

Development follows the [specification workflow](docs/specs/README.md), starting with [Module 03 acceptance criteria](docs/specs/03-diner-gallery.spec.md).

```bash
npm test
```

Run the [browser acceptance checks](tests/README.md) in a dedicated local Orca tab. They exercise the UI with normal, slow, failed and stale service responses. See the module guide for verification results. The [sample-image credits](frontend/public/images/demo/README.md) document the local assets.

## Workspace layout

| Path | Responsibility |
| --- | --- |
| `frontend/index.html`, `frontend/src/` | Static page, styles, components and service adapters |
| `frontend/public/` | Public runtime configuration and future static assets |
| `backend/contracts/` | API definitions, Module 05 |
| `backend/workflows/` | Sanitised Logic App exports, Module 06 |
| `backend/configuration/` | Azure resource configuration guidance |
| `scripts/` | Local configuration setup, syntax checks and browser test runner |
| `tests/` | Unit tests, browser acceptance checks and verification guidance |
| `evidence/` | Sanitised coursework evidence |

There is no build/bundle step yet. Azure hosting will serve the frontend files directly, with preparation and deployment covered by later modules.

## Working agreement

- “Proceed to first module” starts Module 01.
- “Proceed to next module” starts the next unfinished module after the current module meets its completion checks.
- Read the project plan and the selected module before implementing it.
- Define the selected module's specification and acceptance criteria before coding; implement and verify against them.
- Complete the selected module and report its validation and any remaining issues, then stop at that module boundary.
- Update the module index and the selected module's progress notes with actual results. Do not mark planned or mocked behaviour as integrated.
- If an earlier module needs a small correction to support the selected module, make and record it. Discuss material scope changes before implementing them.
- Preserve the original CW1 presentation.

The CW2 brief, rubric and lab instructions have not been supplied. This plan follows the available CW1 presentation and must be checked against those documents when received.

Module workflow: every module has a specification and acceptance checks, uses multiple agents for bounded work/review, and avoids unnecessary dependencies. Staff uploads accept decodable JPEG/PNG images up to 8 MiB. Run `npm run test:browser -- --page <id> --staff` for Module 04 acceptance checks.

## Package and CI

Run `npm run package` to generate `dist/` with safe mock configuration. Developer runtime configuration is excluded. See [delivery instructions](backend/configuration/delivery.md) for explicit config packaging and pending Azure CD setup. GitHub Actions is configured to check/test/package on pushes and pull requests; no hosted run or cloud deployment has been verified yet.
