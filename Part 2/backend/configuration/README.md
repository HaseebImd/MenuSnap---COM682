# Backend configuration — draft guidance

See [API endpoint configuration](api-endpoints.md) for callback URL handling, CORS and credential boundaries. Record actual resource names, region, container names, partition key and connection setup here in Module 06 when implemented.

Keep machine-specific or secret files in the ignored `private/` directory or an appropriate secret store. Never put Storage/Cosmos keys in frontend configuration. All files served from the frontend directory are browser-readable, even when ignored by Git.
