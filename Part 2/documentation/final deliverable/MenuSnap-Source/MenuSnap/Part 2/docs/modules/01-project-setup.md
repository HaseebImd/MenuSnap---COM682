# Module 01: project setup

Status: Complete

## Goal and dependencies

Create a reproducible local development environment with clear frontend/backend separation. Read the project plan first. No Azure access is needed.

## Work

- Inspect available tooling and any newly supplied coursework instructions.
- Create the `frontend`, `backend`, `tests` and `evidence` structure proposed in the project plan.
- Set up a minimal local HTTP development server and documented run command. Preserve HTML/CSS/JavaScript as the frontend baseline.
- Create an initial HTML entry point, JavaScript modules and CSS entry points. Use a minimal starter screen; visual implementation belongs to Module 02.
- Define mock/Azure service boundaries so components do not embed endpoint URLs.
- Add safe configuration examples, ignore rules and concise local setup instructions.
- Keep backend workflow/configuration folders ready for later modules; do not create a replacement Node backend.
- Record chosen tooling, prerequisites and exact commands in the CW2 README.

## Completion checks

- A documented command serves the application locally over HTTP.
- The entry page loads and assets resolve without browser console errors.
- Frontend source, backend specifications and documentation are distinct.
- No credentials or signed live URLs are committed.
- Only project scaffolding is represented as complete.

## Boundary

Do not provision Azure, build full gallery screens or continue to Module 02 automatically.

## Progress notes

- Changed paths: `frontend/` starter HTML, CSS, ES modules, configuration loader and mock/Azure adapter boundaries; `backend/` contracts/workflows/configuration guides; `scripts/` setup and syntax checks; `tests/` and `evidence/` guidance; root package scripts, ignore rules and README.
- Tooling: dependency-free npm scripts, Node.js 22+, Python 3 static HTTP server. Verified locally with Node 24.15.0, npm 11.12.1 and Python 3.14.4.
- Validation: `npm run setup` created configuration and a repeated run preserved it; `npm run check` passed for eight JavaScript files and example configuration.
- HTTP results: entry page and eight asset/configuration paths returned 200. Backend documentation, project plan and package metadata returned 404 from the frontend server.
- Browser results: starter screen rendered in Orca at `http://127.0.0.1:5173/`; console had no entries. Startup finished (`aria-busy=false`), all recorded resource requests stayed on the local origin, and the 375px viewport had no horizontal overflow. Desktop screenshot inspected.
- Service smoke checks: mock adapter selected correctly; invalid mode and missing Azure URLs rejected; configured Azure mode explicitly reported integration pending; mock CRUD reported pending implementation. An initial ad hoc assertion used the wrong expected message pattern; corrected to match the intended pending-operation message and rerun successfully.
- Scope: no gallery, CRUD, cloud resource or deployment has been implemented. The visible starter styling is provisional, with the design system reserved for Module 02.
- Open issues: CW2 brief and lab materials not supplied.
- Next module: 02, design system and application shell.
