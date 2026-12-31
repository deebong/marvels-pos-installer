# Store owner’s guide

## Start with a test store

Marvels POS runs in your browser. You can keep data on one device or connect a dedicated Google Sheet for shared storage. Before entering real sales, try the installer with a test store and check that you can export a backup. A browser profile can be cleared or lost, so keep backups somewhere separate from the counter.

## Before installation

Have your store name, address, contact details and tax information ready. If you plan to sync, use a Google account that can manage the store’s spreadsheet and Apps Script deployment. Ask your organization’s administrator whether web app deployments are allowed. You will also need a unique administrator username and a strong numeric PIN. Do not reuse a sample PIN.

## Set up a new store

1. Open the installer through an HTTPS address. Choose New store, then select the setup method available to you.
2. Enter the store and counter details. Check the currency, address and tax fields before continuing.
3. For local storage, keep using the same browser profile on this device. For Sheets sync, create a dedicated spreadsheet and open Extensions > Apps Script.
4. Paste the complete Code.gs supplied with your release. Save it, then follow its deployment instructions to create a web app. Copy the URL ending in /exec. Google may ask you to authorize the script.
5. Enter the web app URL in the installer. When asked for a one-time setup code, run getAuthSetupCode in the Apps Script editor and enter the code before it expires. Keep the code private.
6. Finish setup and sign in. Add a test product, check the sync indicator and confirm the product appears in the intended spreadsheet. Remove the test product using the POS controls when you are done.

If automatic setup is offered, read the requested Google permissions before approving them. Your organization may require an administrator to approve access. Manual setup remains available when automatic provisioning is not configured.

## Connect an existing store

Choose Existing store or new device. Use the connection details supplied by the store administrator and sign in with an authorized staff account. Do not initialize a new store over an existing spreadsheet. If the device shows an unexpected store name, stop and check the connection before entering sales.

## Work at the counter

Open POS / Billing, find a product and add it to the cart. Check quantities and discounts before selecting Charge. A completed sale creates an invoice and updates stock. A quotation is an estimate. Create and share a quote when a customer is still deciding; review their selection before converting it into a sale.

Use Inventory to change product details and review stock. Record received purchases through the purchasing workflow so stock changes have a history. If an industry feature is enabled, configure its categories and try its workflow with test data first.

## Backups and recovery

Open Settings > Backup & Recovery. Export a snapshot before an upgrade and store it in a location only authorized staff can access. Check the backup date and verification result. A successful export alone does not prove that recovery will work.

Test recovery in a separate disposable store. Restoring can replace data. Never restore over a live store without an agreed recovery plan and a fresh backup. If sync is failing, preserve the device’s local data and pending changes while you investigate.

## Common problems

- Wrong store or missing products: check the store name, browser profile and connection URL before changing anything.
- Expired setup code: ask the authorized administrator to generate a new code in the correct Apps Script project.
- Sync timeout: check the network and deployment version. Avoid repeatedly pressing Sync while a request is still running.
- Tax amounts look wrong: verify the product tax rates, place of supply and invoice settings with your accountant. The software does not replace a statutory review.

## Before opening to customers

Test a sale, a quotation, a return and a backup on disposable data. Check the receipt on your actual printer. Review staff permissions and replace every sample credential. Keep a written record of the release version and who can authorize a recovery.
