# Module 04: staff photo management

Status: Not started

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

- Changed paths: Pending.
- Validation and results: Pending.
- Open issues: Final upload limits and authentication requirements await backend planning.
- Next module: 05, API contracts and workflow design.
