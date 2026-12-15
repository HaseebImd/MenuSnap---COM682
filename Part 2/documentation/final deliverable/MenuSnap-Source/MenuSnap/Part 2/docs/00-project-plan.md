# MenuSnap: complete CW2 project plan

## Status and authority

Technical implementation, Azure integration, CI/CD and handover documentation are complete for the disclosed prototype, verified 15 December 2026. All five final workflows match Azure; 34 live API checks, 30 unit tests and actual public UI CRUD passed. Monitoring configuration/metrics and resource settings were read from Azure. Student recording/submission remains separate. See the module index, current handover guides and limitations for the authoritative final status; the remaining plan sections preserve design history.

Source: `../../Part 1/MenuSnap_CW1_improved.pptx`, including its wireframe, schema and architecture. The user has authorised a modern visual interpretation and a module-by-module development workflow.

The CW2 brief and marking rubric were received and reviewed on 19 November 2026; see [requirements review](coursework-requirements.md). Lab 1 and a security lecture were also received; CW1 feedback and Lab 6 remain missing. The deck's “Labs 1–6 only” restriction describes CW1; whether CW2 has the same restriction is unconfirmed. Validate assessment requirements before cloud provisioning and final submission decisions. Do not invent coursework requirements.

## Product and boundaries

MenuSnap helps independent restaurants publish photographs of dishes, drinks and menu pages. Diners browse a restaurant gallery on mobile or desktop. Restaurant staff manage photo records.

The core product includes gallery browsing, search, category filters, photo details, uploads, metadata editing and deletion. It also includes loading, empty, validation, failure and success states.

Ordering, payments, reservations, ratings, subscriptions, AI features and a separate administrator portal are outside the initial scope. Additions require a deliberate scope decision.

## Visual direction

Create a contemporary food gallery with generous spacing, strong typography and photography as the main content. Use warm ivory surfaces, charcoal text and a burnt-orange accent. Use rounded cards, restrained shadows and clear controls. Exact colour tokens must pass contrast checks during Module 02.

The public experience has a compact brand header, restaurant identity panel, search and category controls, a responsive photo grid and an image detail view. A restrained restaurant banner introduces the gallery without pushing food far below the first screen.

The staff experience adds a management toolbar, upload panel, card actions and edit/delete dialogs. A large upload/edit panel can sit alongside the gallery on wide screens and become a full-width dialog on mobile. Keep the main gallery recognisable in both views.

Use short hover transitions, filter feedback, dialog entry/exit and skeleton loading where they explain state. Respect reduced-motion preferences, touch interaction and keyboard navigation. Avoid autoplay carousels, distracting motion and dependence on hover to reveal essential actions.

CW1 slide 4 supplies the functional layout; its placeholder styling is a reference, not a required pixel-perfect appearance.

## Technology decisions

| Area | Planned choice | Reason |
| --- | --- | --- |
| Frontend | HTML5, CSS, JavaScript ES modules | Matches CW1 and supports the proposed interactive gallery |
| Layout | CSS Grid and Flexbox | Responsive gallery and management panels |
| Browser API client | `fetch()` behind an adapter | Allows mock data first and Azure integration later |
| Frontend hosting | Azure Storage static website, `$web` | CW1 hosting model |
| Backend | Azure Logic Apps Consumption workflows | CW1 REST/CRUD design |
| Image storage | Azure Blob Storage, `menu-photos` | Image bytes stay outside Cosmos DB |
| Metadata | Azure Cosmos DB, `photos`, partition key `/restaurantId` | CW1 document model |
| API verification | Postman CLI or equivalent HTTP checks | Verify real requests and responses |

No React, Node API server, relational database or additional Azure service is required by this baseline. Local development tooling may use Node without creating a Node production backend. Choose minimal tooling in Module 01 and record the choice.

## Local development and Azure

1. Build and review the frontend locally using clearly identified mock data.
2. Implement and validate the Azure workflows and storage resources.
3. Connect the locally running frontend to the real Azure endpoints.
4. Verify the complete application, then deploy the frontend when requested.

Mock mode is a development convenience. The final cloud demonstration must prove actual persistence, image retrieval and CRUD against Azure.

## Proposed repository structure

```text
Part 2/
  README.md
  docs/
    00-project-plan.md
    modules/
  frontend/
    index.html
    src/
      styles/
      components/
      services/
      data/
    public/
  backend/
    contracts/
    workflows/
    configuration/
  tests/
  evidence/
```

This is a proposed structure. Module 01 creates it and may refine it for the chosen tooling. Keep secrets, generated dependencies and transient screenshots out of version control.

## Data and API decisions

Preserve the CW1 photo fields: `id`, `restaurantId`, `userId`, `userName`, `fileName`, `fileLocator`, `filePath`, `contentType`, `fileSizeKB`, `category`, `dishName`, `caption`, `tags`, `uploadedAt` and `updatedAt`.

Resolve the category mismatch by proposing `category: menu | dish | drink` and a separate optional `dishCategory: starter | main | dessert`. The public tabs map onto these fields. This is a proposed extension, to be confirmed against the lab pattern in Module 05. “All” is a UI filter, never a stored category.

| Operation | Logical route | Expected success |
| --- | --- | --- |
| IUPS: upload | `POST /photos` | 201 and created record |
| RAI: list | `GET /photos?restaurantId=...` | 200 and photo list |
| RSI: detail | `GET /photos/{id}` with restaurant context | 200 and record |
| UAI: update metadata | `PUT /photos/{id}` with restaurant context | 200 and updated record |
| DAI: delete | `DELETE /photos/{id}` with restaurant context | 204 |

These are logical API contracts. Actual Logic App callback URLs may differ; keep that mapping inside the API adapter. Finalise payload encoding, error format, partition context and collection response shape before backend implementation.

Browsing loads small metadata responses from the API and image URLs directly from Blob Storage. Uploads initially pass through Logic Apps as proposed in CW1. Define behaviour for an upload that writes a blob but fails to write metadata, and for deletion where only one resource is removed.

## Identity and security boundary

CW1 defers real sign-in. A local diner/staff view switch may demonstrate the two interfaces, but it must be labelled as a demo and must never be described as authorisation.

Filtering by restaurant ID is query scoping, not proof of permission. Shared signed workflow URLs in a browser are discoverable. CORS is a browser access policy, not an ownership check. Do not put storage account keys or Cosmos credentials in frontend code.

Decide whether CW2 requires authenticated staff and enforced restaurant ownership before exposing write operations publicly. If required, revise the architecture and modules for identity before integration. Otherwise document the prototype limitation and keep management testing controlled. No specific identity service has been approved by the available brief.

Configure browser API access at the actual API endpoint. Determine Blob read access explicitly; a file URL alone does not guarantee that a browser can read it.

## Execution order

| Module | Result |
| --- | --- |
| 01 | Local project scaffolding and frontend/backend separation |
| 02 | Visual system, responsive shell and reusable interactions |
| 03 | Interactive diner gallery using mock data |
| 04 | Staff upload/edit/delete experience using a mock service |
| 05 | Agreed API contracts and Azure workflow specifications |
| 06 | Azure resources and functioning backend CRUD |
| 07 | Frontend connected to the Azure backend |
| 08 | Final verification, deployment preparation and coursework evidence |

Read [the module index](modules/README.md) for status and entry points. Each module ends with validation and a progress update, then waits for the user's instruction to continue.

From Module 03 onward, follow the user's requested [specification-driven workflow](specs/README.md): define observable behaviour and acceptance criteria before coding, implement to the specification, then verify with meaningful automated and browser checks. Record results and limitations against the criteria before marking a module complete.

## Definition of complete

- Diner and staff flows work across mobile and desktop layouts.
- Upload, list, detail, metadata editing and deletion work with Azure persistence.
- Refreshing the page retains successful changes.
- Search and filters have defined semantics and correct empty states.
- Keyboard interaction, visible focus, labels, contrast and reduced motion are checked.
- Invalid files and API failures produce useful recovery actions.
- Security limitations and mock behaviour are accurately disclosed.
- Setup instructions, API contract, resource configuration and verification evidence are recorded without secrets.
- CW2 deliverables and marking criteria are checked when supplied.

## Information still needed

1. CW2 brief/rubric received: add Git CI/CD, useful advanced lab services and a maximum five-minute walkthrough to delivery. Confirm actual Blackboard deadline.
2. Lab 6 and relevant lab materials: expected workflow and request formats.
3. Confirmation of the submitted CW1 version and any tutor feedback.
4. Before Module 06: Azure subscription availability, region, existing resources and spending constraints. Use secure configuration for access; do not request account passwords in chat.
5. Before production integration: required authentication level and whether all restaurants are public galleries.

These gaps do not prevent the initial local frontend modules. Reconcile new instructions with this plan before dependent implementation.
