# Module index and progress

Current phase: Modules 01–05 complete. Module 06 is in progress on the CW1 baseline with provisional multipart IUPS and an 8 MiB cap; Azure access is needed for live backend work.

| Order | Module | Status | Dependency |
| --- | --- | --- | --- |
| 01 | [Project setup](01-project-setup.md) | Complete | Project plan |
| 02 | [Design system and application shell](02-design-system-and-shell.md) | Complete | 01 |
| 03 | [Diner gallery](03-diner-gallery.md) | Complete | 02 |
| 04 | [Staff photo management](04-staff-photo-management.md) | Complete | 03 |
| 05 | [API contracts and workflow design](05-api-contracts-and-workflow-design.md) | Complete | 04; revisit provisional upload details through the change register |
| 06 | [Azure backend](06-azure-backend.md) | In progress | CW1-aligned draft; Azure access needed for implementation; Lab 6 needed to finish IUPS |
| 07 | [Frontend and Azure integration](07-frontend-azure-integration.md) | In progress | Offline adapter coding; live checks depend on 06 |
| 08 | [Verification and delivery](08-verification-and-delivery.md) | In progress | Local package/CI prepared; live Azure evidence pending |

## Execution rules

Read `../00-project-plan.md` and the selected module. Check the current files before making changes. Implement only the requested module and necessary supporting corrections.

Review [`../change-register.md`](../change-register.md) at module start and update it when an assumption is confirmed or changed.

Use statuses `Not started`, `In progress`, `Blocked` and `Complete`. Record an actual dependency gap when blocked; continue independent work within the requested module where possible. Never claim cloud integration based on a mock response.

On completion, update this table and the module's progress notes with changed paths, checks performed, results, open issues and the next module. Report a concise handoff and wait for the user's next instruction.

## Planning validation

- All eight module guides exist and link from this index.
- Each guide defines dependencies, work, completion checks and a progress section.
- Local scaffolding, the visual shell, session-only staff CRUD and Module 05 API/workflow contract are complete. Module 06 has a specification and readiness plan; cloud provisioning and live tests remain pending.
