# Azure prerequisites for Module 06

This checklist is for planning only. There is no Azure connection or resource configuration in this workspace yet.

Before live provisioning, make these decisions available through the approved local Azure setup:

- Lab 6 upload sample/payload/limits (to review and refine the provisional multipart request and 8 MiB cap).
- Use CW1's Storage, Cosmos DB and Logic Apps Consumption design as the working baseline; review CW2 for any changed service/security requirement when available.
- Which subscription to use, a region, the permitted development budget, and any existing resource group/resources to reuse.
- Who can deploy and manage the needed resources, through an Azure CLI login or Portal session.
- The local frontend origin and eventual static website origin for CORS.
- Whether restaurant photos are publicly readable or need a different browser-access arrangement.

Do not send passwords, client secrets, Cosmos keys, Storage keys or signed Logic App callback URLs in chat or commit them. Actual workflow URLs belong in ignored local config/approved secret storage. The repository's `config.example.json` stays blank.

Current local environment check: `az` and `func` are not installed, and no Azure resources, endpoints or workflow exports are present. Postman CLI is available for later request verification. This confirms local tooling state only; it does not determine whether an Azure subscription exists in the Portal.
