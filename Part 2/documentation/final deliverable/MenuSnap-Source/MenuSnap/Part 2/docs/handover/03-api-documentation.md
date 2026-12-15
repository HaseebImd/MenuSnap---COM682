# MenuSnap API documentation

Deployed contract, 15 December 2026

MenuSnap exposes five HTTPS endpoints through Azure Logic Apps Consumption. The frontend maps logical operations to separate complete HTTP trigger callback URLs. This document provides safe examples; it contains no working callback signatures, Storage keys or Cosmos credentials.

## 1. Endpoint mapping and access

| Operation | Workflow | Method | Successful response |
| --- | --- | --- | --- |
| IUPS: upload | menusnap-iups | POST | 201 and one photo record |
| RAI: list | menusnap-rai | GET | 200 and a raw array |
| RSI: detail | menusnap-rsi | GET | 200 and one photo record |
| UAI: metadata update | menusnap-uai | PUT | 200 and the updated record |
| DAI: delete | menusnap-dai | DELETE | 204 with no body |

Logical routes are POST /photos, GET /photos, and GET/PUT/DELETE /photos/{id}. They describe the contract, not a deployed shared router. In Azure, each operation has its own callback, using the sanitized pattern https://prod-XX.italynorth.logic.azure.com/workflows/<workflow-id>/triggers/When_an_HTTP_request_is_received/paths/invoke with generated query parameters. Retain the complete generated callback in private configuration; do not reconstruct it or remove its existing api-version, sp, sv or sig values.

Runtime configuration uses upload, list, detail, update and delete fields under azure.endpoints. The browser adapter preserves existing callback parameters and adds restaurantId and, when required, id. Shared callback URLs permit invocation; they are not individual staff identity. The Staff demo is unauthenticated, and restaurantId is query scoping rather than authorization.

## 2. Context and metadata rules

RAI requires restaurantId in the query. RSI, UAI and DAI require both restaurantId and id in the query. IUPS requires restaurantId in the multipart form. A query copy sent by the frontend does not replace the upload form field.

Context values are trimmed. Restaurant identifiers must be nonblank, at most 100 characters, unchanged by URI-component encoding, and must not be a single dot or contain two consecutive dots. Photo identifiers use the same safety rules with a maximum of 255 characters. Use simple values such as rest-demo and the generated photo UUID. Missing or invalid context returns 400. A record requested under another restaurant partition returns 404.

| Editable field | Required format |
| --- | --- |
| dishName | String, 1–100 characters; whitespace-only values rejected; saved name trimmed |
| caption | String, maximum 1,000 characters |
| category | menu, dish or drink |
| dishCategory | starter, main or dessert when category is dish; saved as null otherwise |
| tags | Array of at most 10 strings; each string 1–30 characters |

Submit all five metadata fields. The browser trims and normalizes its metadata before sending; server validation also runs independently. The 8 MiB file cap is an implemented prototype choice, not an explicit maximum prescribed by the assessment brief.

Server-controlled fields are id, restaurantId, userId, userName, fileName, filePath, fileLocator, contentType, fileSizeKB, uploadedAt and updatedAt. The caller supplies restaurant context, but cannot change the stored context or identity through a metadata update. The update workflow builds an explicit record from the original protected values and the five editable fields; extra caller-supplied identity or file properties are not used.

## 3. Upload and stored record

Send multipart/form-data in this order: file first, restaurantId second, metadata third. File is a JPEG or PNG binary file; restaurantId is text; metadata is a JSON string. Let Postman or the browser generate Content-Type and the multipart boundary. Do not manually set a generic multipart Content-Type header.

Metadata example:

```json
{
  "dishName": "Vegetable curry",
  "caption": "Freshly prepared",
  "category": "dish",
  "dishCategory": "main",
  "tags": ["vegetarian"]
}
```

The server requires a nonempty file no larger than 8,388,608 bytes. It checks JPEG/PNG MIME type and initial signature bytes. These checks are not antivirus scanning or full image decoding. The original filename is not used as the storage identity. The workflow creates a UUID and saves /menu-photos/<restaurantId>/<uuid>.jpg or .png. It saves image bytes in Blob Storage and metadata in Cosmos DB.

A 201 response is the raw stored record, illustrated below. Cosmos may also include system properties such as _etag; clients should not depend on them. The browser loads the image directly from fileLocator. The example identifier, timestamp and file size are illustrative, not a retained test record.

```json
{
  "id": "<generated-uuid>", "restaurantId": "rest-demo",
  "userId": "assignment-staff", "userName": "Staff demo",
  "dishName": "Vegetable curry", "caption": "Freshly prepared",
  "category": "dish", "dishCategory": "main",
  "tags": ["vegetarian"], "fileName": "<generated-uuid>.jpg",
  "filePath": "/menu-photos/rest-demo/<generated-uuid>.jpg",
  "fileLocator": "https://<account>.blob.core.windows.net/<path>",
  "contentType": "image/jpeg", "fileSizeKB": 48.25,
  "uploadedAt": "2026-12-15T17:00:00Z",
  "updatedAt": "2026-12-15T17:00:00Z"
}
```

If Blob creation fails, the workflow returns 429 or 502. If Cosmos saving fails after Blob creation, the workflow attempts Blob cleanup and returns 429 or 502. Cleanup is a reviewed code path; storage-failure/timeout compensation was not safely fault-injected during acceptance, and cannot be claimed as atomic across services.

## 4. Read, update and delete

RAI returns an array ordered by uploadedAt descending; an empty restaurant returns []. Cosmos continuation tokens are followed inside the workflow, with up to 100 pages of at most 1,000 records and a two-minute bound. Timeout, page-limit or query failure returns an error rather than silently returning a partial list. Multi-page continuation is implemented and reviewed; the live acceptance dataset did not force more than one page. Search and gallery category filters currently run in the browser.

RSI performs a scoped point read and returns the raw record. UAI takes application/json containing all editable fields, validates them, reads the original record, updates metadata and updatedAt, and preserves the original upload/file/identity values. Concurrent updates are last-writer-wins; there is no ETag concurrency check.

DAI reads the scoped record and accepts only a stored path exactly matching /menu-photos/<restaurantId>/<safe-fileName>. An unsafe stored path returns 409 before deletion. It deletes the Blob, then Cosmos metadata. The connector is configured to tolerate an already-missing Blob. A Blob deletion failure retains metadata for diagnosis/retry. Normal deletion of both resources was live-tested; missing-Blob recovery and upstream failure paths remain reviewed rather than fault-injected.

## 5. Errors and client behavior

JSON errors have the shape {"error":{"code":"INVALID_REQUEST","message":"A valid restaurantId is required."}}. Responses do not expose connector internals or account credentials. Successful JSON responses use Content-Type application/json; delete success has no body.

| Status | Meaning and error code |
| --- | --- |
| 400 | Invalid context/form: INVALID_REQUEST; update metadata: INVALID_METADATA |
| 404 | Record absent from requested partition: NOT_FOUND |
| 409 | Unsafe stored deletion path: INVALID_STORED_PATH |
| 413 | Image exceeds 8 MiB: FILE_TOO_LARGE |
| 415 | Unsupported, empty or signature-mismatched image: UNSUPPORTED_MEDIA_TYPE |
| 429 | Upstream throttling: THROTTLED |
| 502 | Upstream failure, query timeout or pagination bound: UPSTREAM_ERROR |

The browser uses safe status-based messages, a 30-second timeout and cancellation. It does not silently fall back to mock data or automatically retry failed writes. Do not assume that a browser timeout proves a write did not reach Azure; inspect the gallery or run history before repeating an upload. Actual throttling was not induced by load testing.

## 6. Postman and repeatable checks

Import backend/contracts/photo-api.postman_collection.json. Create a local, uncommitted environment containing uploadEndpoint, listEndpoint, detailEndpoint, updateEndpoint, deleteEndpoint, restaurantId and sampleImagePath. Set endpoints to their complete callbacks and use disposable test data. The upload request saves photoId for later requests. Run IUPS → RSI → UAI → RAI → DAI and check 201, 200, 200, 200 and 204 respectively. Keep credentials hidden when taking screenshots.

From Part 2, npm run test:live performs the repository's explicit live regression using ignored private Azure configuration. It creates an isolated restaurant fixture, checks validation/scoping/CRUD/image outcomes and removes its data. The final verified run passed 34 checks with zero unresolved cleanup. Unit tests are separate and run with npm test.

Implementation references: backend/workflows/menusnap-*.json; frontend/src/services/azure-photo-service.js; frontend/src/services/photo-validation.js; scripts/verify-live.mjs. Microsoft references: [Logic Apps content types](https://learn.microsoft.com/en-us/azure/logic-apps/logic-apps-content-type), [workflow expression functions](https://learn.microsoft.com/en-us/azure/logic-apps/expression-functions-reference), and [Cosmos DB connector operations](https://learn.microsoft.com/en-us/connectors/documentdb/).
