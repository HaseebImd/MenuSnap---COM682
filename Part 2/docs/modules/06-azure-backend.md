# Module 06: Azure backend

Status: Not started

## Goal and dependencies

Implement real Azure persistence and all five backend operations. Requires Module 05, an available Azure subscription, agreed region/resource configuration and appropriate access. Inspect existing resources before creating replacements.

## Work

- Confirm the assessment's permitted services and the project's resource/spending constraints.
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

- Changed paths and Azure resources: Pending.
- Validation and results: Pending.
- Open issues: Azure availability and configuration not supplied.
- Next module: 07, frontend and Azure integration.
