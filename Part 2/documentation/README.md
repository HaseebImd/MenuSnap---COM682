# Editable Word documentation

For the final PDFs, runnable source ZIP and setup instructions for another computer, open [final deliverable/README.md](final%20deliverable/README.md). The [setup instructions for assistants](final%20deliverable/SETUP-INSTRUCTIONS-FOR-ASSISTANTS.md) explains how Claude or Codex should help run the existing project.

The README/setup guide is [../README.md](../README.md). The five supporting documents are editable Word files, suitable for later PDF export:

1. [Architecture and Azure resources](02-Architecture-and-Azure-Resources.docx)
2. [API documentation](03-API-Documentation.docx)
3. [Deployment and CI/CD](04-Deployment-and-CI-CD.docx)
4. [Testing and monitoring evidence](05-Testing-and-Monitoring-Evidence.docx)
5. [Limitations and handover](06-Limitations-and-Handover.docx)

Markdown sources are retained under [../docs/handover/](../docs/handover/). The architecture diagram and verified mobile capture are included with their source/evidence. Optional [screenshots to capture](../evidence/screenshot-requests.md) can be added later; no missing screenshot is represented as captured evidence.

The documents describe the verified prototype as of 15 December 2026. Core code evidence is linked to commit 4314b4d and its successful CI/CD run. A later documentation push does not erase that code verification. Signed callbacks, credentials, generated private config and live deployment packages are intentionally absent.

To regenerate Word documents, use Python with python-docx and Pillow and run `python3 scripts/build-documents.py` from Part 2. These authoring packages are optional documentation tools, not application/runtime dependencies. Rendering and page inspection are separate quality checks; use an approved Word/LibreOffice environment before delivering revised files.
