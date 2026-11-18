# Module 05: API contracts and workflow design

Status: Not started

## Goal and dependencies

Translate CW1 and the working frontend into an implementable Azure backend specification. Requires Module 04. Obtain the relevant lab material and CW2 requirements before finalising assessment-sensitive decisions.

## Work

- Compare the frontend requirements with the CW1 schema and actual Lab 6 payload pattern.
- Finalise the category/dishCategory mapping and document the rationale.
- Define request/response examples for IUPS, RAI, RSI, UAI and DAI, including restaurant partition context for every operation.
- Choose and document upload encoding after checking the Logic Apps connector pattern and limits. Do not assume multipart parsing works without verification.
- Define required fields, immutable fields, GUID creation, UTC timestamps, accepted file formats, byte limits and safe blob paths.
- Specify list response shape, filter/search ownership, ordering and any pagination behaviour. Keep the mock adapter aligned with the agreed contract.
- Specify input validation and errors for malformed data, unsupported files, missing records and throttling. Only retry operations where duplicate effects are controlled.
- Document each workflow's trigger, actions, storage/database connectors, responses and failure branches.
- Define cleanup/recovery for partially completed upload and deletion operations.
- Resolve the identity requirement. If authenticating staff is mandatory, revise the plan before public write integration.
- Distinguish logical REST paths from signed Logic App callback URL configuration.

## Outputs

- API contract and examples under `backend/contracts/`.
- Workflow specifications under `backend/workflows/`.
- Configuration requirements under `backend/configuration/`.
- A small API verification collection or equivalent executable requests without live secrets.

## Completion checks

- All five operations have unambiguous inputs, outputs and failure cases.
- The frontend mock service matches the agreed contract.
- Partition key and ID handling are consistent across operations.
- Photo access policy, API browser access and credential boundaries are documented.
- Missing coursework or lab information is recorded explicitly; unresolved mandatory requirements are not marked complete.

## Boundary

No Azure provisioning in this module. Do not expand to additional services without a requirement or justified decision.

## Progress notes

- Changed paths: Pending.
- Validation and results: Pending.
- Open issues: CW2 brief, labs and authentication requirements missing.
- Next module: 06, Azure backend.
