# Developer guide

## Public release status

The public POS-v3 repository currently contains the release README only. POS-v3-staging contains a browser review build. The private source includes the bundled extension SDK referenced below; these instructions do not yet constitute a public SDK distribution. A reviewed source release and versioned SDK are still needed for independent plugin development.

## Start with the source

The private development repository is POS-platform-v3. The public staging repository contains a review build. Read the README and AGENTS.md on the branch you intend to change, then record its commit. A passing local test does not certify a live deployment.

Use Node 24 for the project’s verification scripts. The POS itself is a browser app built with HTML, CSS and JavaScript modules. Serve public/pos through localhost HTTP while developing. Opening index.html directly from disk can break module loading.

## Find your way around

| Location | Responsibility |
| --- | --- |
| public/pos/js/app.js | Routes and application startup |
| public/pos/js/store.js | Loaded application state |
| public/pos/js/pos.js | Billing and cart interactions |
| public/pos/js/settings.js | Settings screens |
| public/pos/js/data/backend.js | Storage adapter interface |
| public/pos/js/data/ | Domain rules, local and Sheets adapters |
| scripts/apps-script/Code.base.txt | Apps Script source template |
| public/pos/apps-script/Code.gs | Generated deployment script |
| public/pos/css/ | Screen, responsive and print styles |
| tests/ and public/pos/tests/ | Regression checks |

## Make a change safely

Start with the user action and follow it through the UI, adapter and backend. Decide which role may perform it and enforce that rule on the server. Hiding a button is not an authorization check. Validate IDs, quantities and other inputs again where data is written.

For a persistent field, consider existing installations, migrations, offline queues, backup and restore. A retry must not create a second sale or stock movement. Keep historical invoice values intact. A quotation should leave inventory and payment records unchanged until checkout.

For Apps Script changes, edit the source template or module and run:

```sh
node scripts/build-apps-script.mjs
node scripts/build-apps-script.mjs --check
node scripts/verify-release-candidate.mjs
node scripts/assess-release.mjs --strict
```

The strict assessment may fail when live release evidence is missing. Read the individual gates and record the reason. Never change a test simply to make a release appear ready.

## Build a bundled extension

Read extension-core.js and extension-sdk.js first. Choose a unique manifest ID, declare the supported API version and request only the capabilities your extension needs. The stock overview and Ledger theme provide examples of reviewed handlers and theme tokens.

Keep theme changes in the presentation layer. Do not use theme tokens to change permissions or financial calculations. For a plugin, define what happens on enable, disable, upgrade and uninstall. State whether data is retained and how a backup restores it.

Test an authorized action, a denied role, invalid input and a retry. Check narrow screens, keyboard navigation and reduced motion. If a server-side capability changes, test the matching Apps Script authorization too.

## Distribution and review

The core is GPL-3.0-or-later. Review LICENSE.txt and the notices before distributing a modified build. Images, fonts and dependencies have separate terms. Record each asset’s origin and license.

The bundled SDK does not run arbitrary marketplace code. External package execution, publisher verification, payments and marketplace review require further work. Do not promise automatic installation of unreviewed packages.

Submit a focused change with tests, migration notes and a description of its security impact. Use the private reporting route in the security guide for vulnerabilities. Keep credentials, setup codes and customer records out of commits.

## Worked example: a stock overview panel

Start with the existing stock overview extension and trace its manifest ID, declared capabilities and registered handler. Keep the panel read-only. Fetch the minimum fields needed for the display, and show a useful empty state when there are no products.

Add a fixture with an in-stock item and a low-stock item. Verify that the authorized operator sees the expected result. Check that a role without inventory access cannot request the same data directly. Then test disable and re-enable so the panel does not leave stale controls behind.

For a theme, start with the Ledger example. Change the approved color and spacing tokens, then inspect billing, settings and a narrow viewport. Check keyboard focus, contrast and reduced motion. Leave invoice calculations and permissions unchanged.

## Review a pull request

Describe the user problem and include the smallest reproducible example. List the files changed, the permission boundary affected and any data migration. Include the exact commands run and distinguish mocked checks from live verification.

If a test fails, capture the assertion and trace the relevant behavior before editing it. For a migration, test both a fresh store and a copy of an older fixture. Ask for an isolated live environment when a real Google deployment is needed.
