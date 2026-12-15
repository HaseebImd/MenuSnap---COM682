# Module 05: API contracts and workflow design

Status: Complete — CW1-aligned API contract, workflow design and request collection are ready; provisional upload details are recorded for later adjustment.

## Goal and dependencies

Translate CW1 and the working frontend into an implementable Azure backend specification. Requires Module 04. Obtain the relevant lab material and CW2 requirements before finalising assessment-sensitive decisions. CW1 slide 2 states JPEG/PNG images are typically 2–8 MB; it does not set a maximum. The submitted deck does not define the upload wire encoding.

## Work

- Completed: compare frontend requirements with CW1 schema; Lab 6 payload sample is absent.
- Drafted: category/dishCategory mapping and rationale in the API contract.
- Drafted: request/response shapes for IUPS, RAI, RSI, UAI and DAI, each with restaurant partition context.
- Provisional: use multipart/form-data with `file`, `restaurantId` and JSON-string `metadata`; use the UI's 8 MiB cap. Review/adjust against Lab 6/CW2 when supplied (tracked in `docs/change-register.md`).
- Drafted: editable/immutable fields, generated GUIDs, timestamps, JPEG/PNG, provisional UI limits and safe blob paths; final server limits pending.
- Drafted: list shape, filter/search ownership, ordering and no API pagination for the current full-list UI.
- Drafted: validation/errors and bounded retry guidance.
- Drafted: all five workflow sequences plus partial-write recovery.
- Pending: confirm cleanup actions and identity constraints against the course requirements.
- Documented: logical routes versus signed Logic App callback URL configuration.

## Outputs

- API contract and examples under `backend/contracts/photo-api.md`.
- Workflow specifications under `backend/workflows/workflow-design.md`.
- Configuration requirements under `backend/configuration/api-endpoints.md`.
- A secrets-free [Postman collection](../../backend/contracts/photo-api.postman_collection.json) with five ordered requests and response assertions; endpoints stay as local environment variables.

## Completion checks

- All five operations have unambiguous inputs, outputs and failure cases.
- The frontend response shapes and editable fields match the draft contract; backend implementation must confirm the upload transport.
- Partition key and ID handling are consistent across operations.
- Photo access policy, API browser access and credential boundaries are documented.
- Missing coursework or lab information is recorded explicitly; unresolved mandatory requirements are not marked complete.

## Boundary

No Azure provisioning in this module. Do not expand to additional services without a requirement or justified decision.

## Progress notes

- Changed paths: `docs/specs/05-api-contracts.spec.md`; `backend/contracts/photo-api.md`; `backend/workflows/workflow-design.md`; `backend/configuration/api-endpoints.md`; backend/readme links and module progress/index.
- Validation and results: `npm test` passed (21/21); `npm run check` passed (19 JavaScript files and example config); Postman collection parsed as JSON with five requests and no callback URLs; Markdown links checked in 31 files (0 broken). Two independent reviews confirmed response shapes. Postman CLI cannot run here because its Linux binary package is missing; no live API requests were run.
- Open issues: CW2 brief/rubric, Lab 6 instructions/sample upload and authentication requirement are not yet available; provisional upload details may need adjustment. See the change register.
- Next module: 06, Azure backend.
