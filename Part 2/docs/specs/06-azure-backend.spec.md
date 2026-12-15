# Module 06 specification: Azure backend

Status: implemented and live-verified as a coursework prototype (15 December 2026). Core CRUD passed 34 live checks; the final export matched all five definitions. Exceptions remain: B5 exact-origin restriction is not implemented (native wildcard CORS), and forced throttling, multi-page volume and upstream fault recovery in B7 were not live-certified. These are disclosed limits, not silently passed criteria.

## Dependencies and boundary

- Module 05 provides the draft contract for all five operations. Keep IUPS multipart provisional until the Lab 6 payload is reviewed; start with the frontend's 8 MiB cap and revise it if needed.
- CW1 provides the initial service baseline. Check CW2's permitted services and security requirements before resource creation; avoid expanding beyond CW1 without a requirement.
- Azure subscription, chosen region, permitted spend, existing resource inventory and deploy access must be available.
- Use only the CW1 services: Storage (static website and `menu-photos`), Cosmos DB (`photos`, `/restaurantId`) and Logic Apps Consumption (five HTTP workflows). Do not add Functions, APIM, Entra ID, a local API server or infrastructure framework unless the brief requires it.
- No provisioning or deployment occurs without the above. No secrets are needed in chat; configure them in the authorized local Azure session/secret mechanism.

## Acceptance criteria

- B1: Inspect subscription resources and use agreed names/region; avoid creating duplicates or unnecessary paid resources.
- B2: Create/configure `menu-photos` and `photos` with partition key `/restaurantId`; document actual resource identifiers without credentials.
- B3: Implement RAI, RSI, UAI and DAI from the draft Module 05 contract. Implement IUPS only after confirming the trigger body against Lab 6; map connector failures to the agreed responses.
- B4: Image bytes are stored in Blob and delivered directly from a browser-readable `fileLocator`; Cosmos stores metadata only.
- B5: Configure and verify CORS for only the approved local/static origins and required methods/headers. Do not present CORS or `restaurantId` as authorization.
- B6: Implement the identity/security option required by CW2. If the prototype's shared Logic App callback model is retained, document the exposure and keep real signed URLs out of committed/frontend example files.
- B7: Verify create, list, detail, metadata update (preserving immutable fields), delete, invalid inputs, missing records, restaurant scoping, throttling/error mapping, and image access with a small test dataset.
- B8: Export only sanitized workflow definitions. Remove signatures, tokens, connection names containing secrets and other credentials; verify the export and repository are clean.
- B9: Record resource cleanup for test data/resources and map each verification result to this spec.

## Required verification evidence

Use the Postman CLI or equivalent HTTP requests with local environment values, plus a real browser request for image access. Never mark a mock-service test as Azure evidence. Do not use the CW1 planning estimate of 120 GB as test data. If the Azure environment is unavailable, prepare only source-controlled specifications and record the exact cloud checks that remain blocked.

## Independent review

Before completion, a separate reviewer checks the contract-to-workflow mapping, partition scoping, credential removal and CW1/CW2 scope. Keep the workflow set and services minimal.
