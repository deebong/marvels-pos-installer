# Marvels POS developer guide

## Repository and local setup

The private source repository is POS-platform-v3. The staging repository is for acceptance and the production repository is a controlled release target. Follow the branch README before editing. This guide describes the consolidated candidate and may differ from older branches.

Use Node 24 from the project root. Run node scripts/verify-release-candidate.mjs for local checks. Run node scripts/assess-release.mjs --strict to evaluate recorded release gates. A nonzero strict result blocks promotion. Tests include simulated services and do not prove live Google authorization.

Serve public/pos over localhost HTTP for development or HTTPS in deployment. Use a separate browser profile and a disposable Sheet for integration tests. Never use production data, tokens or credentials in fixtures. The bundled app has no Node runtime requirement in the browser.

## Source map

| Path | Purpose |
| --- | --- |
| public/pos/index.html | POS shell |
| public/pos/js/app.js | Hash routing and application startup |
| public/pos/js/store.js | Application state and data loading |
| public/pos/js/data/backend.js | Storage adapter selection and API facade |
| public/pos/js/data/ | Local, hybrid and Sheets adapters and domain helpers |
| public/pos/js/pos.js | Billing interface |
| public/pos/js/installation.js | First-run setup |
| public/pos/js/staff.js and auth.js | Staff UI and session handling |
| public/pos/js/settings.js | Settings interface |
| public/pos/css/ | Screen, responsive and print styles |
| public/pos/apps-script/ | Generated Code.gs and backend modules |
| scripts/apps-script/Code.base.txt | Apps Script source template |
| scripts/build-apps-script.mjs | Builds the installable Code.gs |
| tests/ and public/pos/tests/ | Regression tests |
| scripts/release/ | Packaging and signed release helpers |
| distribution/ | Release policy, notices and licenses |

## Implementing a feature

Trace the UI event through the backend facade and the selected adapter. Add validation and authorization on the server for privileged writes. Keep offline operations idempotent and preserve historical invoices. Update schema migrations, sync and backup handling when adding persistent fields. Add tests for permitted and denied roles, retries and reloads.

Edit Code.base.txt or the relevant Apps Script module, then run node scripts/build-apps-script.mjs. Commit the source and generated Code.gs together. Check it with node scripts/build-apps-script.mjs --check. Deploy only to an authorized disposable test environment for acceptance.

## Plugins and themes

The current extension framework supports reviewed, bundled extensions. It does not install arbitrary executable marketplace packages. Start with public/pos/js/data/extension-core.js for manifests, API versions, capabilities and migration rules. The stock-overview plugin demonstrates dashboard.summary with inventory.summary. The ledger theme demonstrates theme.tokens with ui.theme. See extension-sdk.js, extension-manager.js and extension-theme CSS for integration.

Add a unique manifest ID, semantic version, supported hook and matching capability. Validate inputs, provide migration and retention behavior, and test install, enable, disable, upgrade and uninstall. Update the Apps Script build and verify server-side admin authorization and denial for other roles. Use the existing reviewed handler registry. New hooks require explicit validation and review on both sides.

## Distribution and contributions

Original project code uses GPL-3.0-or-later. See LICENSE.txt and NOTICE.txt. Third-party dependencies, photos and trademarks retain their own terms. Record provenance and license information for every new asset. Paid distribution of GPL-covered extensions is permitted subject to GPL obligations, including applicable source availability.

Submit changes with tests, migration notes and a description of security impact. Never commit secrets or customer data. Report vulnerabilities through the private route described in SECURITY.md. Marketplace publication, signing and production promotion require separate review.
