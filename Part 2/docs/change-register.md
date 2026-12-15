# CW2 change register

## Current position — 15 December 2026

The implementation and technical handover are complete for the disclosed prototype. Older dated entries below are retained as history and do not override this table.

| ID | Current result | Remaining boundary |
| --- | --- | --- |
| CR-01 | Multipart file-first contract implemented and verified in real JPEG/PNG uploads | Unseen Lab 6 is not claimed as reproduced |
| CR-02 | 8 MiB cap enforced in client and server; 413 tested | Prototype choice, not an explicit assessment maximum |
| CR-03 | Storage, Cosmos, five Consumption Logic Apps, Monitor and Git CI/CD deployed | No additional compute/database service required by supplied brief |
| CR-04 | Staff demo intentionally unauthenticated; clearly labelled | Shared callback URLs and restaurant scoping are not user authorization |
| CR-05 | Public Blob-only image read verified, including exact byte retrieval | Images are public; no private-media access model |
| CR-06 | Azure for Students/Italy North deployed; management through authorized Portal/Cloud Shell | Local Azure CLI has no signed-in subscription session |
| CR-07 | Validation/error mapping implemented; 34 live checks passed | Outage recovery, forced throttling and multi-page volume not fault-injected |
| CR-08 | Private GitHub/local config excludes signatures; deployed frontend can discover callbacks | Production identity/access redesign remains future work |
| CR-09 | User Desktop Postman checks and final Node live regression observed | No successful Postman CLI run claimed |
| CR-10 | Actual id/restaurantId query mapping verified against live workflows | Preserve original callback query parameters |
| CR-11 | Live Azure mode and public UI copy/persistence verified | Mock mode remains intentionally session-only |

## Documents to request from the student

- **Received and reviewed:** CW2 brief and marking rubric; see [requirements review](coursework-requirements.md).
- Lab 6 instructions or screenshots/sample payload for upload through Logic Apps.
- Any tutor feedback on CW1 or required architecture changes.
- Additional tutor/Blackboard instructions, if any, may refine handover/submission; authorized Azure access and current resource settings are already verified. No credentials belong in source control.

## New evidence received 19 November 2026

CW2 brief/rubric, Security Methodologies lecture PDF and Lab 1 account-creation HTML reviewed. CR-03: core CW1 service baseline confirmed; CW2 additionally calls for Git CI/CD and advanced lab services (20% rubric). CR-04: no explicit login/signup requirement found in the supplied brief; retain the documented CW1 security limitation. CR-01/02 remain provisional: Lab 6 was not supplied. CR-06 remains open: account instructions are not account access.

Add CI/CD and advanced monitoring lab materials to the request list. See [requirements review](coursework-requirements.md) for verified assessment pages and delivery requirements.

## Module 07 local progress

Azure adapter implemented with fetch, multipart upload, scoped response checks, allowlisted updates, cancellation, timeout and sanitized errors. Six offline request cases pass; all 27 unit tests pass. Live endpoint mapping, persistence, CORS, image access and mode-specific labels remain pending.

## Current implementation boundary

The CW1-aligned contract/workflow draft and local mock application can continue using the provisional values above. Real Azure provisioning and live CRUD/browser checks remain pending an authenticated Azure environment. Update each register row as the assumption is confirmed or replaced, then update its listed files and tests.

## Delivery preparation progress

Safe frontend packager, three isolation/config tests and GitHub Actions check/test/package workflow added. All 30 unit tests and syntax checks pass; seven staff browser checks and an injected Azure-mode copy check pass. `npm run package` produces ignored `dist/` with safe mock config. Hosted CI has not run; Azure CD, Logic Apps implementation, monitoring and live verification remain pending. Video outline is in `evidence/video-outline.md`.

## Azure access update 2 December 2026

User authorized a minimal assignment deployment using the account signed in to Microsoft Edge. Portal screenshot confirms a signed-in portal page, but active subscription/permissions/region/credit have not yet been inspected. Browser control returned `The browser access host is unavailable` and inventory returned no browsers. Preparing an isolated local Azure CLI installation as an alternate authenticated deployment route. No cloud resources created or billed by this work yet. Two independent reviews confirm backend workflow implementation and live configuration/CD still remain to be done.

Azure CLI 2.94.0 is now installed in an isolated local environment at `/home/xovolt/.local/share/menusnap-azure-cli/`. CLI account check confirmed no authenticated session. Device login started; awaiting the user's approval in their existing signed-in browser. Browser control still reports host unavailable. No cloud resources have been created.

Device-login attempt: university sign-in page reported authentication successful but access denied by an administrator restriction (browser/app/location/authentication-flow examples shown). Exact policy/error code is not yet known; do not assume device-code flow alone is the cause. Cancelled pending CLI login. Next diagnostic: inspect page More details and confirm active subscription in existing Portal session; use only a university-permitted sign-in/access route or request IT/tutor guidance. No Azure resources provisioned.

## Coursework announcement supplied 15 December 2026

Screenshot announcement states CW2 submission due 5 January 2027 before 12 noon (timezone not specified). Preserve student credit, monitor remaining credit daily and configure cost alerts. Reuse rg-menusnap-cw2; minimum CW1 resources only, Consumption Logic Apps, Standard LRS Storage and appropriate minimal Cosmos capacity. Storage/monitoring may incur ongoing charges; budget alerts are notifications, not a hard spending cap. Export configuration and preserve evidence before any later user-authorized cleanup. User reports successful Azure Portal login in Chrome; resume manual provisioning guidance from Storage account creation and verify existing resources before duplicating.

## Confirmed region policy 15 December 2026

User inspected Azure for Students policy `Allowed resource deployment regions`: switzerlandnorth, italynorth, norwayeast, denmarkeast, belgiumcentral. UK South is not allowed for resource deployment. Initial Storage region choice: Norway East, subject to resource validation/service availability. Existing rg-menusnap-cw2 remains in UK South; do not recreate it solely to change the region of contained resources. No Storage account creation success confirmed yet.

Storage creation confirmed by Portal overview screenshot: menusnapcw2hamza01 in Norway East, rg-menusnap-cw2, Standard LRS StorageV2, provisioning Succeeded. Details and remaining resources are tracked in backend/configuration/resource-inventory.md. Account-level anonymous access is allowed; menu-photos container has not yet been confirmed created/configured.

Cosmos portal dropdown shows only East US2 EUAP/Central US EUAP despite DocumentDB Registered and provider locations containing Norway East. Prepared backend/templates/cosmos-account.json (API2024-05-15): minimal account, free tier true, throughput cap1000, norwayeast. Two independent reviews complete; JSON parse passed. Pending actual portal ARM validation; no policy override or deployment success claimed.

Cosmos ARM deployment to Norway East failed on 15 December 2026 with ServiceUnavailable: regional high demand prevented account creation. This is an observed service-capacity failure, not proof of a template/Free Tier error. Pending: check for residual failed account; attempt another policy-allowed region such as Italy North using the same minimal Free Tier/cap settings, or request Cosmos region access. No successful Cosmos account confirmed. Preserve existing Storage in Norway East.


## Final technical handover — 15 December 2026

Five final workflow definitions v1.1.0.0 match the deployed exports. IUPS explicitly converts restaurant form values to string before trimming; this fixed an observed Azure runtime type error. Final checks: 34 live API cases, zero unresolved cleanup, 30 unit tests, actual public UI upload/edit/reload/delete, mobile no-overflow/keyboard activation, enabled Monitor rule and real metrics. CI/CD code run 49596112218 succeeded. Current Cosmos/Storage settings were read from Azure; the obsolete Norway East/z1 endpoint is not a deployment target.

README and five editable Word guides now describe actual architecture, APIs, deployment, verification, limits and handover. Historical statements of unavailable Azure access are superseded by these current guides. Exact-origin CORS, production authentication, forced fault recovery/throttling/multi-page volume and a fired alert notification are not claimed. Optional portal screenshots remain supplementary. Documentation is supporting handover; the supplied CW2 brief formally requests the student's maximum-five-minute video.
