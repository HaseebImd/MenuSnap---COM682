# Module 03: interactive diner gallery

Status: Complete

Specification: [Diner gallery acceptance criteria](../specs/03-diner-gallery.spec.md). Implement and verify G01–G15 before completion.

## Goal and dependencies

Deliver the browsing experience locally with clearly identified mock data. Requires Module 02.

## Work

- Create realistic sample records covering menu pages, drinks, starters, mains and desserts. Use permitted sample photographs with their provenance recorded.
- Provide a stable restaurant context, initially a demo restaurant with an explicit ID. Keep selection replaceable by a query parameter or selector later.
- Render responsive photo cards with dish name, caption and category labels.
- Implement search over defined fields such as dish name, caption and tags; combine search with the active category filter.
- Implement All/Menu/Starters/Mains/Desserts/Drinks tabs using the proposed category mapping in the project plan.
- Add an accessible photo detail view with a full image and readable metadata. Use containment for menu pages so text is not cropped in the detail view.
- Implement lazy image loading, stable image dimensions, broken-image fallback, loading skeletons, no-results and failed-load states.
- Render user-supplied strings as text rather than unsafe HTML.
- Keep data retrieval behind the service adapter and label mock mode clearly.

## Completion checks

- Each category shows the expected records; switching filters preserves sensible search behaviour.
- Search handles casing, surrounding spaces and zero matches.
- Cards open the correct photo and can be used with keyboard and touch.
- Phone, tablet and desktop layouts remain usable with short and long text.
- Loading, failed retrieval and missing images have useful states.
- The browser makes no unintended Azure calls in mock mode.

## Boundary

No ordering, reviews or write operations in this module. Do not claim backend persistence.

## Progress notes

- Changed paths: gallery controller and image component in `frontend/src/components/`; search/category model and read-only mock service in `frontend/src/services/`; six fixture records in `frontend/src/data/`; five local JPEG photographs and one original menu PNG in `frontend/public/images/demo/`; gallery CSS, shell integration and restaurant query context; native dialog lifecycle; tests, test runner, specification and documentation.
- Design: retained the Module 02 visual system. Real sample cards now show category badges, dish names, captions, clear opening controls and photo counts. Search has an accessible clear action; clear filters resets both controls. Photo details show contained full images, tags and source credits. Menu thumbnails and details use containment.
- Automated verification: `npm test` passed all 17 tests; `npm run check` passed for 17 frontend/tooling JavaScript files and configuration. `npm run test:browser -- --page <dedicated-local-page>` passed all 15 checks at 375px and 1440px widths. Viewport-specific JSON results are in ignored `tests/results/`.
- Failure discovered and fixed: initial browser checks exposed delayed native close-event cleanup in a tab that was not drawing frames. The shared dialog now finalises UI close actions synchronously and emits `menusnap:closed`, immediately cancelling detail reads, restoring focus and unlocking the page. Native close remains a fallback and Escape uses the same cleanup path. Updated acceptance checks passed.
- Responsive inspection: 375px, 768px and 1440px browser layouts reported one, two and three card columns without horizontal overflow. Long names/captions were exercised in browser tests, including the phone viewport. The desktop gallery screenshot was visually inspected. Phone/tablet/detail screenshot capture intermittently timed out in the Orca browser tool; their DOM/layout/interaction checks passed, but this is not a claim of complete screenshot-based visual review on those views.
- Manual interaction checks: Enter and Space opened the focused photo; Shift+Tab moved from Close to the full-size image link inside the modal, Tab returned to Close, and Escape closed it and returned focus to its card. No horizontal modal overflow was observed at the checked phone width. Reduced-motion emulation produced a 0s image transition and was restored afterwards.
- Runtime checks: ordinary gallery browsing produced no browser-console entries or external resource requests. An actual `?restaurant=missing` route showed the unavailable page and correct tab title. The deliberate missing-image browser test produced its expected 404 only in the isolated test tab.
- Scope: all data is local and illustrative. No Azure resources, backend write operations, sign-in or persistence were introduced. Staff management is still explicitly a non-saving preview.
- Open issues: category extension awaits contract confirmation in Module 05; the CW2 brief and lab materials remain outstanding. The screenshot-tool limitation above is recorded for later visual review.
- Next module: 04, staff photo management.

## Specification traceability

| Criteria | Evidence |
| --- | --- |
| G01–G04 | Unit category/search/scoping checks; browser initial gallery, six categories, combined query and reset |
| G05 | Browser no-match recovery and independent empty-gallery state |
| G06–G07 | Browser correct menu detail and full-size link; actual Enter/Space activation; contained detail image |
| G08 | Browser loading skeleton, failed list/detail reads and successful retry with filters preserved |
| G09 | Browser synthetic image-error geometry check and real missing-image request recovery |
| G10 | Unit abort handling; browser superseded list and late detail after close; dialog lifecycle correction |
| G11 | Unit URL policy; browser literal markup-like names and tags, without executable elements |
| G12 | Three responsive width checks; phone/desktop acceptance runs and long-text test; desktop screenshot review with other screenshot limitations noted |
| G13 | Actual keyboard focus cycle/return and Escape; reduced-motion browser emulation |
| G14 | Zero external resource requests in ordinary mock browsing; unknown restaurant test and actual query-route check |
| G15 | Unit rejection of writes; browser staff preview and disabled upload action |
