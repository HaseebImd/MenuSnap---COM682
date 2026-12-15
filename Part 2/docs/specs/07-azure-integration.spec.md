# Module 07: Azure adapter specification

Status: implemented and verified against real Azure endpoints, 15 December 2026. Public UI CRUD/persistence, Blob image access and restaurant scoping passed; security and fault-path limits are disclosed in handover documentation.

- I01: All five service methods call their configured HTTPS workflow endpoint; preserve signed query parameters and append restaurant context and record ID as query parameters. Actual workflows use restaurantId/id query mapping.
- I02: List returns a raw scoped array; detail/create/update return a scoped record with matching ID where supplied; deletion requires 204 and returns void.
- I03: Upload uses FormData file/restaurantId/metadata; update sends only validated editable metadata as JSON. Keep multipart and 8 MiB provisional under CR-01/02.
- I04: HTTP, malformed-response, network and timeout errors are recoverable and never reveal signed URLs. No automatic write retries or mock fallback.
- I05: Caller cancellation stops waiting; timeout aborts requests; existing UI stale-response protection remains active.
- I06: Independent implementation/test reviews and offline request tests verify the adapter contract.
- I07: Live UI persistence, native wildcard CORS, Blob access and workflow mapping were observed against deployed endpoints. This does not certify an exact-origin CORS policy.

The existing service factory integrates the adapter into all UI calls. No new framework or backend server is introduced.
