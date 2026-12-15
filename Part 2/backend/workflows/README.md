# Final Logic App definitions

The five `menusnap-*.json` files are sanitized exports/source for the deployed Consumption workflows, contentVersion 1.1.0.0. The final Azure export at 17:02 UTC on 15 December 2026 matched all five repository definitions. They contain managed connection resource references, not account keys or signed callback URLs.

IUPS uploads, RAI lists, RSI retrieves, UAI edits metadata, and DAI deletes. Use the matching existing resources and preserve the Request trigger name. From Part 2, run `python3 backend/scripts/prepare-workflow-update.py`, upload its generated private updater to authorized Cloud Shell, and run it there. The updater uses PUT, preserves writable settings/connections and attempts rollback after failure. Re-run authorized live checks after an update.

The GitHub pipeline validates these definitions but deploys only frontend files. Workflow updates remain Cloud Shell managed. The [workflow design](workflow-design.md) is planning history; the final JSON and Word API/deployment guides describe implemented behavior. Failure compensation and pagination are bounded prototype features; fault injection, real throttling and forced multi-page continuation were not live-certified.
