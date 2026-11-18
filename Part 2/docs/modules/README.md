# Module index and progress

Current phase: Module 03 complete and verified against its specification. Awaiting instruction to begin Module 04.

| Order | Module | Status | Dependency |
| --- | --- | --- | --- |
| 01 | [Project setup](01-project-setup.md) | Complete | Project plan |
| 02 | [Design system and application shell](02-design-system-and-shell.md) | Complete | 01 |
| 03 | [Diner gallery](03-diner-gallery.md) | Complete | 02 |
| 04 | [Staff photo management](04-staff-photo-management.md) | Not started | 03 |
| 05 | [API contracts and workflow design](05-api-contracts-and-workflow-design.md) | Not started | 04 |
| 06 | [Azure backend](06-azure-backend.md) | Not started | 05 and Azure prerequisites |
| 07 | [Frontend and Azure integration](07-frontend-azure-integration.md) | Not started | 06 |
| 08 | [Verification and delivery](08-verification-and-delivery.md) | Not started | 07 and CW2 requirements |

## Execution rules

Read `../00-project-plan.md` and the selected module. Check the current files before making changes. Implement only the requested module and necessary supporting corrections.

Use statuses `Not started`, `In progress`, `Blocked` and `Complete`. Record an actual dependency gap when blocked; continue independent work within the requested module where possible. Never claim cloud integration based on a mock response.

On completion, update this table and the module's progress notes with changed paths, checks performed, results, open issues and the next module. Report a concise handoff and wait for the user's next instruction.

## Planning validation

- All eight module guides exist and link from this index.
- Each guide defines dependencies, work, completion checks and a progress section.
- Local scaffolding, the visual shell and the read-only sample gallery are complete. CRUD and cloud provisioning remain pending.
