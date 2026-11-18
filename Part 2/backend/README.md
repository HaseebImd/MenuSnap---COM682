# Azure backend workspace

The planned backend is Azure Logic Apps Consumption with Blob Storage and Cosmos DB. There is no local API server in Module 01.

- `contracts/`: request/response contracts, to be agreed in Module 05.
- `workflows/`: sanitised Logic App workflow definitions, implemented in Module 06.
- `configuration/`: deployment/configuration guidance and safe examples.

Frontend components call the adapter in `frontend/src/services/`, not these files directly. Do not invent request encoding before reviewing Lab 6 and the CW2 requirements.
