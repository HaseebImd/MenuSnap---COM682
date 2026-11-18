# Module 03: interactive diner gallery

Status: Not started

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

- Changed paths: Pending.
- Validation and results: Pending.
- Open issues: Category extension awaits contract confirmation in Module 05.
- Next module: 04, staff photo management.
