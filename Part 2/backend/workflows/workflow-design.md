> Historical design narrative. The deployed v1.1.0.0 JSON files and final API handover guide are authoritative for implemented validation, status codes and limits.

# Logic Apps workflow design (Module 05 draft)

Status: **Provisional logical design.** Use multipart/form-data for IUPS as an initial assumption; validate the part extraction against Lab 6 and change it if needed. The initial configurable UI-aligned file cap is 8 MiB. These are five independent HTTP-triggered Logic Apps, matching CW1; no API Management, auth service or other platform is added by this design.

## IUPS — `POST /photos`

1. Receive multipart fields `file`, `restaurantId` and JSON-string `metadata`; use Logic Apps form/multipart expressions to read the fields and validate restaurant context, allowlisted metadata, JPEG/PNG content type and the configurable 8 MiB cap. Confirm parsing against Lab 6 and adjust if its pattern differs.
2. Generate a GUID and safe path under `menu-photos/{restaurantId}/{id}.{jpg|png}`. Sanitize/validate the restaurant identifier for path use. Ignore client-proposed IDs, paths, locators and uploader identity.
3. Create the Blob; obtain its URL and actual byte size.
4. Create the Cosmos photo document including `id` and `restaurantId` partition key, CW1 fields, agreed `dishCategory` extension, Blob locator/path and UTC timestamps.
5. Return `201` plus the created record.
6. If Cosmos create fails after Blob create, attempt Blob compensation and return a generic failure. Do not retry the full create automatically. Residual orphan cleanup remains a documented operational risk if compensation itself fails.

## RAI — `GET /photos`

Require `restaurantId`; optionally map CW1 tab category to stored fields. Query the `photos` container with the partition key and return a raw array sorted by `uploadedAt` descending. Return `[]` for no matches. Return metadata only, never Blob bytes. The frontend currently filters and searches client-side.

## RSI — `GET /photos/{id}`

Require `restaurantId`; perform a point read/query constrained by both partition key and ID. Return one raw record or `404`. Never fall back to a cross-partition lookup.

## UAI — `PUT /photos/{id}`

Require `restaurantId`; validate only editable metadata; read and replace/patch the scoped record while preserving immutable fields; set `updatedAt` in UTC; return the updated record. Map missing record to `404`, invalid input to `400`, throttling to `429`.

## DAI — `DELETE /photos/{id}`

Require `restaurantId`; read the scoped record to obtain its Blob path. Delete the Blob first (an already-absent Blob counts as cleared), then delete the Cosmos record. If Blob delete fails, retain the metadata and return an error. If Cosmos delete fails after Blob removal, retain the record/path so a retry can treat the absent Blob as cleared and finish the document deletion. Return `204` only after both are cleared. This ordering avoids returning a gallery record whose image was knowingly deleted.

## Shared response and connector behavior

- Return the statuses and JSON error envelope in `../contracts/photo-api.md`; keep connector error details out of the response.
- Configure allowed browser origins for local development and the eventual static-site origin on the actual Logic App endpoints. CORS does not provide authorization.
- Use HTTPS and the Logic App's signed callback mechanism as CW1 describes. Each endpoint URL is sensitive shared-key material and must be held in ignored local config or a secret store, never a source file or frontend example.
- CW1 has no individual staff identity. Do not claim restaurant ownership enforcement from route partition context or role-switch UI.
- RAI ordering is newest first; there is no server pagination in this prototype. Revisit only if CW2 requires the wireframe's page controls or evidence shows a need.

## Decisions deliberately pending

1. Confirm multipart fields/part extraction against the Lab 6 workflow; change the provisional request shape if needed.
2. Confirm the 8 MiB configured cap against Lab 6/CW2 and connector behavior (CW1 says typical photos are 2–8 MB).
3. Whether CW2 permits the five CW1 services and this security limitation.
4. Whether the course materials prescribe specific error responses, Cosmos actions or cleanup behavior.
