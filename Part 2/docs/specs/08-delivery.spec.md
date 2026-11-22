# Module 08: local delivery preparation specification

Status: In progress; live Azure evidence remains pending.

Defined before local packaging implementation. CW2 requires Git-based CI/CD, deployed CRUD and a maximum five-minute demonstration (see coursework-requirements.md).

- D01: A dependency-free packaging command creates a static frontend artifact with safe example configuration by default; it excludes the developer runtime config and accepts explicit validated config when needed.
- D02: Packaging is testable in isolated temporary folders; supplied browser configuration is never printed in command output.
- D03: GitHub CI runs syntax/config checks and unit tests and produces the frontend artifact. Actual repository push/run and Azure CD remain pending authenticated services and deployment configuration.
- D04: Azure mode never describes real writes as session-only; staff demo remains clearly unauthenticated. Mock wording and behavior remain accurate.
- D05: Record outstanding Azure workflow implementation, monitoring, persistence/CORS/image checks and deployment evidence in the change register. Local test results do not satisfy live completion.
- D06: Record a concise five-minute video outline and rubric mapping without fabricated evidence.

Multiple agents implement UI wording and packaging/CI independently; parent checks their outputs and verification results. Keep the core CW1 architecture and avoid extra dependencies.
