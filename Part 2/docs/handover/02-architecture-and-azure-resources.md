# MenuSnap architecture and Azure resources

Verified implementation, 15 December 2026

MenuSnap is a restaurant photo gallery hosted on Microsoft Azure. Diners browse dishes, drinks and menu images; the Staff demo provides upload, metadata editing and deletion. The deployed application implements the CW1 photo-sharing design using a static frontend, five Logic Apps, Blob Storage and Cosmos DB. It does not implement ordering, payment or production staff authentication.

Live website: [MenuSnap public gallery](https://menusnapcw2hamza01.z38.web.core.windows.net/).

## 1. Architecture and data flow

The browser downloads HTML, CSS, JavaScript and runtime configuration from the Storage static website. Its Azure service adapter calls one signed Logic App HTTP trigger for each API operation. Logic Apps use managed connector connections to access Blob Storage and Cosmos DB. Image bytes are stored in Blob Storage; Cosmos stores the associated metadata. The browser displays images directly from their public Blob URLs. This separates the large binary payload from the document used for searching and gallery display.

Diagram specification: Browser → Storage static website ($web) for frontend assets; Browser → five Logic Apps for REST calls; Logic Apps → Blob Storage (menu-photos) for image bytes; Logic Apps → Cosmos DB (menusnap/photos) for metadata; Blob Storage → Browser for image display; GitHub Actions → $web for frontend deployment; Azure Monitor → menusnap-iups for failed-run monitoring.

[Azure Storage static website documentation](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-static-website-how-to) describes the hosting model. The implementation uses the [Azure Blob connector](https://learn.microsoft.com/en-us/connectors/azureblob/) and [Azure Cosmos DB connector](https://learn.microsoft.com/en-us/connectors/documentdb/) inside Consumption Logic Apps.

## 2. Deployed resource inventory

The student subscription is Azure for Students. Application resources belong to resource group rg-menusnap-cw2. Their verified location is Italy North; the Azure Monitor alert is a global resource. Subscription identifiers and signed URLs are not needed in this handover.

| Resource | Name | Responsibility |
| --- | --- | --- |
| Storage account | menusnapcw2hamza01 | Static frontend and uploaded image files |
| Static website container | $web | index.html, public configuration/assets and src files |
| Image container | menu-photos | Images grouped under restaurant identifiers |
| Cosmos DB account | menusnap-cosmos-hamza01 | NoSQL metadata service |
| Database and container | menusnap / photos | Photo records partitioned by /restaurantId |
| Logic Apps | menusnap-iups, menusnap-rai, menusnap-rsi, menusnap-uai, menusnap-dai | Upload, list, detail, update and delete APIs |
| Connector connections | azureblob and documentdb | Server-side resource connections |
| Metric alert | menusnap-upload-failures | Detect failed upload workflow runs |

The five final workflow definitions use contentVersion 1.1.0.0. The final Azure export was compared with the repository source: all five definitions matched exactly.

## 3. Request processing

Upload validates restaurant context, metadata, image MIME type, file signature and decoded size before writing data. It generates the photo identifier, writes the image to menu-photos, and writes the metadata to Cosmos. If metadata saving fails, it attempts to remove the just-created Blob and returns a controlled error. This is compensation across two services, not an atomic transaction.

List reads only the requested restaurant partition and orders records by uploadedAt descending. The workflow follows Cosmos continuation tokens internally, returning one complete array. Detail retrieves one record using both its identifier and restaurant partition. Update reads the scoped record, replaces editable metadata and preserves its identity, uploader, image details and original upload timestamp. Delete reads the scoped record, validates its stored Blob path, removes the image, and then removes the metadata. A Blob failure leaves metadata available for diagnosis and retry.

The browser adapter resides in frontend/src/services/azure-photo-service.js. The deployed workflow source resides in backend/workflows/menusnap-*.json. Complete request and response contracts are provided in the API document.

## 4. Verified configuration

Resource settings were read from Azure at 17:02 UTC on 15 December 2026. Cosmos Free Tier was enabled; the account throughput limit was 1,000 RU/s, and the photos container used manual throughput of 400 RU/s. Its Hash partition key was /restaurantId, version 2. These settings constrain provisioned throughput; they are not a guarantee of zero total Azure cost.

Storage required HTTPS and minimum TLS 1.2. Public network access and account-level Blob public access were enabled. The menu-photos container used Blob-level anonymous read, allowing image display without anonymous container listing. Blob and container soft-delete retention were both seven days, and permanent Blob deletion was disabled in the recorded policy. The versioning field was null in the export; it should not be described as freshly verified enabled or disabled.

## 5. Deployment and monitoring

GitHub repository HaseebImd/MenuSnap---COM682 contains the source. Its main branch workflow checks JavaScript/configuration, validates backend definitions, runs unit tests, builds the Azure frontend and uploads its contents to $web. It verifies deployed HTML, JavaScript and runtime configuration against the build. This pipeline deploys the frontend only; Logic Apps are updated through the reviewed Cloud Shell script.

Azure Monitor evaluates menusnap-iups RunsFailed every minute over a five-minute window. The severity-2 rule activates when the total exceeds zero and automatically mitigates when its condition clears. The verified 24-hour snapshot contained 21 succeeded and 9 failed runs. Those are historical counts that include troubleshooting and negative tests, not a claim that every failure occurred after the final fix. The rule has no email/SMS action group; alert configuration and real metrics were verified, while actual notification delivery was not configured or tested. Microsoft lists the metric in the [Logic Apps monitoring reference](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/supported-metrics/microsoft-logic-workflows-metrics).

## 6. Evidence and boundaries

Verification included 30 passing unit tests, 34 passing live API checks and actual public UI upload, edit, reload persistence and deletion. A 390 × 844 mobile layout had no horizontal overflow; keyboard activation of the skip link and Staff/Diner switch worked. Temporary verification data was removed.

The Staff demo switch is not authorization. Signed callback URLs are shared credentials and are visible to a browser that uses the application. Restaurant context limits database queries but does not establish user ownership. The live API permits wildcard CORS, and images are publicly readable. These choices suit the disclosed coursework prototype; production use would require authenticated authorization and a revised access model.

The final resource/settings export and monitoring snapshot are available as sanitized evidence. A portal screenshot can illustrate the resource group or Cosmos configuration, but it is supplementary to the verified exports and must hide credentials.

Implementation references: backend/workflows/menusnap-*.json; backend/scripts/prepare-workflow-update.py; backend/scripts/finish-azure.py; frontend/src/services/azure-photo-service.js; evidence/verified/resource-settings.json; evidence/verified/verification-summary.json. Selected sanitized evidence is committed under evidence/verified; private raw captures remain ignored.
