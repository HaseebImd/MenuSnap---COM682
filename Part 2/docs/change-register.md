# CW2 change register

Living list of assumptions to revisit when the student supplies coursework files or Azure access. Keep it current as modules progress; do not hold unrelated work just because an item is open.

| ID | Current assumption / status | What to confirm later | Files or work to revisit |
| --- | --- | --- | --- |
| CR-01 | IUPS uses `multipart/form-data` parts `file`, `restaurantId`, and JSON-string `metadata`. **Provisional.** | Compare exact request shape and part extraction with Lab 6. | `backend/contracts/photo-api.md`, `backend/workflows/workflow-design.md`, Azure IUPS workflow, frontend Azure adapter and upload tests. |
| CR-02 | Maximum upload is 8 MiB, matching the current frontend validation and CW1's typical 2–8 MB image range. **Provisional, not a CW1 hard limit.** | Check Lab 6/CW2 limit and Logic Apps/connector behavior. | `frontend/src/services/photo-validation.js`, IUPS size validation/config, `backend/contracts/photo-api.md`, staff validation tests and docs. |
| CR-03 | CW1's service set is the working baseline: Storage static website + Blob, Cosmos DB, Logic Apps Consumption. | Check CW2 brief/rubric for required or prohibited services and evidence. | `docs/00-project-plan.md`, module 06/07 specs and any resource/workflow definitions. |
| CR-04 | CW1's prototype has no real staff sign-in; diner/staff switch is a demo. Restaurant scoping is not authorization. | Check tutor feedback/CW2 identity requirement before enabling public writes. | Project security section, Module 06/07 workflow and configuration, deployment/access policy. If sign-in is required, revise architecture before public use. |
| CR-05 | Images load directly from `fileLocator` in Blob Storage. Public read behavior is not yet configured. | Confirm whether gallery images are intentionally public or require a restricted access mechanism. | `backend/configuration/api-endpoints.md`, Blob container policy, record URL generation and browser image tests. |
| CR-06 | No Azure resources have been provisioned. Azure CLI/Functions CLI are absent locally; no connected Azure session is available. | Student supplies or arranges secure access to a development subscription; identify region, allowed spend, existing resources/resource group and deploy permissions. Never send secrets in chat. | Module 06 provisioning, environment setup, resource configuration and real Postman/browser verification. |
| CR-07 | The photo API contract has draft validation/error behavior beyond the codes shown in CW1. | Check Lab 6/CW2 expectations for validation, status mapping and cleanup behavior. | `backend/contracts/photo-api.md`, Logic Apps failure branches, verification requests. |
| CR-08 | API callback URLs are browser-visible when used by the static site; CW1 describes them as shared keys, not staff identity. | Confirm if CW2 accepts the prototype limitation and how the demo will be contained. | `backend/configuration/api-endpoints.md`, local/deployment config and security notes. Never commit real signed URLs. |
| CR-09 | `postman` resolves to a command shim but its Linux binary is missing. | Repair the local CLI or import the collection in Postman Desktop when available. | Run the collection after real Logic App endpoints are configured. |

| CR-10 | Adapter appends `id` and `restaurantId` query parameters to complete callback URLs, preserving signatures. | Confirm workflow trigger parameter mapping when Azure is connected. | Azure adapter URL builder, Postman collection, actual workflow triggers. |
| CR-11 | Resolved locally: Azure mode now uses generic restaurant identity and persistent-write wording; mock retains sample/session text. | Verify real restaurant identity and copy against the live backend before deployment. | Browser live checks. |

## Documents to request from the student

- **Received and reviewed:** CW2 brief and marking rubric; see [requirements review](coursework-requirements.md).
- Lab 6 instructions or screenshots/sample payload for upload through Logic Apps.
- Any tutor feedback on CW1 or required architecture changes.
- Later, secure access to an Azure development subscription plus region, spending limit and any existing resources to reuse. No passwords, access keys or signed callback URLs in chat.

## New evidence received 19 November 2026

CW2 brief/rubric, Security Methodologies lecture PDF and Lab 1 account-creation HTML reviewed. CR-03: core CW1 service baseline confirmed; CW2 additionally calls for Git CI/CD and advanced lab services (20% rubric). CR-04: no explicit login/signup requirement found in the supplied brief; retain the documented CW1 security limitation. CR-01/02 remain provisional: Lab 6 was not supplied. CR-06 remains open: account instructions are not account access.

Add CI/CD and advanced monitoring lab materials to the request list. See [requirements review](coursework-requirements.md) for verified assessment pages and delivery requirements.

## Module 07 local progress

Azure adapter implemented with fetch, multipart upload, scoped response checks, allowlisted updates, cancellation, timeout and sanitized errors. Six offline request cases pass; all 27 unit tests pass. Live endpoint mapping, persistence, CORS, image access and mode-specific labels remain pending.

## Current implementation boundary

The CW1-aligned contract/workflow draft and local mock application can continue using the provisional values above. Real Azure provisioning and live CRUD/browser checks remain pending an authenticated Azure environment. Update each register row as the assumption is confirmed or replaced, then update its listed files and tests.

## Delivery preparation progress

Safe frontend packager, three isolation/config tests and GitHub Actions check/test/package workflow added. All 30 unit tests and syntax checks pass; seven staff browser checks and an injected Azure-mode copy check pass. `npm run package` produces ignored `dist/` with safe mock config. Hosted CI has not run; Azure CD, Logic Apps implementation, monitoring and live verification remain pending. Video outline is in `evidence/video-outline.md`.
