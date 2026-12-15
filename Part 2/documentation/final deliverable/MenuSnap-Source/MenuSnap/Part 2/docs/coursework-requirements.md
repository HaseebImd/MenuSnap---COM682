# Coursework requirements review

Reviewed 19 November 2026 against the newly supplied Part 1 files. This supersedes earlier notes saying that the CW2 brief/rubric is missing.

## Controlling assessment evidence

Source: `Part 1/COM682_-_Coursework_Description_and_Assessment_Criteria_-_ZT V3.pdf`, PDF pages 3–5 and 8.

CW2 implements, deploys and tests the CW1 solution using Microsoft Azure and technologies taught in the practical exercises. The brief names binary Blob storage, a cloud NoSQL metadata database, Logic Apps CRUD endpoints, Git-based CI/CD, and advanced lab services such as monitoring/Application Insights (pages 3–4).

The existing MenuSnap HTML/CSS/JavaScript + Storage + Cosmos + Logic Apps architecture remains suitable. The generic reference to functions in the demonstration list does not establish a requirement to add Azure Functions to this particular CW1 design. The brief does not explicitly require customer ordering, cart, payment, signup or user login. Keep the CW1 access-control limitation visible; the security lecture does not independently impose new product features.

## Rubric and delivery

| CW2 criterion | Weight | Evidence needed |
| --- | --- | --- |
| Implementation | 35% | Working end-to-end CRUD with deployed frontend/backend |
| Use of Azure resources | 35% | Correctly configured and integrated resources shown in Azure |
| Advanced features | 20% | Working useful advanced cloud features demonstrated; extra UI buttons do not establish this |
| Video quality/presentation | 10% | Clear, organized walkthrough within five minutes |

Page 4 requests a maximum five-minute video of the developed, tested and deployed application, the used Azure resources and CRUD endpoint URIs, CI/CD, and working advanced features (or an explicit statement if absent). It asks for the student on camera if possible and prefers Panopto. Do not present CW1 slides as the walkthrough. Page 5 includes an AI-contribution acknowledgement declaration. The brief gives a recommended Week 13 submission point rather than an exact calendar deadline; check Blackboard for the actual deadline.

## Changes to the existing module plan

- Module 06: add useful lab-compatible monitoring to the implementation plan; choose the smallest suitable feature after receiving the relevant monitoring lab. Capture actual working evidence rather than claiming diagnostics from local tests.
- Module 08: implement Git-based CI/CD for static frontend delivery, verify a real deployment run, and prepare a timed five-minute video/evidence plan. A Git repository alone is not proof of CI/CD.
- Preserve the core CW1 service choices. Do not add ordering or signup because those appear in generic teaching examples.
- Keep the provisional multipart/8 MiB upload values until Lab 6 supplies the actual practiced pattern.

## Other supplied material

`Security Methodologies.pdf` is Lecture 8 material on STRIDE, DREAD and OSSTMM. Use it to explain and assess relevant threats and repeatable checks (shared callback URLs, server validation, upload limits, permissions, logging). It is not a Lab 6 upload guide or a MenuSnap feature specification.

`Practical Lab-01_Azure Account Creation 2025.html` contains substantive Lab 1 material: Azure student account setup, IAM concepts, resource/cost awareness and pricing exercises. It is not Lab 6 and does not grant an authenticated Azure subscription/session. Its historic credit/pricing statements have not been verified as current offers.

## Still needed

Lab 6 upload instructions/sample workflow, relevant CI/CD and advanced monitoring lab materials, actual Blackboard deadline/tutor feedback, and secure access to a development Azure subscription with region/budget/resource details. These refine implementation and enable live validation; continue local coding under recorded assumptions meanwhile.
