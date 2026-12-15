# Azure backend

The deployed backend uses five Azure Logic Apps Consumption workflows, Blob Storage and Cosmos DB. There is no local API server.

- [Final workflow definitions](workflows/): sanitized source matching deployed version 1.1.0.0.
- [API contract](contracts/photo-api.md) and [Postman collection](contracts/photo-api.postman_collection.json).
- [Resource inventory](configuration/resource-inventory.md) and [deployment guide](configuration/delivery.md).
- `scripts/prepare-workflow-update.py`: validates and packages an existing-resource Cloud Shell updater.
- `scripts/finish-azure.py`: reads current settings, exports sanitized definitions and maintains the named Monitor rule.

The final verification passed 34 live API checks, with real Blob/metadata cleanup, and actual public UI CRUD. Runtime callback URLs and account credentials remain outside Git. Shared callback URLs are browser-discoverable in this intentionally unauthenticated coursework prototype. See the Word handover guides under `../documentation/` for limits and operating instructions.
