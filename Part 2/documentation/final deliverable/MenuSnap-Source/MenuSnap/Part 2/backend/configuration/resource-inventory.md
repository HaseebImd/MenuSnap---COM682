# Verified Azure resource inventory

Snapshot: 15 December 2026 at 17:02:17 UTC, collected through authorized Cloud Shell without keys. Sanitized facts are retained in `evidence/verified/`.

| Component | Verified configuration |
| --- | --- |
| Subscription | Azure for Students |
| Resource group | rg-menusnap-cw2 |
| Application region | Italy North |
| Storage account | menusnapcw2hamza01 |
| Static website | https://menusnapcw2hamza01.z38.web.core.windows.net/ ; index.html served from $web |
| Image container | menu-photos; Blob-level anonymous read |
| Cosmos account | menusnap-cosmos-hamza01; Free Tier true; totalThroughputLimit 1000 RU/s |
| Database/container | menusnap/photos; /restaurantId Hash partition v2; manual 400 RU/s |
| Logic Apps | menusnap-iups, menusnap-rai, menusnap-rsi, menusnap-uai, menusnap-dai; Consumption; definitions 1.1.0.0 |
| Connector resources | azureblob, documentdb |
| Azure Monitor | menusnap-upload-failures; global metric alert; enabled; RunsFailed > 0 over five minutes, checked each minute; severity 2 |

Storage requires HTTPS and TLS 1.2. Public networking and account-level anonymous Blob access are enabled. Blob and container soft delete both retain seven days; permanent Blob delete is disabled. The exported versioning value was null, so no fresh enabled/disabled claim is made.

Monitor snapshot: RunsSucceeded 21 and RunsFailed 9 over the recorded 24-hour period. Historical troubleshooting and negative requests contribute to this history; individual failed runs were not all classified. No email/SMS action group is configured, and an actual fired notification is not certified.

Earlier Norway East resources and the z1 website endpoint were removed during cleanup. They are historical and must not be used as current targets. Do not recreate accounts or change policies as a routine application update. Free Tier and a throughput cap do not cap all project costs.
