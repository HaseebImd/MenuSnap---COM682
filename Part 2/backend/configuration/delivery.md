# Frontend packaging and delivery

From `Part 2`, run `npm run package`. The dependency-free packager creates `dist/` containing only the static frontend. The default package uses mock mode with empty workflow endpoints. It excludes the developer's `frontend/public/config.json`, hidden files and symbolic links, then writes a fresh validated runtime config. It replaces previous `dist/` contents.

For an explicit local Azure package, use `npm run package -- --config /path/to/local-config.json`. The JSON must follow `frontend/public/config.example.json` and pass `validateConfig`. Every packaged value is browser-readable; never put account credentials, Cosmos keys or Storage keys in it. Signed workflow callback URLs remain exposed to the browser under the CW1 shared-key prototype. Keep an Azure package and its config private; do not upload one as an unrestricted CI artifact.

The GitHub Actions workflow in `.github/workflows/menusnap.yml` runs syntax/config checks, unit tests and packaging, then uploads a mock-mode frontend artifact. This CI job needs no Azure credentials or third-party npm dependencies.

## Azure deployment setup

The deploy job runs only on `main` pushes or manual runs from `main`, after CI passes. Pull requests only run CI. Deployments are serialized, package explicitly in Azure mode, and upload `dist/` contents to `menusnapcw2hamza01/$web` with Azure CLI. It verifies public HTML, JavaScript and config against the built files. Live configuration is never published as a GitHub artifact. This pipeline deploys the frontend; the five Logic Apps are currently managed separately in Azure Portal.

Repository: `HaseebImd/MenuSnap---COM682`. Configure repository Actions secrets under Settings → Secrets and variables → Actions:

- `MENUSNAP_AZURE_CONFIG`: complete JSON from ignored `backend/configuration/private/azure-config.json`. Saved using the authenticated GitHub CLI on 15 December 2026; never commit the value.
- `AZURE_STORAGE_CONNECTION_STRING`: Storage account → Security + networking → Access keys → key1 → **Connection string**. Paste directly into the GitHub secret. Do not paste the Key field alone. This credential permits account-wide Storage access, so keep it only in Actions secrets; the workflow validates the intended account and writes only `$web`.

After both secrets exist, push the workflow and record its successful Actions run. Subsequent `Part 2` changes on `main` deploy automatically. Manual deploy: Actions → MenuSnap CI and Azure deployment → Run workflow → main. Website: https://menusnapcw2hamza01.z38.web.core.windows.net/ .

The user manually deployed the website and confirmed full CRUD. The new automated deployment job has not run yet; the Storage credential is still required. CI/CD evidence remains pending a successful hosted run.
