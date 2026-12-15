# Development specifications

For every module, use this workflow for each requested module:

1. Read the project plan, selected module and existing code.
2. Write a specification defining observable behaviour, interfaces, edge cases and numbered acceptance criteria before implementation.
3. Implement the selected module within its scope.
4. Add meaningful automated tests for its behaviour and record browser/visual checks where relevant.
5. Map results to acceptance criteria, correct material failures and update the module's progress before stopping.

Track cross-module provisional decisions in the [change register](../change-register.md) so incoming coursework/Azure details can be applied without searching prior chat.

Specifications can be refined when new evidence resolves a detail, with the reason recorded. Do not weaken acceptance criteria solely to make a failing implementation pass. Additional scope or assessment requirements must be reconciled with the project plan.

| Module | Specification |
| --- | --- |
| 03 | [Diner gallery](03-diner-gallery.spec.md) |
| 05 | [API contracts and workflow design](05-api-contracts.spec.md) — Complete, provisional CW1 baseline |
| 06 | [Azure backend](06-azure-backend.spec.md) |

Modules 01 and 02 have explicitly retrospective specification baselines. Module 04 and every subsequent module require a specification before implementation.

- [Module 01 baseline](01-project-setup.spec.md)
- [Module 02 baseline](02-design-system.spec.md)
- [Module 04 specification](04-staff-management.spec.md)

## Team workflow

Every requested module uses multiple agents for bounded implementation or review work. Keep changes simple and avoid extra frameworks or services without a requirement. Module completion includes reviewing their findings and recording tests.

- [Module 05](05-api-contracts.spec.md)
- [Module 06](06-azure-backend.spec.md)
- [Module 07](07-azure-integration.spec.md)
- [Module 08](08-delivery.spec.md)
