# Optional screenshots to strengthen visual evidence

The documents are complete using verified exports, test reports, successful CI/CD links and an existing mobile capture. These additional real captures would be useful illustrations and can be added later:

| Capture | Where to open | What to show |
| --- | --- | --- |
| Resource group overview | Azure Portal → Resource groups → rg-menusnap-cw2 | Resource names and types for Storage, Cosmos, five Logic Apps and monitoring |
| Cosmos example photo | menusnap-cosmos-hamza01 → Data Explorer → menusnap → photos → Items | A disposable sample record showing metadata and restaurantId; no credentials |
| Monitor metrics | menusnap-iups → Metrics | RunsSucceeded and RunsFailed with a visible time range |
| Alert rule | Azure Monitor → Alerts → Alert rules → menusnap-upload-failures | Enabled state and RunsFailed threshold/window |

A successful GitHub run is already linked and retained as machine evidence; an optional screenshot may show both jobs green and the Verify deployed website step.

Hide or crop account keys, connection strings, callback signatures and unrelated personal information. Prefer disposable photo records. A screenshot is an illustration, not a replacement for live persistence or deletion checks. Do not modify historical failure counts to make charts appear clean. No screenshot of a fired alert is required unless one actually exists; no email/SMS delivery was configured.
