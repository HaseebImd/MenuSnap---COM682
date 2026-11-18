# API endpoint configuration (Module 05)

Frontend config has five logical entries: `upload`, `list`, `detail`, `update`, and `delete`. Each will contain the complete HTTPS callback URL for its corresponding Logic App workflow, including any signed query parameters required by the HTTP trigger.

These URLs grant shared access and are sensitive. Keep actual values in ignored `frontend/public/config.json` for local-only development (the browser can read that file) or a suitable deployment secret/configuration mechanism; never commit actual callback URLs. `config.example.json` must remain blank and safe. Do not place Storage account keys or Cosmos credentials in browser configuration.

Configure CORS on the real API endpoints for the exact development and static-site origins, methods and headers used. CORS permits browser requests; it does not authenticate a staff member. CW1's callback URL is a shared key, not per-user authorization.

Mapping and URL values are not yet live: no Azure resources/workflows exist. Confirm the CW2 authentication requirements before exposing write-enabled endpoints.
