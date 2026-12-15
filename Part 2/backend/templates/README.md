# Cosmos account template

`cosmos-account.json` describes the NoSQL account baseline: Italy North by default, one region, Free Tier requested, TLS 1.2 and a maximum total provisioned throughput of 1000 RU/s. It does not create the database/container or another service.

The current account already exists and is live-verified in Italy North. Do not redeploy this account-creation template as a normal website/workflow update. Review resource state, regional access, eligibility and the intended subscription before any reconstruction. The earlier Norway East attempt failed regional capacity and was removed.

The current database/container is menusnap/photos, with /restaurantId and manual 400 RU/s. Those values were subsequently read from Azure. The account cap does not limit Storage, Logic Apps, monitoring or every other cost.

Schema reference: https://learn.microsoft.com/en-us/azure/templates/microsoft.documentdb/2024-05-15/databaseaccounts
