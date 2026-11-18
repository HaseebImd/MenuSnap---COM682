# Azure backend workspace

The planned backend is Azure Logic Apps Consumption with Blob Storage and Cosmos DB. There is no local API server in Module 01.

- `contracts/photo-api.md`: CW1/frontend-aligned contract with provisional multipart upload and 8 MiB cap; Lab 6/CW2 may refine them. A no-secret Postman collection is ready for later API smoke tests.
- `workflows/workflow-design.md`: proposed five-workflow sequences and recoverable failure behavior; implementation belongs to Module 06.
- `configuration/api-endpoints.md`: callback URL handling, CORS and credential boundaries; no real endpoints are configured.
- `configuration/azure-prerequisites.md`: required non-secret decisions and current local Azure tooling state before Module 06.
- `configuration/`: deployment/configuration guidance and safe examples.

Frontend components call the adapter in `frontend/src/services/`, not these files directly. Keep the provisional upload shape isolated so it can be revised after Lab 6/CW2 review.
