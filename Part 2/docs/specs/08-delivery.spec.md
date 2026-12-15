# Module 08: local delivery preparation specification

Status: technical delivery and handover documentation complete, 15 December 2026; student video remains separate. Verified CI/CD run 49596112218 and current Azure evidence supersede historical pending-access statements below.

Defined before local packaging implementation. CW2 requires Git-based CI/CD, deployed CRUD and a maximum five-minute demonstration (see coursework-requirements.md).

- D01: A dependency-free packaging command creates a static frontend artifact with safe example configuration by default; it excludes the developer runtime config and accepts explicit validated config when needed.
- D02: Packaging is testable in isolated temporary folders; supplied browser configuration is never printed in command output.
- D03: GitHub CI runs syntax/config checks and unit tests and produces the frontend artifact. Actual push-triggered checks and static-site deployment passed; Logic Apps remain Cloud Shell managed.
- D04: Azure mode never describes real writes as session-only; staff demo remains clearly unauthenticated. Mock wording and behavior remain accurate.
- D05: Record actual workflow implementation, monitoring, persistence/CORS/image checks and deployment evidence in the change register, distinguishing untested fault paths. Local test results do not satisfy live completion.
- D06: Record a concise five-minute video outline and rubric mapping without fabricated evidence.

Multiple agents implement UI wording and packaging/CI independently; parent checks their outputs and verification results. Keep the core CW1 architecture and avoid extra dependencies.
