# Module 04: staff photo management specification

Written before implementation. Scope: local mock CRUD, preserving the CW1 Azure architecture.

| ID | Acceptance criterion |
| --- | --- |
| S01 | Diner view has no edit/delete actions; staff demo explicitly states it is not authentication. |
| S02 | Upload accepts a decodable JPEG/PNG, up to 8 MiB (configurable prototype limit), with required name and valid category. Reject empty, corrupt, unsupported or oversized files. |
| S03 | Picker and drag/drop share validation. Show image preview, labelled fields, inline errors and pending state. |
| S04 | Upload creates metadata and an image in the mock service; refresh the gallery and maintain filter/search consistency. |
| S05 | Edit prepopulates current metadata. Save updates only editable fields; cancel changes nothing. |
| S06 | Delete confirmation identifies the photo; cancel preserves it, successful confirmation removes only that record. |
| S07 | Failed writes preserve data and form values, show a recoverable error, and allow retry. Duplicate submission is blocked. |
| S08 | Closing pending forms aborts writes before commit. Release preview URLs on replacement/close, and uploaded URLs on deletion/disposal. |
| S09 | All operations are restaurant scoped. Reject invalid metadata; preserve immutable ID, location and upload timestamps. |
| S10 | Keyboard focus, Escape, mobile layout and reduced motion retain the shared dialog behaviour. |
| S11 | Changes survive gallery refresh during this page session, but reset on page reload. No Azure persistence or real authorisation is claimed. |

## Verification

Node tests cover validation, CRUD, immutable fields, scope, failures and aborts. Browser checks exercise real file decoding, upload preview, create/edit/delete, duplicate submissions, failure recovery and cancellation. Re-run gallery regressions. Record limitations honestly.
