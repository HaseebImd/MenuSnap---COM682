# MenuSnap photo API contract (Module 05 draft)

Status: **Provisional CW1-aligned contract.** Use the upload shape below as the starting implementation; compare with Lab 6 and adjust if its trigger pattern differs. These are logical routes. Store the actual Logic App callback URL for each operation in local/private configuration; do not construct signatures or expose them in source control.

## Shared rules

- Transport: HTTPS; JSON for metadata and record responses.
- Restaurant context is required on every operation. Use `restaurantId` as the Cosmos partition key (`/restaurantId`); scope lookups and writes by both `id` and `restaurantId`.
- Do not treat a caller-supplied restaurant ID or CORS as authorization. CW1's signed callback URLs are shared secrets, not staff identity.
- A `PhotoRecord` is metadata only. Image bytes are stored in Blob container `menu-photos`; `fileLocator` is the browser-readable Blob URL. The browser loads images from Blob, bypassing this API.
- The API returns a raw array for list, one raw record for upload/detail/update, and no body for delete. These shapes match the current frontend service.
- All JSON errors use the proposed shape `{ "error": { "code": "NOT_FOUND", "message": "Photo not found." } }`. `message` is safe to show to a user; do not return connector details, keys, callback URLs or stack traces.
- `category` is `menu | dish | drink`. The UI-led `dishCategory` extension is `starter | main | dessert` for dishes and `null` otherwise. This adds a field to CW1's schema to support the CW1 filter tabs; it is not explicitly shown in the submitted CW1 record.
- The frontend currently filters/searches the loaded array. RAI returns all records for one restaurant, newest `uploadedAt` first; no API pagination or search parameter is required for this prototype. CW1's numbered wireframe can be implemented as presentation paging if required by CW2.

## Record

```json
{
  "id": "b7e1c0a2-0000-4000-8000-000000000001",
  "restaurantId": "rest-0042",
  "userId": "u-1187",
  "userName": "Aisha (owner)",
  "fileName": "lamb-biryani.jpg",
  "fileLocator": "https://<account>.blob.core.windows.net/menu-photos/rest-0042/<id>.jpg",
  "filePath": "rest-0042/<id>.jpg",
  "contentType": "image/jpeg",
  "fileSizeKB": 2310,
  "category": "dish",
  "dishCategory": "main",
  "dishName": "Lamb biryani",
  "caption": "Slow-cooked, Fri-Sun",
  "tags": ["halal", "spicy"],
  "uploadedAt": "2026-11-10T18:42:00Z",
  "updatedAt": "2026-11-10T18:42:00Z"
}
```

`id`, `filePath`, `fileLocator`, `fileName`, `contentType`, `fileSizeKB`, `userId`, `userName`, `restaurantId` and timestamps are server-controlled. The client may submit only restaurant context and editable metadata; it cannot choose a blob path, record ID, owner identity or URL. In the prototype, user identity remains a coursework decision: never treat client-supplied `userId`/`userName` as proof of ownership.

Editable metadata:

```json
{
  "dishName": "Lamb biryani",
  "caption": "Slow-cooked, Fri-Sun",
  "category": "dish",
  "dishCategory": "main",
  "tags": ["halal", "spicy"]
}
```

The current UI's provisional validation is a 1–100 character non-empty name, caption up to 1,000 characters, up to 10 tags of at most 30 characters, and JPEG/PNG images. For the first backend iteration, use a centralized **8 MiB** cap to match the existing UI. CW1 says photos are typically 2–8 MB but does not prescribe a maximum, so treat 8 MiB as an assumption, enforce it server-side, and revise the value if Lab 6 or CW2 specifies another limit. This does not settle the IUPS wire encoding; that remains to be checked against the Lab 6 trigger pattern.

## Operations

### IUPS — create photo

`POST /photos`

Provisional request: `multipart/form-data` with three parts: `file` (original filename and JPEG/PNG MIME type), `restaurantId` (text), and `metadata` (a JSON string containing the editable fields). The frontend should use `FormData` and let the browser set the multipart boundary. In the Consumption workflow, read the text fields with `triggerFormDataValue()` and the file part with `triggerMultipartBody()`; verify the exact part extraction against Lab 6 before final sign-off. Microsoft documents these functions for form and multipart trigger data ([content types](https://learn.microsoft.com/azure/logic-apps/logic-apps-content-type), [expression functions](https://learn.microsoft.com/azure/logic-apps/expression-functions-reference)).

The existing frontend's 8 MiB validation cap is the provisional maximum. Keep the value centralized in the frontend and backend workflow so it can be changed in one place per layer if Lab 6/CW2 specifies a different limit. Microsoft's current Consumption documentation lists a 100 MB message-size limit and a per-workflow rolling inbound-request content limit, so 8 MiB is below the general platform ceiling; connector/action behavior and the coursework's practiced pattern still need verification ([Logic Apps limits](https://learn.microsoft.com/azure/logic-apps/logic-apps-limits-and-config)).

Success: `201 Created`, `Content-Type: application/json`, body is the new `PhotoRecord`.

Errors: `400` invalid/missing fields or unsupported file; `413` request/file exceeds configured limit; `415` unsupported content type; `429` throttled; `500`/`502` failed storage operation. For a Blob write followed by Cosmos failure, attempt to delete the just-created Blob. If compensation fails, return a generic server error and retain the generated ID/path in safe operational diagnostics if the allowed lab pattern provides them. Do not automatically retry a non-idempotent upload in the browser.

### RAI — list photos

`GET /photos?restaurantId=rest-0042`

Success: `200 OK`, body is a raw JSON array of `PhotoRecord` values for that restaurant, newest first. An empty restaurant returns `[]`. A missing/blank restaurant ID returns `400`.

For CW1 tab semantics, `category=menu` and `category=drink` select exact stored categories; `category=starter|main|dessert` maps to `category=dish` and the matching `dishCategory`. This query parameter is optional; the current frontend applies these filters locally. Search remains client-side. No paging contract in this prototype.

### RSI — retrieve one photo

`GET /photos/{id}?restaurantId=rest-0042`

Success: `200 OK` with one `PhotoRecord`. Return `404` for an unknown ID or an ID outside the supplied restaurant partition; do not disclose whether another restaurant owns it. Missing context is `400`.

### UAI — update photo metadata

`PUT /photos/{id}?restaurantId=rest-0042`

Request body: editable metadata only. Success: `200 OK` with the updated `PhotoRecord`; update `updatedAt` in UTC. Preserve ID, restaurant, uploader, original upload time, file name/path/URL, MIME type and size. Missing record is `404`; invalid metadata is `400`; throttling is `429`.

### DAI — delete photo

`DELETE /photos/{id}?restaurantId=rest-0042`

Success: `204 No Content`. Scope the Cosmos point read by both ID and partition key. Delete the Blob and the Cosmos record. A proposed recoverable order is read record → delete Blob (treat already-missing Blob as cleared) → delete Cosmos record; if Blob deletion fails, keep metadata and return an error, and if Cosmos deletion fails, keep its path so a retry can complete. Missing record is `404`; invalid context is `400`; throttling is `429`.

## Status and retry behavior

| Status | Meaning | Browser behavior |
| --- | --- | --- |
| 200 | Read/detail/update succeeded | Consume expected raw body |
| 201 | Upload created | Consume returned record |
| 204 | Delete succeeded | No body; refresh list |
| 400 | Invalid request | Show message; do not retry unchanged request |
| 404 | Record absent/out of restaurant scope | Show unavailable message; refresh if useful |
| 413 / 415 | Upload size/type rejected | Keep form and ask for a supported file |
| 429 | Throttled | Show retry guidance; any back-off must be bounded and applied only where repeating the operation cannot duplicate effects |
| 500 / 502 | Backend/storage failure | Keep draft; no blind automatic retry for writes |

CW1 explicitly names 400, 404 and 429. 413, 415 and 5xx are proposed contract details and must be checked against the actual Logic Apps response design in Module 06.
