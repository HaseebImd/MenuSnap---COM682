# MenuSnap visual system

Introduced in Module 02 and extended in Module 03. The static frontend now includes a local read-only sample gallery with search, filters and photo details. Module 04 adds local staff CRUD; Azure integration remains in later modules.

## Direction and CW1 alignment

Keep the CW1 restaurant gallery, search, category controls and staff management entry point. Interpret the wireframe with an editorial restaurant identity panel, generous spacing, serif headings, a warm palette and restrained movement.

The cream surfaces and terracotta accent retain the original wireframe's warm direction. The restaurant banner, view switch and panel treatment are visual refinements. They do not add a backend service or change the HTML/CSS/JavaScript, Logic Apps, Blob Storage and Cosmos DB architecture.

Spice Garden is explicitly a fictional demo restaurant. Module 03 replaced the three layout-preview cards with six actual local sample images and accurate fixture counts. Search and categories now work together; staff uploads now operate within the local session. Source credits are available in photo details and the asset provenance file.

## Source map

| File | Responsibility |
| --- | --- |
| `frontend/src/styles/tokens.css` | Colours, fonts, spacing, radii, shadows and durations |
| `frontend/src/styles/components.css` | Buttons, chips, fields, cards, dialogs, notifications and skeleton style |
| `frontend/src/styles/shell.css` | Header, restaurant hero, gallery toolbar, staff toolbar and responsive layout |
| `frontend/src/styles/main.css` | Imports, reset, shared utilities, focus and reduced-motion rules |
| `frontend/src/components/app-shell.js` | Page layout and preview interactions |
| `frontend/src/components/dialog.js` | Reusable native modal with focus management |
| `frontend/src/components/notification.js` | Live status notifications |
| `frontend/src/components/icons.js` | Inline UI icon helper |
| `frontend/src/components/diner-gallery.js` | Read-only gallery controller, states and detail view |
| `frontend/src/components/photo-media.js` | Image loading and stable fallback |
| `frontend/src/styles/gallery.css` | Live gallery cards, search controls, states and full-photo layout |

Paths in this table are relative to `Part 2`.

## Colour and typography

| Token | Value | Use |
| --- | --- | --- |
| `--canvas` | `#faf8f4` | Warm ivory page background |
| `--surface` | `#ffffff` | Cards and fields |
| `--ink` | `#292b25` | Main text and selected category |
| `--muted` | `#686960` | Supporting text |
| `--accent` | `#a43d22` | Terracotta actions and emphasis |
| `--olive` | `#4e6048` | Secondary botanical accent |
| `--focus` | `#335d79` | Visible focus outline |

Headings use the local Iowan/Palatino/Book Antiqua/Georgia serif stack. Controls and body text use the system sans-serif stack. There are no font downloads. Serif italic emphasis is limited to the hero and decorative image captions.

Calculated contrast ratios for representative combinations:

| Combination | Ratio |
| --- | --- |
| Body text on ivory | 13.50:1 |
| Muted text on ivory | 5.24:1 |
| Muted text on restaurant hero | 4.78:1 |
| White text on primary action | 6.42:1 |
| Notice text on olive surface | 7.18:1 |
| Field border on white | 3.11:1 |
| Focus outline on ivory | 6.64:1 |

These ratios cover the listed token combinations, not a claim of a complete accessibility audit. Recheck contrast if colours change.

## Responsive behaviour

- Wide screens: split restaurant hero, three card columns and inline gallery controls where space permits.
- At 900px and below: two card columns, full-width search and more flexible toolbar wrapping.
- At 620px and below: stacked hero, single card column, full-width view switch and vertically arranged staff toolbar.
- At 520px and below: dialogs fit the viewport with internal vertical scrolling; form controls use 16px text.

The gallery container is capped at 1200px. The illustration is decorative and may crop responsively; future actual menu-page images must be readable in their detail view.

## Reusable interactions

`createDialog({ title, description, content, panel })` accepts a DOM node as content and returns `open(trigger)`, `close()`, `destroy()` and `element`. Pass the opening button to `open()` so closing restores its focus. Native `showModal()` makes the background inert; Tab/Shift+Tab cycle through enabled controls. Escape, the close button and an outside-backdrop click dismiss the panel. Body scrolling is locked only while the dialog is open.

`createNotifier()` creates a polite live region and returns `show(message)` and `destroy()`. Messages render as text and expire after 4.5 seconds. Critical persistent errors must also be shown inline in later modules.

Use `.button--primary` for the main action and `.button--secondary` for secondary actions. Use native `disabled` for unavailable actions. An actual pending operation may set both `aria-busy="true"` and `disabled`; the busy style shows a spinner. A spinner does not represent measurable upload progress.

Use `.form-field` with an explicit `label`/input ID pair. Connect hints/errors with `aria-describedby` and invalid fields with `aria-invalid`. `.photo-card` now contains a labelled heading button whose overlay opens the full card; keyboard focus outlines the card. Metadata is inserted as text. Menu thumbnails and every detail image use containment.

## Motion and accessibility

Transitions use 160–240ms durations. Dialogs and notifications enter with a short fade/translation; card lift is enabled only on devices that support hover. No essential action relies on hover.

The reduced-motion media rule removes transitions and animations and changes smooth scrolling to immediate scrolling. Keyboard focus uses a 3px outline. The page has one main landmark, a skip link and labelled grouped controls.

Dialog close actions and Escape finalise cleanup immediately, including in background tabs. `menusnap:closed` lets the gallery abort pending detail reads and dispose of its transient dialog. Native close events remain a fallback. This prevents late reads from repopulating closed details and avoids delayed scroll unlocking.

## Asset provenance

`frontend/public/table-setting.svg` is an original decorative SVG illustration created for this project. The icons are original inline SVG paths in `icons.js`. Neither is a restaurant photograph or evidence of uploaded content. No third-party images, fonts, icon libraries or animation libraries were added in Module 02.

Module 03 adds five locally served sample photographs and an original menu document. See [their provenance](../frontend/public/images/demo/README.md). No frontend framework, external font or animation library was introduced.
