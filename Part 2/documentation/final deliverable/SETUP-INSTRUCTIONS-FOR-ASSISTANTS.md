# Instructions for Claude, Codex or another coding assistant

User goal: help Hamza run and understand the existing MenuSnap COM682 project on his computer and demonstrate it. Preserve the working implementation and user data.

1. Read `SETUP.md`, then `Part 2/README.md`, `Part 2/package.json`, `Part 2/backend/README.md` and relevant backend configuration/contract guides. In a full Git checkout, `SETUP.md` is under `Part 2/documentation/final deliverable/`. In the source ZIP it is also at the project root.
2. Establish whether the user wants mock local mode, local frontend with existing Azure, or the already-live website. For recording the deployed app, the live website already works; do not rebuild infrastructure.
3. Confirm Node >=22, npm and Python 3. Run from `Part 2` using `npm run dev` (Windows alternative in SETUP.md). This is static HTML/CSS/JavaScript, not React/Next.js; no npm dependencies, application server or local database are required.
4. Never replace an existing `frontend/public/config.json` without checking its mode. Fresh setup intentionally creates mock mode. Real Azure requires all five callback endpoints provided privately by the authorized owner. Use the safe example shape, not guessed URLs or account keys.
5. Signed callbacks, private Azure config, connection strings, Cloud Shell backups and generated Azure-mode deployment packages must not be committed, printed or included in handover ZIPs. Do not read/display secrets as a diagnostic step. The deployed client exposes shared callbacks by design; staff mode and restaurant IDs are not authentication.
6. Check `npm run check` and `npm test` after code changes. Validate workflow changes with `python3 backend/scripts/prepare-workflow-update.py`. `npm run test:live` is optional, mutates the real backend using isolated fixtures and needs a separate ignored private config; ordinary setup does not require it.
7. The GitHub workflow deploys only frontend source on main. Do not recreate resources, change partition keys, rotate credentials, modify subscription settings or apply backend updates as routine local setup. Ask for the intended change if infrastructure work is actually requested. Workflow files under `backend/workflows/` are current v1.1.0.0; earlier design documents may describe historical plans.
8. Demonstrate only disposable test records. Verify upload → list/detail → edit → reload persistence → delete. Do not delete existing user photos or run destructive cleanup. State whether verification used mock mode, real API requests or the browser.
9. Preserve final PDFs and existing user edits. Do not claim new live verification based only on historical evidence. Known prototype limitations and exact previous checks are documented in README and testing/handover guides.

Suggested user prompt:

> Read SETUP.md and SETUP-INSTRUCTIONS-FOR-ASSISTANTS.md, inspect this existing MenuSnap source, and help me run it locally with the existing Azure backend. First check prerequisites and preserve any existing configuration. Do not recreate Azure resources or change working code unnecessarily. Explain the components and help me verify my own test photo through upload, edit, reload and delete.
