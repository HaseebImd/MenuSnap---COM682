# MenuSnap testing and monitoring evidence

Verification date: 15 December 2026. This report describes the deployed coursework prototype and the evidence available at handover. It distinguishes tests that ran against Azure from local tests, configuration checks and code paths that have not been fault-injected.

The public site is https://menusnapcw2hamza01.z38.web.core.windows.net/. The final backend definitions use content version 1.1.0.0. All five definitions exported from Azure matched the repository definitions in the final comparison.

## Verification summary

| Evidence category | Observed result | Evidence location |
|---|---|---|
| Local unit tests | 30 passed, zero failed | GitHub Actions frontend job and unit test sources |
| JavaScript syntax/config checks | 21 JavaScript files checked; example config valid | Successful CI check step |
| Deployed API regression | 34 passed; zero unresolved test cleanup | Part 2/evidence/verified/live-regression.json |
| Public browser acceptance | Actual upload, edit, reload and delete passed | Part 2/evidence/verified/ui-acceptance.json |
| Mobile and keyboard | 390 × 844 layout without horizontal overflow; keyboard controls worked | UI acceptance JSON and captured mobile image |
| Git CI/CD | Frontend checks and Azure deployment succeeded | Part 2/evidence/verified/ci-cd.json |
| Azure configuration | Resource settings read from Azure; final workflow definitions matched source | Resource settings and workflow comparison JSON |
| Monitoring | Enabled alert rule and actual success/failure metrics retrieved | Monitoring rule and verification summary JSON |

The checked CI run is [MenuSnap run 49596112218](https://github.com/HaseebImd/MenuSnap---COM682/actions/runs/49596112218), for commit 4314b4d5fc638d8fa1c807dd412558aa7007affe. Repository access is required to open this private-repository link. Both jobs succeeded. CI validates backend definition structure, but the deployment job publishes only the static frontend; Logic Apps were updated separately through Cloud Shell.

## Live API regression

The regression script made real HTTPS requests to the five deployed Logic Apps. It created fixtures in a unique restaurant context, exercised the backend directly rather than relying on browser validation, and removed its own records and images. It did not modify user records. The final run completed at 16:56:29 UTC with 34 of 34 checks passed and zero unresolved cleanup.

| Behaviour tested | Observed response or outcome |
|---|---|
| Missing or blank restaurant context | List rejected it with HTTP 400; detail, update and delete rejected missing context |
| Unsafe upload restaurant path | HTTP 400 |
| Missing record | Detail, update and delete returned HTTP 404 |
| Malformed metadata or blank photo name | Upload returned HTTP 400 |
| Empty, unsupported or disguised image | Upload returned HTTP 415 |
| Image larger than 8 MiB | Upload returned HTTP 413 |
| JPEG upload | HTTP 201 and raw photo record; public Blob bytes matched the fixture |
| PNG upload | HTTP 201, image/png metadata and matching Blob bytes; deletion succeeded |
| List and detail after upload | Persisted photo returned under the correct restaurant |
| Different restaurant partition | Detail, update and delete returned HTTP 404 for the fixture’s ID |
| Invalid edit | Whitespace-only name, dish without a dish category and excessive tags returned HTTP 400 |
| Immutable-field edit attempt | HTTP 200 for the permitted edit; ID, restaurant, file path/URL, uploader, original upload time, MIME type and size preserved |
| Independent read after edit | Updated name persisted |
| Deletion | HTTP 204 without a body; metadata and public Blob URL subsequently returned HTTP 404 |
| Final isolated gallery | Empty array; all disposable fixtures cleaned |

Reproduce these checks from Part 2 with `npm run test:live` after preparing the ignored private Azure configuration. The script uses live endpoints, creates disposable fixtures and sends one oversized test payload. It is an integration check, not a load or stress test. Callback URLs and credentials must not be printed or committed.

## Public browser and mobile acceptance

A separate acceptance flow used the public website and its actual file picker, upload form, edit form and delete confirmation. It uploaded a JPEG, displayed the card, changed the name through the edit form, reloaded the page and observed the persisted change. The Blob image loaded successfully. Deleting through the UI returned the isolated gallery to zero photos. No direct service-adapter mutation was used as a substitute for these form interactions.

At 390 × 844 pixels, the gallery and Staff/Diner interfaces had no horizontal overflow. Keyboard activation worked for the skip-to-gallery link and Staff/Diner toggle. The focus-visible CSS rule was present, but the appearance of the focus ring could not be certified because the background browser did not hold document focus. This is a stated verification limit, not a claimed accessibility audit.

The existing mobile capture is Part 2/documentation/assets/mobile-gallery-390.png. It can be included as a labelled layout exhibit; the JSON acceptance record carries the interaction results. A static screenshot alone does not establish persistence or CRUD success.

## Azure configuration verification

The final management snapshot was captured at 17:02:17 UTC. It confirmed the following values, without exporting account keys or callback signatures.

| Resource | Verified settings |
|---|---|
| Cosmos DB account | Free Tier enabled; total provisioned throughput cap 1000 RU/s |
| Cosmos container photos | Manual throughput 400 RU/s; Hash partition key /restaurantId, version 2 |
| Storage account | Minimum TLS 1.2; HTTPS-only transfer; public network access enabled; account-level Blob public access allowed |
| Blob service | Blob and container soft delete enabled for seven days; permanent Blob delete disabled |
| Image container menu-photos | Public access level Blob, allowing public individual-image reads |
| Five Logic Apps | Deployed definitions matched the final repository definitions, all content version 1.1.0.0 |

The versioning field was null in the retrieved settings; this report does not turn that value into a positive claim that versioning was enabled. The throughput cap and Free Tier setting also do not prove that every project service is free or that a budget alert exists.

## Azure Monitor configuration and observations

The enabled rule menusnap-upload-failures monitors the upload workflow, menusnap-iups. Its verified condition is Total RunsFailed greater than zero over a five-minute window, evaluated every minute, with severity 2 and automatic mitigation enabled. The rule has no action group: alerts are available in Azure Monitor, and no email or SMS notification is configured or proven.

The metric names and aggregations are documented in [Microsoft’s Logic Apps metrics reference](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/supported-metrics/microsoft-logic-workflows-metrics). The retrieved 24-hour snapshot contained 21 successful upload runs and nine failed runs. These are historical totals for that period, not the outcome of the final 34-check regression. An earlier multipart restaurant-value conversion defect was observed and fixed, and negative requests were exercised during development. The nine failed runs have not each been individually classified in this report.

The verified monitoring evidence establishes that the rule is enabled and Azure returned real metrics. It does not establish that an alert instance fired, that an operator acknowledged it, or that a notification was delivered. To investigate a future failure, open Azure Monitor and the upload Logic App’s run history, identify the failed action and inspect its safe error details. Avoid capturing signed request URLs or credentials in screenshots.

## Verification boundaries

The final tests establish normal CRUD, persistence, validation and restaurant scoping for the exercised cases. They do not establish production-grade security, unlimited scalability or complete failure recovery.

The following paths were reviewed in source but were not deliberately forced in Azure: Cosmos-save failure and Blob compensation, failed Blob deletion and retry recovery, an already-missing Blob, real quota throttling and HTTP 429, and a multi-page continuation sequence. Bounded pagination and error mappings exist in the code; a one-page successful list is not evidence of forced multi-page testing. Concurrent updates and large-scale load were not tested. Compensation across Storage and Cosmos is not an atomic transaction.

## Additional visual evidence to capture

The verified JSON and run links already support the results above. The following optional, sanitized portal captures would improve the visual handover. They have not yet been captured for this documentation set.

| Requested capture | What should be visible |
|---|---|
| Resource group overview | Resource names and types in rg-menusnap-cw2 |
| Cosmos example item | An intentionally disposable photo record, container name and restaurant partition field |
| Azure Monitor metrics and rule | Time range, RunsSucceeded/RunsFailed chart, threshold and enabled rule |
| Successful GitHub Actions run | Both jobs green and the deployment verification step |

Crop or hide account identifiers where unnecessary, and always hide account keys, signed callback query values and unrelated personal information. Do not replace missing captures with fabricated images.
