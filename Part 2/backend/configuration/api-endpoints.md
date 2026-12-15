# API endpoint configuration (Module 05)

Frontend config has five logical entries: `upload`, `list`, `detail`, `update`, and `delete`. Each will contain the complete HTTPS callback URL for its corresponding Logic App workflow, including any signed query parameters required by the HTTP trigger.

These URLs grant shared access and are sensitive. Keep actual values in ignored `frontend/public/config.json` for local-only development (the browser can read that file) or a suitable deployment secret/configuration mechanism; never commit actual callback URLs. `config.example.json` must remain blank and safe. Do not place Storage account keys or Cosmos credentials in browser configuration.

Configure CORS on the real API endpoints for the exact development and static-site origins, methods and headers used. CORS permits browser requests; it does not authenticate a staff member. CW1's callback URL is a shared key, not per-user authorization.

All five Consumption workflows now exist in Italy North: menusnap-iups (upload), menusnap-rai (list), menusnap-rsi (detail), menusnap-uai (update), and menusnap-dai (delete). User-observed manual tests confirmed upload 201, populated list/detail, update 200, and delete 204. Browser access, public image display and actual public UI CRUD/persistence passed. Native wildcard CORS remains a disclosed prototype setting.

Private deployment configuration: `backend/configuration/private/azure-config.json` (ignored by Git). All five callback URLs are populated and Azure mode is active locally. Browser adapter CRUD and image display were verified against the real workflows on 15 December 2026. Do not append test restaurantId/id parameters to these base callback values. Activate only after all five are present by copying this file to `frontend/public/config.json`. Package the Azure build explicitly with `npm run package -- --config backend/configuration/private/azure-config.json`; the default package intentionally uses mock mode.
