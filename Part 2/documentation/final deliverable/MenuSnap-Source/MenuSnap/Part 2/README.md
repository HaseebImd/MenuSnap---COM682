# MenuSnap CW2

MenuSnap is a deployed restaurant photo gallery built with HTML, CSS and JavaScript, Azure Storage, Azure Cosmos DB and five Azure Logic Apps Consumption workflows. Diners browse/search/filter photographs; the clearly labelled Staff demo can upload, edit and delete real Azure records. It does not implement authentication, ordering or payments.

**Live website:** https://menusnapcw2hamza01.z38.web.core.windows.net/

**Verified 15 December 2026:** 30 unit tests, 34 live API checks, real public UI upload/edit/reload/delete, mobile layout at 390 × 844, enabled Azure Monitor rule and successful Git-triggered frontend deployment. All five deployed workflow definitions match the source at version `1.1.0.0`. These checks do not establish production security, load capacity or a particular assessment mark.

## Documentation

The five editable Word guides are in [documentation](documentation/README.md). Their Markdown sources are in [docs/handover](docs/handover/). They cover architecture/resources, APIs, deployment/CI/CD, testing/monitoring, and limitations/handover. Screenshot requests are listed in [evidence/screenshot-requests.md](evidence/screenshot-requests.md); screenshots supplement the verified machine evidence and are not fabricated.

## Run locally

Prerequisites: Node.js 22 or newer, npm and Python 3. The application has no third-party npm dependencies. From the repository root:

```bash
cd "Part 2"
npm run dev
```

Open http://127.0.0.1:5173 . Stop the static server with Ctrl+C. `npm run dev` creates the ignored `frontend/public/config.json` from the safe mock example only if it is missing; it preserves existing configuration. Python serves static frontend files only and is not a production API backend.

### Mock mode

A fresh clone starts with six local sample photos and session-only mock changes. Mock data resets after reload. The local image credits are in [frontend/public/images/demo/README.md](frontend/public/images/demo/README.md).

### Azure mode

Copy `frontend/public/config.example.json` to `frontend/public/config.json`, set `mode` to `azure`, set `restaurantId` (normally `rest-demo`), and fill all five `azure.endpoints` fields with their complete Logic App callback URLs: `upload`, `list`, `detail`, `update`, `delete`. Preserve the original signed query parameters, and exclude ad hoc test `restaurantId`/`id` parameters. Never commit the real configuration. Obtain the URLs from each workflow's HTTP Request trigger in Azure Portal.

All runtime frontend configuration is browser-readable. Shared callback URLs are discoverable by users of this prototype; ignoring a file in Git does not make a deployed URL secret. Storage account keys and Cosmos credentials must never enter frontend configuration. Staff demo and restaurant IDs are not authorization.

Azure mode never silently falls back to sample data. `?restaurant=<id>` selects a restaurant context; this is query scoping, not a user identity. Unknown restaurants have empty galleries in Azure mode; the mock adapter only serves its sample restaurant.

## Checks

```bash
npm run check
npm test
```

Current unit coverage includes request construction, metadata/file validation, error handling, mock behaviour and packaging. Backend definition checks are also run in GitHub CI:

```bash
python3 backend/scripts/prepare-workflow-update.py
```

A real integration regression is explicitly opt-in:

```bash
npm run test:live
```

It needs the ignored `backend/configuration/private/azure-config.json`, using the same configuration shape as the frontend example. It creates uniquely scoped disposable fixtures, exercises server-side validation/CRUD and deletes its own records. It makes real Azure requests; do not point it at unrelated resources. Report output is ignored under `evidence/local/`.

## Package and deploy

```bash
npm run package
```

This creates `dist/` in **mock mode** and excludes developer configuration. For an Azure package, supply the complete private configuration explicitly:

```bash
npm run package -- --config backend/configuration/private/azure-config.json
```

The Azure package contains browser-readable callbacks. Do not publish it as a general CI artifact or commit it. Upload the **contents** of `dist/` to Storage `$web`, preserving `index.html`, `src/` and `public/` paths.

GitHub Actions checks source, validates backend definitions, runs 30 unit tests and creates a safe mock artifact. Matching changes pushed to `main` then build privately in Azure mode, deploy the static files to `$web`, and compare deployed files with the build. Pull requests run checks only. The required repository Actions secrets are `MENUSNAP_AZURE_CONFIG` and `AZURE_STORAGE_CONNECTION_STRING`; values do not belong in source control.

[Verified deployment run](https://github.com/HaseebImd/MenuSnap---COM682/actions/runs/49596112218). The pipeline deploys the **frontend**; Logic Apps are updated separately through the reviewed Cloud Shell updater, not automatically by this workflow.

## Azure inventory

| Component | Current configuration |
| --- | --- |
| Subscription and region | Azure for Students; Italy North |
| Resource group | `rg-menusnap-cw2` |
| Storage account | `menusnapcw2hamza01`; static website `$web`; image container `menu-photos` |
| Cosmos account | `menusnap-cosmos-hamza01`; Free Tier enabled; total throughput cap 1000 RU/s |
| Database/container | `menusnap` / `photos`; partition `/restaurantId`; manual 400 RU/s |
| Logic Apps | `menusnap-iups`, `menusnap-rai`, `menusnap-rsi`, `menusnap-uai`, `menusnap-dai` |
| Monitoring | `menusnap-upload-failures`, enabled failed-upload-run metric rule; Azure Monitor portal only |

[Resource configuration](backend/configuration/resource-inventory.md), [API contract](backend/contracts/photo-api.md), [Postman collection](backend/contracts/photo-api.postman_collection.json), [workflow definitions](backend/workflows/), and [deployment instructions](backend/configuration/delivery.md) provide supporting detail. Live settings were read from Azure, rather than inferred from the original deployment template.

## Operating limits

- JPEG/PNG uploads up to 8 MiB. Backend checks MIME/signature/size; client additionally checks image decoding. No antivirus or full server-side image decoder is implemented.
- Writes are unauthenticated demo operations protected only by discoverable shared callback URLs. CORS currently permits wildcard origins; CORS and partition IDs are not authentication.
- Updates preserve immutable fields but are last-writer-wins, without ETag concurrency control.
- Blob and Cosmos writes/deletes are separate operations. Compensation and recoverable deletion branches exist; distributed failure handling is not an atomic transaction and was not fault-injected in live tests.
- List continuation is bounded to 100 pages and two minutes. Hitting the bound returns an error, not a partial list. Multi-page volume and real throttling were not forced during verification.
- Monitoring has no email/SMS action group. Metrics and the enabled rule are verified; an actual alert firing/notification has not been certified.
- Cosmos Free Tier and a throughput cap do not guarantee zero total Azure cost. Storage, Logic Apps and monitoring can consume credits. Review Azure Cost Management and remove resources only when no longer needed.

## Repository layout

| Path | Purpose |
| --- | --- |
| `frontend/` | Static application and public assets |
| `backend/workflows/` | Final sanitized Logic App definitions |
| `backend/scripts/` | Definition packaging, Cloud Shell monitoring/export tools |
| `backend/contracts/` | API contract and safe Postman collection |
| `backend/configuration/` | Setup, inventory and deployment guidance; ignored private config |
| `scripts/`, `tests/` | Local setup, checks, packaging and verification |
| `documentation/` | Editable Word handover guides |
| `docs/` | Planning history, specifications and handover sources |
| `evidence/` | Selected sanitized verification evidence |

## Assessment and attribution

The supplied COM682 CW2 brief explicitly requests an individual maximum-five-minute video demonstrating the deployed CW1-based solution, CRUD, Azure resources/endpoints, Git CI/CD and useful advanced services. These technical documents support handover; the brief does not independently mandate a separate CW2 report or source ZIP. Follow any additional Blackboard submission instructions.

AI assistance was used for code, tests, workflow preparation and documentation. Automated checks and observed live operations are recorded separately from assumptions and untested fault paths. The student must understand the implementation, accurately acknowledge assistance, and present their own work in accordance with the course's academic-integrity requirements. Sample image credits and Microsoft/GitHub technical references are retained in the project.
