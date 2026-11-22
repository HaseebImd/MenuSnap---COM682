# Module 06: Azure backend

Status: In progress — CW1-aligned workflow plan and secrets-free request collection are prepared; live Azure work awaits access.

## Goal and dependencies

Implement real Azure persistence and all five backend operations using CW1 as the working baseline. Start with multipart IUPS and the frontend's current 8 MiB upload cap; adjust after Lab 6/CW2 review if needed. Actual resource creation needs an accessible Azure subscription and agreed region/spending/resource configuration. Inspect existing resources before creating replacements. See [Module 06 specification](../specs/06-azure-backend.spec.md) and [Azure prerequisites](../../backend/configuration/azure-prerequisites.md).

## Work

- Add and demonstrate a useful advanced monitoring capability covered in the course labs, as required by the newly received CW2 brief; obtain the relevant lab pattern before choosing extra services.

- Confirm the assessment's permitted services, identity requirement and resource/spending constraints.
- Reuse suitable existing resources where appropriate; otherwise create the agreed Storage, Cosmos DB and Logic Apps resources.
- Configure the image container and Cosmos metadata container with partition key `/restaurantId`.
- Decide explicitly how diners receive readable image URLs. Keep write credentials inside backend connections.
- Implement IUPS, RAI, RSI, UAI and DAI from the agreed contract, including validation and failure branches.
- Configure responses for the local frontend origin and verify browser preflight behaviour at the API endpoints.
- Apply the agreed identity approach or document and contain the prototype's shared-key limitations.
- Export sanitised workflow definitions and record reproducible configuration, connector setup and resource names.
- Test with a small sample dataset. Do not create the CW1 planning assumption of 120 GB of images.
- Record cleanup instructions for disposable test data and unused resources.

## Completion checks

- Real API calls upload an image, create metadata, list records and retrieve one record.
- Updates change the intended metadata and preserve immutable identifiers.
- Deletion removes both intended resources or returns a documented recoverable failure.
- Invalid input and unknown IDs produce the agreed errors.
- Restaurant-scoped queries do not accidentally return another restaurant's records. Do not confuse this check with authorisation.
- An actual browser can read the returned image URL under the chosen access policy.
- Workflow exports and repository files contain no live access keys, credentials or signed callback URLs.
- Any cloud actions blocked by unavailable access are reported accurately.

## Boundary

Do not publish the frontend or expose a write-enabled demo publicly as a side effect.

## Progress notes

- Changed paths and Azure resources: `docs/specs/06-azure-backend.spec.md`, `backend/configuration/azure-prerequisites.md`, and the provisional Postman collection/setup notes. No Azure resources provisioned.
- Validation and results: Two independent readiness/scope reviews completed; Postman collection parsed as JSON with five ordered requests and no live callback URLs; Markdown links checked (0 broken). No live Azure tests were run.
- Open issues: Azure subscription/access, region, budget, existing resources and deployment permissions; Lab 6 may adjust multipart details/8 MiB cap; CW2 may adjust service/security scope. `az`/`func` are absent; Postman CLI shim fails because its Linux binary is missing.
- Next module: Continue Module 06 after prerequisites; then Module 07, frontend and Azure integration.
