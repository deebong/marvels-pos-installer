# Marvels POS for store owners

## Before you start

Use a reviewed release package from your distributor. This review candidate is not approved for production. You need an HTTPS static host or a local web server, a modern browser with JavaScript and IndexedDB enabled, and permission to manage your own Google Sheet if using cloud sync. Keep a separate test store while learning.

## Install

1. Extract the release package into a new directory on your HTTPS web host. Keep the file structure intact. Open index.html through the host URL. Do not open it as a file on disk.
2. Choose the new-store setup path. Enter your store details, counter and tax settings. Use a unique administrator username and a strong numeric PIN. Keep it private.
3. For local-only storage, select the local option if available. Data stays in that browser profile. Export backups regularly and keep a secure copy elsewhere.
4. For Google Sheets sync, create a dedicated spreadsheet. Open Extensions > Apps Script and replace the sample code with the complete apps-script/Code.gs from the same release. Save it.
5. Choose Deploy > New deployment > Web app. Follow the deployment instructions in Code.gs, authorize the requested Google permissions and copy the URL ending in /exec. Your organization may restrict web app deployment.
6. In the POS setup, enter the web app URL and follow the one-time setup-code prompt. Run getAuthSetupCode in the Apps Script editor when requested and enter the code before it expires. Do not share the code or URL publicly.
7. Complete setup and sign in. Check the sync indicator and verify a test product in your dedicated sheet. Remove test data only using supported POS controls.

For an existing store, choose the existing-store path and use its connection details and authorized staff sign-in. Do not initialize a second store over an existing one. Automatic onboarding requires a separately configured onboarding service and may be unavailable.

## Daily use

Add products in Inventory, then use POS / Billing for sales. Create a quotation when a customer needs a price estimate. Stock should move only when a sale is completed. Review invoices and reports after checkout. Enable relevant industry features in Settings and configure their categories before use.

Use Settings > Backup & Recovery to review backup options. Export a snapshot before upgrades and verify the backup. Test recovery in an isolated store before relying on it. Never restore over a live store without an approved recovery plan.

## Troubleshooting

- Sign-in failure means you should check the connected store and the staff account you are using. Ask the store administrator for the supported recovery procedure.
- For sync errors, check connectivity, the deployment URL and Apps Script deployment version. Preserve local data and pending changes while troubleshooting.
- After changing Code.gs, deploy a new version of the existing web app deployment. Keep its URL consistent with the POS configuration.
- Before upgrading, back up data and check the release notes and compatibility. Retain the previous release for rollback.

Tax configuration must be checked with your accountant for your business and jurisdiction.
