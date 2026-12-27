# Marvels POS AI coding context

Read this file before modifying Marvels POS. It is a project map for coding assistants. Check the current branch README and nearby source before making changes. Treat this document as a guide and verify details against code.

## Architecture

Marvels POS is a browser PWA using vanilla JavaScript modules, HTML and CSS. IndexedDB provides local storage. The hybrid adapter queues changes for Google Sheets through an Apps Script web app. The same frontend also supports local-only and Sheets modes. Hash routes are defined in public/pos/js/app.js.

## Files to inspect

- public/pos/js/store.js manages application state.
- public/pos/js/data/backend.js exposes async operations through the selected adapter.
- public/pos/js/data/local-adapter.js, hybrid-adapter.js and sheets-adapter.js implement storage behavior.
- public/pos/js/pos.js handles billing. inventory.js, sales.js and settings.js implement their respective screens.
- public/pos/js/staff.js and auth.js handle staff UI and session integration.
- public/pos/js/installation.js handles first-run setup.
- public/pos/js/data/extension-core.js defines reviewed extension manifests and validation. extension-sdk.js contains bundled handlers.
- public/pos/apps-script/ contains backend modules and the generated Code.gs.
- scripts/apps-script/Code.base.txt is the backend template. scripts/build-apps-script.mjs generates Code.gs.
- tests/ and public/pos/tests/ contain regression tests. scripts/verify-release-candidate.mjs runs the local suite.
- distribution/ and scripts/release/ contain release policy and packaging.

## Change procedure

1. Read the relevant module, adapter and tests. Trace the request through the server before changing behavior.
2. Implement the smallest coherent change. Validate untrusted input and enforce authorization on the server. Never rely on hidden UI controls for access control.
3. Preserve offline queue idempotency, stock invariants, historical invoices and backup compatibility. Quotations must not reduce stock.
4. For Apps Script changes, edit sources and run node scripts/build-apps-script.mjs. Do not hand-edit only the generated bundle.
5. Add allowed, denied and failure-path tests. Run node scripts/verify-release-candidate.mjs with Node 24. Report actual results and distinguish simulated tests from live QA.
6. Review the service worker cache version when changing app-shell files. Verify the asset inventory and offline startup.

## Boundaries

Use synthetic data in tests. Never expose setup codes, credentials, customer records or store URLs. Do not change production, deploy, publish or change access without explicit authorization. Use disposable QA for live integration tests. Do not perform destructive recovery without a separately approved isolated target.

The current extension system runs reviewed bundled handlers. Do not introduce eval, remote script loading or arbitrary package execution. New capabilities need validation, server authorization and tests. Treat marketplace distribution as a separate security review.

## Licensing

Original project code is GPL-3.0-or-later. Preserve notices and include source obligations when distributing covered code. Third-party assets and dependencies retain their own terms. Check LICENSE.txt, NOTICE.txt and the licenses directory. Do not assume product images or trademarks are covered by the core license.
