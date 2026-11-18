# Module 02: design system and application shell

Status: Complete

## Goal and dependencies

Give MenuSnap a polished, coherent visual foundation. Requires Module 01.

## Work

- Implement reusable colour, typography, spacing, radius, shadow and motion tokens.
- Build the responsive brand header, restaurant identity panel, content container and management toolbar shell.
- Create reusable buttons, form fields, category chips, photo card shell, dialogs/panels and notification styles.
- Define desktop, tablet and phone behaviour based on content fit rather than a single fixed viewport.
- Use restrained transitions and visible pressed, hover, focus, disabled and busy states.
- Implement dialog focus handling, keyboard dismissal and reduced-motion support.
- Use stable local or system fonts and permitted assets. Keep the visual language suitable for food photography.
- Record design choices and any justified departures from the CW1 wireframe.

## Completion checks

- Inspect rendered layouts around 375px, 768px and 1440px wide.
- No horizontal overflow or clipped essential controls.
- Text and controls have readable contrast and visible keyboard focus.
- Dialog focus enters correctly, remains contained while modal and returns on close.
- Touch users can reach actions without hover.
- Reduced-motion preference removes unnecessary movement.

## Boundary

Gallery data and CRUD functionality belong to subsequent modules. Do not present shell controls as completed features.

## Progress notes

- Changed paths: `frontend/src/components/` application shell, icon helper, native dialog, notifier and startup error component; `frontend/src/styles/` tokens, shared components and responsive shell; `frontend/public/table-setting.svg`; frontend entry point; project README and design documentation. Retired the Module 01 starter component.
- Design decisions: warm ivory, terracotta and olive palette; local serif/system typography; split restaurant identity banner; responsive gallery card shells; staff view switch and toolbar; side panel on desktop and viewport-fitting panel on mobile. Details and component contracts are in `../design-system.md`.
- Responsive checks: 375px, 768px and 1440px widths all had no document horizontal overflow; computed gallery layout had one, two and three columns respectively. One main landmark and a loaded local illustration were confirmed. Desktop, tablet, mobile shell and mobile upload-panel screenshots were visually inspected.
- Interaction checks: category selection updates its pressed state and preview label; staff view reveals the toolbar and displays a notification; panel fields accept text and selection; pending upload submission remains disabled. The About dialog opens and its return button closes it.
- Keyboard checks: panel initially focuses Close; Shift+Tab wraps to Close preview and Tab wraps back to Close; focus stays inside the modal. Escape closes the panel, restores focus to the upload opener and unlocks body scrolling. About dismissal also restores focus. Keyboard focus outline was observed as solid, 3px.
- Motion check: browser-emulated reduced motion produced `transition-duration: 0s`, `animation-name: none` and `scroll-behavior: auto`; preference was restored after the check.
- Validation: `npm run check` passed for twelve JavaScript files and example configuration. Browser console had no entries. Representative text contrast combinations passed 4.5:1; checked field border/focus combinations passed 3:1. See the visual-system guide for calculated ratios.
- Scope: cards remain labelled layout previews, search is disabled, upload fields are a panel preview and no data is fetched or persisted. No Azure resources, framework or Flask backend was added.
- Open issues: CW2 brief/lab materials remain outstanding; they do not block this completed UI foundation.
- Next module: 03, diner gallery.
