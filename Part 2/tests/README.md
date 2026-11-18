# Verification

Run these commands from `Part 2`:

```bash
npm run check
npm test
```

The first command checks frontend/tooling JavaScript syntax and example configuration. The second uses Node's built-in test runner for gallery matching, fixtures, URL handling and the read-only mock service. No third-party test dependencies are required.

## Browser acceptance tests

Start the local app with `npm run dev`. Open a dedicated MenuSnap tab in Orca, find its ID with the Orca CLI's `tab list --json`, then run:

```bash
npm run test:browser -- --page <browser-page-id>
```

This requires Orca's running browser and CLI. `ORCA_CLI_COMMAND` selects the session executable when provided. Otherwise the runner uses `orca-dev` in an exposed dev checkout, `orca-ide` on Linux and `orca` on other platforms. It never launches a browser or selects the user's active tab implicitly.

Use a separate local test tab: the harness temporarily mounts fixtures and opens dialogs. It removes them when each check completes. It verifies real DOM rendering with injected service responses, including failures and stale results. The intentional missing-image case produces an expected 404 in that test tab. It is not an application-console failure.

Run at 375px and 1440px viewports for phone and desktop checks. JSON results are saved to ignored `results/module03-browser.json` and a viewport-specific result file. Manually inspect 768px/tablet rendering too. Actual keyboard input, responsive screenshots and reduced motion supplement the scripted DOM checks.

Specification: [Module 03 G01–G15](../docs/specs/03-diner-gallery.spec.md). Verification details are recorded in the [module guide](../docs/modules/03-diner-gallery.md).

These tests verify the local read-only prototype. They do not establish Azure integration, backend authorisation, production performance or full assistive-technology compliance.

## Staff management

Run the same command with `--staff` for S01–S11 browser checks. Unit tests include scoped mock CRUD, immutable fields, file/metadata validation, failures, aborts and URL disposal. Gallery G15 is now updated by S01 because staff writes are implemented locally in Module 04. All writes remain in-memory.

## Azure adapter offline checks

`npm test` also exercises the Azure adapter with injected fetch responses: signed URL preservation, multipart payloads, metadata allowlisting, scoped responses, status/network failures, cancellation and timeout. These are HTTP contract checks, not evidence of deployed workflows or Azure persistence.
