# AI coding guide

## Read this first

You are working on Marvels POS, a browser-based point of sale. Read the current branch README and AGENTS.md before editing. Check the source and tests for the feature you are changing. This guide is a map of the project, and the current code is the authority when they differ.

## Architecture

The frontend uses HTML, CSS and JavaScript modules. IndexedDB holds local data. A storage adapter supports local-only operation or synchronization with a Google Sheets web app. Routing lives in public/pos/js/app.js. State loading lives in public/pos/js/store.js.

Start at public/pos/js/data/backend.js to trace storage calls. The local, hybrid and Sheets adapters implement the same interface. Billing is in public/pos/js/pos.js, settings in settings.js and installation in installation.js. Staff and auth modules handle the operator session.

## Backend and generated files

The Apps Script source template is scripts/apps-script/Code.base.txt. Edit the template or its source modules and regenerate public/pos/apps-script/Code.gs with scripts/build-apps-script.mjs. Do not change only the generated file. Inspect the relevant authorization checks before adding a write operation.

## Rules for changes

- Enforce permissions on the server. UI visibility alone cannot protect a write.
- Validate untrusted input at the boundary. Reject invalid IDs, quantities and roles.
- Preserve idempotency when an offline operation is retried. Do not decrement stock for quotes.
- Keep historical invoices unchanged when product prices or tax settings change.
- Preserve backup compatibility and document migrations for persistent fields.
- Use synthetic fixtures. Never include real credentials, setup codes, customer records or private store URLs.
- Keep bundled extensions within the reviewed manifest and handler registry. Do not add eval or remote executable scripts.

## Test and report

Run node scripts/build-apps-script.mjs --check and node scripts/verify-release-candidate.mjs with Node 24. Run node scripts/assess-release.mjs --strict to inspect release gates. Report the commands, failures and blockers. Simulated tests do not establish live Sheets authorization or physical printer behavior.

Use a disposable store for live checks. Verify both allowed and denied roles when permissions change. Ask for the correct isolated environment when it is unavailable. Never deploy, change access or restore live data without authorization.

## Extend the project

For a bundled plugin or theme, inspect extension-core.js, extension-sdk.js and the existing examples. Declare capabilities and compatibility, define data retention and add tests for the full lifecycle. Themes should change presentation only.

The core is GPL-3.0-or-later. Preserve notices and review third-party asset rights separately. When handing work back, list changed files, tests, remaining risks and any manual checks the owner needs to perform.
