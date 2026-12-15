# Frontend packaging and delivery

From `Part 2`, run `npm run package`. The dependency-free packager creates `dist/` containing only the static frontend. The default package uses mock mode with empty workflow endpoints. It excludes the developer's `frontend/public/config.json`, hidden files and symbolic links, then writes a fresh validated runtime config. It replaces previous `dist/` contents.

For an explicit local Azure package, use `npm run package -- --config /path/to/local-config.json`. The JSON must follow `frontend/public/config.example.json` and pass `validateConfig`. Every packaged value is browser-readable; never put account credentials, Cosmos keys or Storage keys in it. Signed workflow callback URLs remain exposed to the browser under the CW1 shared-key prototype. Keep an Azure package and its config private; do not upload one as an unrestricted CI artifact.

The GitHub Actions workflow in `.github/workflows/menusnap.yml` runs syntax/config checks, unit tests and packaging, then uploads a mock-mode frontend artifact. This CI job needs no Azure credentials or third-party npm dependencies.

## Azure deployment setup

The deploy job runs only on `main` pushes or manual runs from `main`, after CI passes. Pull requests only run CI. Deployments are serialized, package explicitly in Azure mode, and upload `dist/` contents to `menusnapcw2hamza01/$web` with Azure CLI. It verifies public HTML, JavaScript and config against the built files. Live configuration is never published as a GitHub artifact. This pipeline deploys the frontend; the five Logic Apps are managed separately with the reviewed Cloud Shell updater.

Repository: `HaseebImd/MenuSnap---COM682`. Configure repository Actions secrets under Settings → Secrets and variables → Actions:

- `MENUSNAP_AZURE_CONFIG`: complete JSON from ignored `backend/configuration/private/azure-config.json`. Saved using the authenticated GitHub CLI on 15 December 2026; never commit the value.
- `AZURE_STORAGE_CONNECTION_STRING`: Storage account → Security + networking → Access keys → key1 → **Connection string**. Paste directly into the GitHub secret. Do not paste the Key field alone. This credential permits account-wide Storage access, so keep it only in Actions secrets; the workflow validates the intended account and writes only `$web`.

After both secrets exist, push the workflow and record its successful Actions run. Subsequent `Part 2` changes on `main` deploy automatically. Manual deploy: Actions → MenuSnap CI and Azure deployment → Run workflow → main. Website: https://menusnapcw2hamza01.z38.web.core.windows.net/ .

Verified Git-triggered deployment on 15 December 2026: commit 40f620e58d3c028be1f6e04f5a8dbf810570a6bf, run https://github.com/HaseebImd/MenuSnap---COM682/actions/runs/49562947953 . Both frontend CI (30 tests) and deploy completed successfully. The deployment verified public file contents, and a separate browser check confirmed Azure mode and live RAI HTTP 200 on the public site. The user previously confirmed full CRUD on this site. Monitoring and final assessment evidence remain separate work.


## Final verified code and handover

Final backend source commit 4314b4d5fc638d8fa1c807dd412558aa7007affe passed run https://github.com/HaseebImd/MenuSnap---COM682/actions/runs/49596112218, including backend definition validation and frontend deployment. The latest Azure export matched all five workflow definitions v1.1.0.0. Acceptance passed 34 live API cases, 30 unit tests and actual public UI upload/edit/reload/delete. Monitoring is enabled and real metrics/settings were exported; no email/SMS notification or fired alert instance is claimed.

The editable Word deployment and limitations guides under documentation/ provide full setup, update, export and recovery instructions. Documentation is source-controlled alongside the implementation; runtime credentials and private Azure packages remain ignored.
