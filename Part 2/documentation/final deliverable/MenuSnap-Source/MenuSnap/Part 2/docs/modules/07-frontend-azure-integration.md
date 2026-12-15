# Module 07: frontend and Azure integration

Status: technical work complete for the disclosed coursework prototype, 15 December 2026.

The frontend uses real signed workflow mappings in Azure mode, never falls back to mock data, and persists successful writes in Azure. Actual public UI file-picker upload, form editing, reload persistence and deletion passed. JPEG and PNG API uploads and public Blob retrieval passed. Mobile layout at 390 by 844 had no horizontal overflow; keyboard activation of gallery/staff controls worked.

## Verification and limits

Evidence is retained under `evidence/verified/` and described in the Word testing guide. UI evidence, machine tests, management snapshots and reviewed-only paths are distinguished. Live configuration/private packages remain ignored by Git.

The Staff demo is unauthenticated, callback URLs are browser-visible and CORS is wildcard. No exact-origin restriction, production identity, ETag concurrency control, forced 429, outage recovery or multi-page stress result is claimed. The implemented compensation is not an atomic cross-service transaction. An enabled metric rule is not proof of email/SMS delivery or a fired alert instance.

## Current source and handover

See the final workflow JSON, `scripts/verify-live.mjs`, `.github/workflows/menusnap.yml`, the five Word handover guides and their Markdown sources. Actual resource settings include Free Tier true, manual 400 RU/s, account cap 1000 RU/s, /restaurantId, HTTPS/TLS 1.2 and seven-day soft delete. Cost/credit review remains an operating responsibility.
