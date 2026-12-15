# MenuSnap — start here

This folder contains the five final PDF documents (`docs/`) and `MenuSnap-Source.zip`, the runnable source, Azure workflow definitions, tests and supporting Markdown guides. The ZIP contains a `MenuSnap` project folder; extract it before running commands. It deliberately excludes live credentials, private configuration, generated deployment output and historical workflow baselines.

## Fastest way to demonstrate the real application

Open https://menusnapcw2hamza01.z38.web.core.windows.net/ . The existing Azure resources are already configured; you do not need to deploy them again or install anything to use the website. Staff demo changes are real. Use your own test photo and remove only your own test records. The Staff demo is intentionally unauthenticated.

## Run the code on another computer

Install **Node.js 22 or newer** (includes npm) and **Python 3**. No additional npm packages or `npm install` are needed. Open a terminal in the extracted `MenuSnap` folder:

```bash
cd "Part 2"
node --version
npm --version
python3 --version
npm run dev
```

Open **http://127.0.0.1:5173**. Keep the terminal open; Ctrl+C stops the server. Do not double-click index.html: JavaScript modules and config must be served over HTTP.

On Windows, if `python3` is unavailable but `py -3 --version` works, first run `npm run setup`, then replace `npm run dev` with:

```powershell
py -3 -m http.server 5173 --bind 127.0.0.1 --directory frontend
```

If PowerShell blocks `npm.ps1`, use `npm.cmd` in place of `npm`, or use Command Prompt. Do not change machine-wide security settings to run the project.

### Fresh clone: local mock demo

The first start creates `frontend/public/config.json` in **mock** mode with sample photos. Browse, search, upload, edit and delete locally; mock changes reset after reload. This proves local operation, not Azure persistence. Existing local config is preserved on later starts.

### Use the existing real Azure backend locally

1. Run `npm run setup` once.
2. Edit **`Part 2/frontend/public/config.json`**. Use this exact shape, replacing all five placeholders:

```json
{
  "mode": "azure",
  "restaurantId": "rest-demo",
  "azure": {
    "endpoints": {
      "upload": "PASTE_FULL_POST_CALLBACK_URL",
      "list": "PASTE_FULL_GET_LIST_CALLBACK_URL",
      "detail": "PASTE_FULL_GET_ONE_CALLBACK_URL",
      "update": "PASTE_FULL_PUT_CALLBACK_URL",
      "delete": "PASTE_FULL_DELETE_CALLBACK_URL"
    }
  }
}
```

3. Get each URL from **Azure Portal → Logic apps → workflow → Logic app designer → When an HTTP request is received → HTTP URL / copy**. Use the authorized student Azure account, or obtain configuration privately from the project maintainer.

| Config field | Workflow | HTTP method |
| --- | --- | --- |
| upload | menusnap-iups | POST |
| list | menusnap-rai | GET |
| detail | menusnap-rsi | GET |
| update | menusnap-uai | PUT |
| delete | menusnap-dai | DELETE |

Keep the entire callback URL, including its original `api-version`, `sp`, `sv` and `sig` query parameters. Do not add test `restaurantId` or `id` parameters to stored URLs; the app adds those when needed. No Storage/Cosmos keys belong here. Keep this file out of Git and shared archives. Runtime configuration is browser-readable in this prototype.

4. Start the local server and refresh the page. With restaurant `rest-demo`, local Azure mode uses the same records as the live website. Use `?restaurant=hamza-demo` after the local URL for a separate demonstration gallery if desired; this is scoping, not authentication.
5. In Staff demo, upload a JPEG/PNG under 8 MiB, edit its metadata, reload to verify persistence, then delete your test photo. Diner view supports browsing/search/filter/details.

Azure mode requires internet and running Azure services. It does not silently fall back to mock data. An empty gallery may simply mean that the selected restaurant has no photos.

## Checks and frontend deployment

From `Part 2`:

```bash
npm run check
npm test
python3 backend/scripts/prepare-workflow-update.py
npm run package
```

The last command creates **mock-mode** `dist/`; it is suitable for a local preview, not for replacing the working Azure-connected website. To build an Azure frontend, privately save the Azure JSON above as `backend/configuration/private/azure-config.json`, then run:

```bash
npm run package -- --config backend/configuration/private/azure-config.json
```

Upload the **contents** of `dist/` to Storage `$web`, preserving `index.html`, `public/` and `src/`. Do not upload the source ZIP, PDFs, the outer `dist` folder or `node_modules` to `$web`.

The existing private GitHub repository is https://github.com/HaseebImd/MenuSnap---COM682 . Repository access must be granted by its owner; downloading source does not grant push access. To work from Git instead of ZIP:

```bash
git clone https://github.com/HaseebImd/MenuSnap---COM682.git
cd "MenuSnap---COM682/Part 2"
npm run dev
```

GitHub Actions already deploys frontend changes on `main`. A new/forked repository needs Actions secrets `MENUSNAP_AZURE_CONFIG` (the complete Azure JSON) and `AZURE_STORAGE_CONNECTION_STRING` (privately obtained from the existing Storage account). See `Part 2/backend/configuration/delivery.md` before deployment. Never commit those values. The pipeline deploys the frontend only; Azure workflow updates are separate.

## Backend source and recovery

The final five definitions are `Part 2/backend/workflows/menusnap-*.json`, version 1.1.0.0. Running locally does **not** run those workflows on your computer; local Azure mode calls the existing deployed Logic Apps. Do not create or overwrite Azure resources merely to record the demonstration.

For an intentional backend change, read `Part 2/backend/README.md` and `backend/workflows/README.md` first. `python3 backend/scripts/prepare-workflow-update.py` validates source and generates the ignored `backend/configuration/private/apply-workflows.py`. Upload that generated file to an authorized Azure **Cloud Shell Bash** session and run `python3 ~/apply-workflows.py` only when deliberately applying reviewed backend changes. The updater backs up existing resources and preserves current connections/callbacks. Keep backups private. Cloud Shell is ephemeral; download needed files before ending it. Monitoring/export instructions are in `backend/configuration/README.md` and `backend/scripts/finish-azure.py`.

The existing application uses Italy North resources in `rg-menusnap-cw2`: Storage `menusnapcw2hamza01`, Cosmos `menusnap-cosmos-hamza01`, database `menusnap`, container `photos`, partition `/restaurantId`. Do not redeploy an account template over existing resources as a setup step.

## Troubleshooting

| Symptom | Next step |
| --- | --- |
| Sample photos, edits vanish on refresh | You are in mock mode; configure Azure mode for real persistence. |
| Invalid configuration | Check valid JSON, mode `azure`, and all five complete URLs. |
| 401/403 on API calls | Recopy the correct current callback; preserve the signed query. Do not paste signatures into logs/chat. |
| Empty gallery | Check restaurant selection and `restaurantId`; an empty restaurant is valid. |
| Upload rejected | Use an actual nonempty JPEG/PNG under 8 MiB and complete the metadata form. |
| Port 5173 already in use | Stop your previous server, or run `python3 -m http.server 5174 --bind 127.0.0.1 --directory frontend` and open port 5174. |
| Blank page | Use the HTTP URL; inspect browser Console/Network without sharing signed request URLs. |

For an AI assistant, start with `SETUP-INSTRUCTIONS-FOR-ASSISTANTS.md`. Read `Part 2/README.md` and the five PDFs for implementation details, verified evidence and known limits. No production authentication, server-side antivirus or email/SMS alert notifications are claimed.
