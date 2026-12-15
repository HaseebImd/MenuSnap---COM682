# Module 03 specification: diner gallery

State: Approved for implementation by the user's Module 03 instruction. Acceptance results are recorded in the module guide; this specification defines expected behaviour before implementation.

## Scope

Turn the Module 02 shell into a working, read-only gallery in mock mode. Preserve HTML/CSS/JavaScript and the planned Azure architecture. No write operations, login, ordering or cloud persistence are implemented here.

Use local, attributed sample photos for a fictional Spice Garden (`rest-demo`). Include at least one starter, main, dessert, drink and menu page. Demo labels remain visible. Sample captions/tags are illustrative, not verified dietary or allergen information.

## Behaviour and acceptance criteria

| ID | Given / when | Required result |
| --- | --- | --- |
| G01 | Default demo restaurant loads | Service returns only that restaurant's records; real count and responsive cards replace placeholders |
| G02 | Select All/Menu/Starters/Mains/Desserts/Drinks | All shows all records; Menu maps to `category=menu`, Drinks to `drink`, others to `dish` plus `dishCategory=starter/main/dessert` |
| G03 | Search by dish name, caption or tag | Case-insensitive substring match; trim and collapse whitespace; all query words must match the combined searchable text |
| G04 | Combine search and category | Both conditions apply; category changes preserve the query; clear search preserves category; Clear filters resets both |
| G05 | No matching records / restaurant has no records | Distinct no-results / empty-gallery message; no-results offers Clear filters |
| G06 | Open card using pointer, Enter or Space | Correct detail is retrieved through `getPhoto`; modal has a readable title, full image, caption, category, tags and attribution when available |
| G07 | View menu page | Detail image uses containment; menu text is available without thumbnail cropping; opening the local full-size image is available |
| G08 | List or detail is pending / fails | Real pending state, then correct data or recoverable error; Retry repeats the failed read, preserving filters; no fake success or silent fallback |
| G09 | Image cannot load | Stable card geometry, useful labelled fallback; card metadata and details remain accessible |
| G10 | A read is superseded, aborted or dialog closes | Late results cannot replace current state or reopen a closed dialog; abort is not shown as a failure |
| G11 | Record contains markup-like text / unsafe URL | Render text literally; accept local/HTTPS image URLs only; reject script/data/insecure remote HTTP URLs and credentials in URLs; source links are also validated |
| G12 | Phone/tablet/desktop / long text | No horizontal overflow; one/two/three card columns; keyboard focus visible; touch controls reachable; long text wraps |
| G13 | Close detail / reduced motion enabled | Return focus to card; modal focus is contained; reduced motion removes unnecessary animation |
| G14 | Mock mode / unsupported restaurant ID | No Azure or remote image calls; unknown restaurant yields a truthful unavailable state rather than incorrectly branding another restaurant |
| G15 | Staff preview selected | Module 02 upload panel remains explicitly a non-saving preview; no CRUD methods become active |

## Interfaces and state

Use `listPhotos({restaurantId, signal})` and `getPhoto({restaurantId, id, signal})`. List fetches a small restaurant metadata collection once; local category/search changes filter that collection. This avoids pretending a local search is an Azure request. The later Azure adapter implements the same read operations.

Photo records retain CW1 fields and add the proposed `dishCategory`, descriptive `altText` and optional attribution metadata for the demo. `category` remains `menu | dish | drink`; “All” is never stored. Final backend schema is agreed in Module 05.

List state: `loading → ready | error`. Ready may contain records, no records or no matches. Detail state: `loading → ready | error → closed`. A request generation and AbortSignal prevent stale state updates. Detail cleanup must release its listeners and DOM without stealing focus from a newer dialog.

The default restaurant comes from configuration. `?restaurant=rest-demo` can explicitly select it. Only known demo identities are branded as Spice Garden; unknown IDs receive an unavailable message. Do not call this tenant authorisation.

## Test strategy

1. Node's built-in test runner verifies category mapping, combined search, whitespace/case handling, URL policy, restaurant isolation, cloned mock records, detail 404 behaviour, failure recovery and abort handling.
2. Browser acceptance checks use a real local server and actual DOM. Verify initial load, filtering, empty state, reset, detail open/close, focus, menu containment and preview boundaries.
3. Inject a test service into the gallery controller to verify loading, list/detail failure and retry, aborted/stale responses, literal text and broken-image fallback without exposing diagnostic switches in the public app.
4. Inspect rendered phone, tablet and desktop layouts and full-size details. Check no external resource requests in mock mode. Record results against G01–G15.

## Completion gate

Required automated tests pass, browser checks are recorded, sample asset provenance is documented, and material UI defects are fixed. Update the module guide and index, then stop before Module 04.
