# MenuSnap Deployment and CI/CD Guide

Verified implementation, 15 December 2026

MenuSnap is deployed at https://menusnapcw2hamza01.z38.web.core.windows.net/. GitHub Actions checks changes and automatically publishes the static frontend from `main`. The five Logic Apps are updated separately through the signed-in Azure Cloud Shell. These are two distinct deployment paths.

## 1. Environment and source

| Item | Current value |
|---|---|
| Repository | HaseebImd/MenuSnap---COM682, private |
| Deployment branch | main |
| Resource group | rg-menusnap-cw2 |
| Azure resource region | Italy North |
| Website Storage account | menusnapcw2hamza01 |
| Website container | $web |
| Backend source | Part 2/backend/workflows/menusnap-*.json |
| Workflow definition version | 1.1.0.0 |

Use Node.js 22 or later, Python 3 and Git locally. An authorized GitHub account needs repository access. Azure management changes need a signed-in account with suitable permissions on the named resources. The original environment uses Azure for Students. Do not create duplicate accounts or assume that a different subscription has the same permitted regions.

Clone the repository and work from `Part 2`. A fresh clone deliberately has no real callback URLs, account credentials or live runtime configuration.

```bash
cd "Part 2"
npm run setup
npm test
npm run check
npm run dev
```

`npm run setup` creates `frontend/public/config.json` from the safe mock example only if the runtime file does not already exist. It preserves an existing local configuration. The development server serves the frontend at http://127.0.0.1:5173/; it is not an API backend.

## 2. Configure an Azure frontend package

Copy `frontend/public/config.example.json` to the ignored `backend/configuration/private/azure-config.json`. Set `mode` to `azure`, retain the intended `restaurantId`, and populate the five endpoint fields: `upload`, `list`, `detail`, `update` and `delete`.

For each endpoint, copy the complete HTTP trigger URL from the matching Logic App designer. Preserve its original signed query parameters. Do not append test `restaurantId` or photo `id` query values to the stored base URL; the adapter adds context for each request. Do not put Storage or Cosmos account keys in this file.

For local Azure mode, copy the completed configuration to `frontend/public/config.json`. For an explicit Azure deployment package, run:

```bash
npm run package -- --config backend/configuration/private/azure-config.json
```

Upload the contents of `dist/` to `$web`, preserving `index.html`, `src/` and `public/` at the container root. Do not upload a wrapping `dist` directory. Prefer the automated pipeline for subsequent deployments.

The default `npm run package` intentionally creates a mock package with empty Azure endpoints. It excludes the developer runtime config, hidden files and symbolic links. Deploying that default artifact would not connect the site to the real APIs.

## 3. GitHub Actions configuration

The workflow is `.github/workflows/menusnap.yml`, named “MenuSnap CI and Azure deployment”. GitHub's [encrypted secrets guidance](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) explains the repository secret mechanism used here.

| Repository Actions secret | Required value |
|---|---|
| MENUSNAP_AZURE_CONFIG | Complete Azure-mode frontend configuration JSON |
| AZURE_STORAGE_CONNECTION_STRING | Connection string for menusnapcw2hamza01 |

Only the secret names belong in documentation and source control. Enter values directly through GitHub Settings, Secrets and variables, Actions. Copy the Storage connection string from the authorized Storage account's Access keys screen; the Key field alone is not a connection string. The Storage credential is account-wide, although this workflow writes only to `$web`.

Changes under `Part 2/**` or to the workflow trigger CI on pushes and pull requests. The `frontend` job runs syntax/config checks, backend definition validation, 30 unit tests and safe mock packaging. Its uploaded artifact is `menusnap-frontend-mock`, not a live package containing signed endpoints.

The `deploy` job runs after CI succeeds, only when the ref is `main` and the event is not a pull request. Manual dispatch is also available from `main`. Deployments are serialized. The job builds with the private Azure configuration, checks that the connection string names the expected account, and uses Azure CLI to upload `dist/` contents to `$web`. It then compares public HTML, JavaScript and runtime config with the built files. Temporary configuration is removed even if a later step fails.

The upload uses the [Azure Storage batch upload operation](https://learn.microsoft.com/en-us/cli/azure/storage/blob#az-storage-blob-upload-batch). No CDN, App Service, VM or separate application server is required by this implementation.

## 4. Verified CI/CD evidence

The backend hardening source was committed as `4314b4d5fc638d8fa1c807dd412558aa7007affe`. The [verified final code run](https://github.com/HaseebImd/MenuSnap---COM682/actions/runs/49596112218) completed both CI and deployment successfully. The earlier animated-intro change also [deployed through CI/CD](https://github.com/HaseebImd/MenuSnap---COM682/actions/runs/49564188706).

These private repository links require authorized GitHub access. Use the latest documentation-delivery run as supplementary evidence once that push completes; it does not invalidate the earlier code verification. The pipeline validates backend JSON but does not deploy Logic Apps. Do not describe it as infrastructure or backend continuous deployment.

To deploy a reviewed frontend change, commit and push it to `main`, inspect the Actions run, then open the public website. A hard refresh may be useful when comparing a recent visual change. For a failed run, read the failed step first. Never print secrets or replace live config with mock config to make deployment appear successful.

## 5. Update existing Logic Apps

The workflow sources are sanitized deployment definitions. The updater targets existing resources and keeps the HTTP trigger name `When_an_HTTP_request_is_received`, preserving existing callback mappings and connections.

1. Review the five JSON definitions and run `python3 backend/scripts/prepare-workflow-update.py` from `Part 2`.
2. The command validates JSON structure, dependencies, nesting, root variable initialization and known unsupported schema patterns. It generates the ignored `backend/configuration/private/apply-workflows.py`.
3. Open Azure Portal Cloud Shell, select Bash and the correct student subscription. “No storage account required” is sufficient for a temporary session.
4. Upload the generated `apply-workflows.py` through Manage files, Upload. Run `python3 ~/apply-workflows.py`.
5. Check the individual “Updated and verified” lines, then rerun `npm run test:live` from the authorized local workspace.

The updater reads the live resources, checks that workflows are enabled and trigger names match, and writes a dated local backup before changes. It uses the supported [Logic Apps Create or Update API](https://learn.microsoft.com/en-us/rest/api/logic/workflows/create-or-update?view=rest-logic-2019-05-01), with PUT. Definition changes cannot be sent through the PATCH approach rejected during initial setup. The PUT body preserves writable settings, connection parameters, state and identity while excluding computed response fields.

## 6. Export, verify and recover

Run `python3 ~/finish-azure.py` in the authorized Cloud Shell after uploading the current `backend/scripts/finish-azure.py`. It reads resource settings, exports sanitized workflow definitions and recent run statuses, ensures the named monitoring rule exists, and records upload metrics. It does not export access tokens, account keys or full run input/output payloads.

If the first monitoring setup reports a missing Microsoft.Insights registration, run `az provider register --namespace Microsoft.Insights --wait`, then rerun the script. Registration was completed in the verified environment. Cloud Shell files are ephemeral in the chosen mode, so download the evidence ZIP and backup before closing the session.

On an update error, the updater attempts to restore the original resource bodies for affected workflows. A “RESTORE NEEDS MANUAL REVIEW” line requires inspection; it is not proof of successful recovery. For manual recovery, use the dated backup's body for the exact named workflow with the same PUT API, retaining its location, parameters and access settings. Review the backup and intended subscription before writing. Keep the backup private and verify the public CRUD flow after recovery.

Do not rerun account-creation templates as a routine application update. The deployed account is in Italy North; the original Norway East attempt failed and was removed. Existing data, region policy and resource names must be checked before any resource recreation.

## Implementation sources

The authoritative implementation is the repository workflow, `scripts/package-frontend.mjs`, `scripts/prepare-config.mjs`, `backend/scripts/prepare-workflow-update.py`, `backend/scripts/finish-azure.py`, and the five final workflow JSON files. The public site and dated GitHub run establish deployed frontend evidence; the final Azure export establishes backend configuration evidence.
