# Verified coursework evidence

Selected sanitized machine evidence is committed under [verified](verified/):

- live-regression.json: 34 passed live API checks, zero unresolved cleanup.
- ui-acceptance.json: actual public UI CRUD/persistence, mobile layout and keyboard activation.
- ci-cd.json: successful code CI/CD run 49596112218, commit 4314b4d.
- resource-settings.json: current Cosmos and Storage values read from Azure.
- verification-summary.json: monitoring snapshot and workflow names.
- monitoring-rule.json: enabled upload failure metric rule, no notification action group.
- workflow-comparison.json: final deployed/source equality for all five definitions.

The mobile image is delivered at documentation/assets/mobile-gallery-390.png and embedded in the Word testing guide. The architecture diagram is code-generated and labelled as a diagram, not a portal screenshot. Raw captures, render intermediates and private configuration stay ignored under local/ or backend/configuration/private/.

See [optional screenshots](screenshot-requests.md) and the Word testing guide for verification scope. Do not treat code-reviewed recovery, throttling, continuation or concurrency paths as live-tested. Historical failed-run counts include troubleshooting/negative requests and were not individually classified. No email/SMS or fired alert instance is claimed.

The supplied CW2 brief requests the student's own maximum-five-minute recording; the existing video outline remains planning guidance, not a completed recording.
