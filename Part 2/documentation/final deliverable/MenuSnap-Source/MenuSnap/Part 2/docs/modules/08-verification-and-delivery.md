# Module 08: verification and delivery

Status: technical work complete for the disclosed coursework prototype, 15 December 2026.

Technical delivery is deployed and documented. GitHub CI validates source/backend JSON, passes 30 unit tests, builds a safe mock artifact and deploys a separate private Azure frontend package. The verified code run is 49596112218. Azure Monitor rule and real metrics were exported; five Word guides and README provide handover instructions. Student video/submission is separate and remains to be performed.

## Verification and limits

Evidence is retained under `evidence/verified/` and described in the Word testing guide. UI evidence, machine tests, management snapshots and reviewed-only paths are distinguished. Live configuration/private packages remain ignored by Git.

The Staff demo is unauthenticated, callback URLs are browser-visible and CORS is wildcard. No exact-origin restriction, production identity, ETag concurrency control, forced 429, outage recovery or multi-page stress result is claimed. The implemented compensation is not an atomic cross-service transaction. An enabled metric rule is not proof of email/SMS delivery or a fired alert instance.

## Current source and handover

See the final workflow JSON, `scripts/verify-live.mjs`, `.github/workflows/menusnap.yml`, the five Word handover guides and their Markdown sources. Actual resource settings include Free Tier true, manual 400 RU/s, account cap 1000 RU/s, /restaurantId, HTTPS/TLS 1.2 and seven-day soft delete. Cost/credit review remains an operating responsibility.
