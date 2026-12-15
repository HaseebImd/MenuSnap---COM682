# Module 04: staff photo management

Status: Complete

## Goal and dependencies

Complete the local upload/edit/delete experience using the mock service. Requires Module 03.

## Work

- Introduce a clearly labelled demo staff view. Keep its role switch separate from future authentication.
- Build the upload panel with file picker, image preview, dish name, caption, category and optional tags.
- Add drag-and-drop as an enhancement; preserve the normal file picker on all devices.
- Accept supported JPEG/PNG files, verify image decodability and enforce a configurable file-size limit. Record that the final limit depends on the upload contract.
- Provide inline validation, busy state, duplicate-submit prevention and success/error feedback. Display real progress only when it is available.
- Add metadata editing with current values populated and cancel/save handling.
- Add deletion confirmation showing the selected dish/photo. Preserve the record if the mock operation fails.
- Exercise create, update and delete through the mock adapter rather than modifying the rendered DOM as the only source of state.
- Release temporary image preview URLs and handle form reset/close correctly.
- Make mock persistence behaviour explicit, including whether reload resets the data.

## Completion checks

- A valid upload creates a visible record with correct metadata.
- Invalid format, oversized file and unreadable image produce clear messages.
- Editing updates the correct record and keeps search/filter results consistent.
- Cancelled deletion preserves data; confirmed deletion removes only the intended record.
- Simulated API failures leave a recoverable form and accurate gallery state.
- Repeated clicks do not submit duplicate operations.
- Diner mode omits management controls; the demo does not claim secure ownership enforcement.

## Boundary

Do not implement a pretend login or claim that mocked writes have reached Azure.

## Progress notes

- Changed paths: See verification evidence below.
- Validation and results: See S01–S11 trace and test totals below.
- Open issues: Final upload limits and authentication requirements await backend planning.
- Next module: 05, API contracts and workflow design.

## Specification and verification evidence

Specification: [S01–S11](../specs/04-staff-management.spec.md).

- S01: Diner controls omit edit/delete; staff mode displays a no-authentication, session-only label.
- S02–S03: JPEG/PNG validation, 8 MiB prototype cap, decoding, picker/drop and previews implemented. Browser checks exercised corrupt/undecodable PNG, valid PNG, JPEG drop and cancellation.
- S04–S07: Mock create/edit/delete, preserved drafts on errors, confirmation/cancellation and duplicate-submit protection implemented. Failed/aborted writes leave data intact. Gallery refresh preserves active filters.
- S08: Preview URLs are released on replacement, stale decode, failure and close (code reviewed). Unit tests verify deleted/disposed upload URLs leave the trusted registry.
- S09: Restaurant-scoped writes, metadata allowlist and immutable fields are unit tested.
- S10: Mobile panel screenshot visually inspected at 375px, with no horizontal overflow. Actual Escape closed the panel and returned focus to Upload. Existing dialog focus/reduced-motion foundation retained. This is not an exhaustive assistive-technology audit.
- S11: Service state lasts only for the page session. New instances reset to fixtures; no storage or Azure writes.

Results: 21/21 unit tests; 7/7 staff browser checks at 375px and 1440px; 15/15 gallery regression checks; syntax/configuration checks passed for 19 files.

Commands: `npm test`, `npm run check`, `npm run test:browser -- --page <id> --staff`; omit `--staff` for gallery regressions. Generated reports live in ignored `tests/results/`.

Team review: implementation reviewer found no material correctness bugs. Spec/test reviewer flagged JPEG/drop and edit cancellation coverage; those checks were added and passed. Keep the current dependency-free frontend and Azure architecture.

Changed areas: photo manager, validation helper, mock CRUD service, trusted local image URL registry, staff gallery actions, shell integration, styles, tests and specifications. No new framework or production service.

Remaining limits: browser-side checks are prototype validation, not server authorisation. Final upload encoding/limits and real identity remain Module 05/06 decisions pending coursework materials.
