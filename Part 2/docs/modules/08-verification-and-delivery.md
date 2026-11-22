# Module 08: verification and delivery

Status: In progress — local delivery preparation; live verification pending.

## Goal and dependencies

Produce a verified, reviewable application and supporting coursework material. Requires Module 07 and the actual CW2 brief/rubric for assessment completion.

## Work

- Implement and demonstrate Git-based CI/CD, with an actual successful Azure deployment run.
- Prepare a maximum five-minute walkthrough showing deployed CRUD, Azure resources/endpoints, CI/CD and working advanced features; acknowledge AI contributions as required by the brief.

- Run focused end-to-end checks of the public and staff journeys using real Azure data.
- Review phone, tablet and desktop rendering, long content, empty states, slow images and error states.
- Check keyboard access, dialog focus, labels, image descriptions, contrast and reduced motion.
- Verify supported upload types and limits, API failures, repeated actions and cross-restaurant query scoping.
- Check workflow/configuration exports for secrets and document the real security limitations.
- Prepare Azure Storage static website configuration, upload instructions and the final frontend artefact.
- When the user requests deployment, publish to `$web`, configure the production origin at the relevant API endpoints and verify the deployed URL. Do not assume requesting planning authorised deployment.
- Record evidence of real CRUD, metadata persistence and blob storage outcomes without exposing credentials or personal data.
- Update setup, architecture, API and operating instructions to reflect the actual implementation.
- Map the delivered features and evidence to the supplied marking rubric. Record any required report/video/submission packaging from that brief.

## Completion checks

- Core browsing and management flows pass against Azure, including persistence after refresh.
- Visual and accessibility checks have recorded results and material defects are resolved.
- Deployment is either verified at its real URL or explicitly recorded as pending user instruction.
- Evidence distinguishes implemented features, prototype limitations and future work.
- Setup documentation can be followed without guessing missing commands or configuration names.
- Coursework completeness is verified against the actual brief; it is not inferred from CW1's checklist.

## Boundary

Do not claim production-grade identity, performance testing or marking compliance without evidence. Do not manufacture screenshots or results.

## Progress notes

- Changed paths: frontend packager, packaging tests, GitHub CI artifact workflow, delivery instructions and video outline. No deployed URL.
- Validation: 30/30 unit tests; syntax/config checks; package generation; 7/7 staff browser checks; injected Azure-mode wording check passed. Hosted CI/CD and live Azure checks have not run. Two agents owned UI copy and packaging/CI; parent reviewed the changes.
- Open issues: CW2 brief received; Azure access, real workflows, monitoring, live integration and deployment evidence remain pending.
- Next module: None; report remaining limitations and delivery status.
