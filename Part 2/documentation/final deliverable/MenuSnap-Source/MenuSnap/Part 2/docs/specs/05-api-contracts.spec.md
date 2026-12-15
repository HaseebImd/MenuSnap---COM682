# Module 05 specification: API contracts and workflow design

Status: Complete (CW1-aligned contract, workflow design and request collection are prepared; Lab 6/CW2 updates are tracked)

## Source and decisions

The controlling source currently available is the CW1 presentation, especially slides 5 and 7–11. The CW2 brief/rubric and Lab 6 instructions or sample payload are not in the workspace. This specification therefore separates CW1 requirements, frontend-alignment proposals, and decisions that cannot yet be confirmed.

## Acceptance criteria

- A1: Document all five CW1 operations with route, restaurant partition context, request, success response and error behavior.
- A2: Match the CW1 `photos` record and `/restaurantId` partition. Identify every UI-led field extension and preserve immutable fields on update.
- A3: Specify list filtering, ordering and pagination without requiring an unused frontend feature.
- A4: Describe each Logic Apps workflow, validation, status mapping and recoverable partial-failure path.
- A5: Define the upload semantic fields and a replaceable multipart/8 MiB starting contract. Record that Lab 6/CW2 may require a different encoding or cap and track the exact files to update.
- A6: Document browser image access, configuration mapping, CORS, shared callback URL exposure and the lack of real staff identity.
- A7: Cross-check contract response shapes against the current frontend adapter and record an independent CW1 and frontend review.
- A8: Record evidence and unresolved coursework dependencies. All five operations and resource preparation may proceed from the CW1-aligned draft using the provisional IUPS shape; Lab 6/CW2 may refine the upload. Cloud resource creation still requires an accessible subscription and agreed region/budget.

## Review evidence

- CW1 slides 5 and 7–11 were inspected for the documented service boundary, schema, CRUD status codes, upload order and security caveats.
- The frontend service, mock service, validation and gallery consumption were inspected. See the Module 05 handoff for reviewed file paths and behavior.
- The API draft selects multipart/form-data and 8 MiB as provisional initial values; Lab 6/CW2 may refine them. Microsoft documents Logic Apps' `triggerFormDataValue()` and `triggerMultipartBody()` functions, and its general Consumption message limit is above this cap; these references support the proposal but do not replace the course lab check.

### Independent agent reviews

- CW1 contract review confirmed the operations, response codes, partitioned schema and upload/data separation against slides 5 and 7–11. It confirmed the deck leaves category mapping, payload format, byte limit, ordering/pagination, errors beyond 400/404/429, cleanup and authentication details open.
- Frontend contract review confirmed the raw `PhotoRecord[]` list, raw record detail/create/update responses, `204` delete, and message-bearing HTTP errors required by `src/components/diner-gallery.js` and `src/components/photo-manager.js`. It confirmed the current 8 MiB JPEG/PNG cap is only a frontend policy and upload encoding must wait for Lab 6.
- Both reviews agree the response shapes and editable/immutable field split can be drafted now. They flagged IUPS transport and cloud limits for confirmation; this draft uses a replaceable multipart/8 MiB assumption and tracks the follow-up in `docs/change-register.md`.
