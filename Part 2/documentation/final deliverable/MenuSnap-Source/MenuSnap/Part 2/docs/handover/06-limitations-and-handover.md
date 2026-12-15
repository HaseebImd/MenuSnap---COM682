# MenuSnap Limitations and Handover

Verified implementation, 15 December 2026

MenuSnap is a working coursework prototype for restaurant photo sharing. The public site supports upload, list, detail, edit and delete against Azure. The handover preserves that scope and identifies the controls needed before a broader real-world launch. It does not represent the Staff demo switch as a secure login.

## 1. Current delivery and boundaries

The deployed application is https://menusnapcw2hamza01.z38.web.core.windows.net/. It uses Storage static website hosting, Blob image storage, Cosmos DB metadata and five Consumption Logic Apps. GitHub Actions automatically deploys the frontend from `main`; backend definitions are reviewed and applied separately through Cloud Shell.

The final backend definitions use version 1.1.0.0 and match the final Azure export. Verification includes 30 local unit tests, 34 live API checks and an actual public UI upload, edit, reload and delete flow in an isolated restaurant context. The tests removed their own fixtures. They did not delete user records or simulate a high-volume load.

This implementation covers the stated cloud services without adding ordering, payments, reservations, user registration, Functions, SQL, App Service or a VM. Those additions are not required by the reviewed CW2 brief for this CW1-based design.

## 2. Access and credential limitations

| Area | Current implementation and implication |
|---|---|
| Staff interface | The Staff demo button changes the visible controls. It does not authenticate a staff member or enforce an ownership role. |
| Callback URLs | Signed Logic App URLs grant shared access. The browser can discover its runtime configuration and requests. A signature is not a staff identity. |
| Restaurant context | Every operation is scoped by restaurantId, and record operations also use id. This prevents accidental partition crossover but does not prove a caller owns a restaurant. |
| CORS | Azure currently returns wildcard CORS. Browser access policy is not an authorization control. Do not claim an exact-origin restriction is configured. |
| Public image reads | The menu-photos container has Blob public access. Individual image URLs are readable without authentication; this does not allow anonymous container listing or writes. |
| Deployment credential | GitHub's Storage connection-string secret is account-wide. The current upload command targets $web, but the credential itself is not limited to that container. |

Real callback URLs and account credentials remain excluded from committed configuration examples and documentation. Runtime callback URLs are nevertheless browser-readable by design. Never include Storage keys, Cosmos keys or the Storage connection string in the frontend. Limit repository access and keep credential values in the intended secret mechanism.

Before a production launch, select an authentication and authorization design that matches the actual restaurant ownership model, reduce deployment privileges where feasible, and review public-image access against the data's sensitivity. These are future security improvements, not controls already implemented. Microsoft's [Logic Apps security guidance](https://learn.microsoft.com/en-us/azure/logic-apps/set-up-security-permissions) provides the relevant platform context.

## 3. Validation and reliability limits

Uploads require restaurant context, valid metadata and a non-empty JPEG or PNG no larger than 8 MiB. The server checks MIME type, signature bytes and size before writing. The browser also checks supported files and decodes its preview. This is not antivirus scanning or a full server-side image decoder; a matching file signature alone cannot prove all file content is safe or decodable.

Metadata edits use an allowlist. Record ID, restaurant context, uploader fields, original upload time, image path/URL, MIME type and size are preserved. Names must remain nonblank, and categories, dish categories and tags are checked. Concurrent updates use last-writer-wins behaviour; no ETag-based conflict handling is implemented.

The list workflow follows continuation tokens, bounded to 100 pages and two minutes. A limit or page error returns a controlled failure instead of an apparently complete partial array. A live multi-page stress dataset was not generated. Resource growth should therefore be accompanied by a pagination, latency and cost review.

Blob and Cosmos operations are separate service calls, not a distributed transaction. When an upload's metadata save fails, the workflow attempts to remove the newly created Blob. If a write times out after the service has committed it, the outcome may be ambiguous. Cleanup and failure mapping exist in code, but a controlled Cosmos-save outage was not fault-injected during acceptance testing.

Deletion reads the scoped record, validates its stored image path, deletes the image, then removes metadata. Metadata remains when image deletion fails. An already-missing Blob is allowed through the connector's configured skip behaviour. Normal deletion was verified against both services; forced Blob failure and missing-Blob recovery were not independently fault-injected. Do not describe these code paths as proven atomic recovery.

The browser does not automatically retry uploads. For uncertain write outcomes, refresh and inspect records/run history before repeating the action. Actual service throttling was not deliberately forced; 429 mapping was reviewed in code.

## 4. Monitoring and operating checks

Azure Monitor rule `menusnap-upload-failures` monitors total `RunsFailed` for the upload workflow. It is enabled, evaluates every minute over a five-minute window and alerts when the total is greater than zero. It is configured for the Azure Monitor portal only: no email or SMS action group is attached.

The final exported 24-hour snapshot recorded 21 successful and 9 failed upload workflow runs. These are historical workflow counts, including earlier debugging and negative requests; they are not a current availability percentage or a count of distinct users. The final 34-case regression passed. The export proves rule configuration and real metrics; a particular fired or resolved alert notification was not captured.

Use the [Logic Apps monitoring reference](https://learn.microsoft.com/en-us/azure/logic-apps/monitor-logic-apps-reference) to interpret platform metrics. When an unexpected failure occurs, inspect the relevant run and failed action, then correlate its time with the metric window. Redact credentials and signed URLs before sharing evidence. Do not expose full request/response payloads when a safe status summary is sufficient.

For mobile acceptance, the public gallery and controls fit a 390 by 844 viewport without horizontal overflow. Keyboard activation of the skip link and Staff/Diner toggle was tested. A visible focus style exists in CSS, but its exact rendered appearance could not be certified in the background test browser. A final human keyboard review in a focused browser remains a useful handover check.

## 5. Cost and retention controls

The final management export verified Cosmos Free Tier enabled, manual container throughput 400 RU/s, a total account throughput limit of 1000 RU/s, and partition path /restaurantId. The limit is a throughput control, not a universal spending cap. Storage, Logic Apps executions, monitoring, retained images and other chargeable usage still need to be monitored.

Storage requires HTTPS and TLS 1.2. Blob and container soft delete are enabled for seven days. The export returned no explicit versioning-enabled value, so this guide does not assert that versioning is active. Soft delete is useful protection against mistakes but is not a complete backup plan, and retained deleted data can still affect storage usage.

Azure for Students credits and current service allowances should be checked in the actual subscription. No project-specific billing budget or cost-alert creation is claimed by this evidence. The resource inventory should be reviewed before adding capacity or another service. Keep the original 120 GB design estimate separate from actual test data and measured usage.

## 6. Handover checklist

- Confirm authorized access to the student Azure subscription and the private GitHub repository; do not assume that application access grants management access.
- Keep the five callback URLs and complete runtime config in the designated ignored local files and GitHub secret. Retain secret names, not values, in documentation.
- Confirm the latest successful frontend CI/CD run and public website after a source change.
- Preserve reviewed workflow JSON, dated sanitized Azure exports and a private pre-update backup. Download Cloud Shell files before ending an ephemeral session.
- Retain the live regression report and actual UI acceptance results. Re-run authorized live tests after backend changes; the script creates and removes its own uniquely scoped fixtures.
- Review real data before cleanup. Delete disposable fixtures only, not an entire resource group or container to remove one test photo.
- Inspect Azure Monitor and subscription cost/credit information during use. Treat historical failed runs as diagnostic history rather than deleting evidence to make charts appear clean.
- Agree who maintains credentials and resources after assessment. Remove or restrict the demonstration when it is no longer needed, after preserving required evidence and data.

For a suspected credential exposure, identify the affected service and credential, rotate/revoke it through the authorized account, update the relevant configuration/secrets and verify the application. Do not rotate keys casually while collecting screenshots: connected services may still rely on them.

## 7. Evidence and assessment boundary

The reviewed source is `COM682_-_Coursework_Description_and_Assessment_Criteria_-_ZT V3.html`, CW2 implementation/submission instructions and Appendix II. It explicitly requires an individual video of no more than five minutes. These technical documents support reproducibility and handover; they are not additional mandatory CW2 reports imposed by this guide. Any further Blackboard instructions take precedence for the submission procedure.

No student number or authorship declaration has been invented. AI tools assisted coding, troubleshooting, testing and documentation. The student should acknowledge that contribution in the required assessment process, review the delivered material, and explain the implemented solution accurately. Automated tests, user-observed checks and untested scenarios must remain distinguishable.

## Implementation sources

The current limitations are grounded in the frontend adapter/configuration code, final five workflow definitions, GitHub Actions workflow, `scripts/verify-live.mjs`, `evidence/verified/live-regression.json`, `evidence/verified/ui-acceptance.json`, and the sanitized final Azure resource-settings and monitoring exports. The [verified code deployment run](https://github.com/HaseebImd/MenuSnap---COM682/actions/runs/49596112218) establishes successful frontend CI/CD; authorized repository access is required.
