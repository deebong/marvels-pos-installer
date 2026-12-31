# Security guide

Marvels POS stores business records on the counter and, when configured, in a Google Sheet. Treat the browser profile, spreadsheet, Apps Script project and backups as business systems. Review who can use each one before opening the store.

## Store owners

- Create individual staff accounts and choose the least privileged role that supports the job. Replace all sample credentials. Lock the device when the counter is unattended.
- Keep the spreadsheet and Apps Script project restricted to authorized administrators. A web app deployment has its own access settings. Review the deployment instructions and test staff authorization before using real data.
- Keep setup codes, session tokens and store connection details private. Do not paste them into screenshots, public issues or chat messages.
- Use a dedicated browser profile and keep the operating system and browser updated. Someone with access to that profile may be able to read locally stored business data.
- Export backups to restricted storage. Check the backup date and integrity, then test recovery in a separate disposable installation. Restoring can replace records.

## Connections and public links

Use HTTPS for the POS, installer and storefront. Confirm the exact store name and connection before entering transactions. Public quote and invoice links can grant access to the document to anyone holding the link. Share them only with the intended recipient and withdraw or rotate links where the interface supports it.

Customer-facing stores should receive only catalog information and the fields needed for an order request. Never embed staff PINs, OAuth client secrets or administrative session tokens in a downloadable page. A static storefront cannot protect a secret included in its source.

## Permissions and application boundaries

The interface hides actions outside a role's permissions. Server-side handlers must independently authorize every protected request. Test both allowed and denied requests using disposable accounts, including direct calls to the backend. A successful admin test alone does not establish that a cashier is denied.

Offline changes can remain on the device until synchronization succeeds. Check the queue before clearing browser data or replacing a device. Retry the same operation through the application to preserve its duplicate protection.

## Deploying an update

Review the exact source and generated Apps Script file together. Run the project tests, check the release gates, and verify the candidate against a disposable sheet. Test sign-in, role restrictions, synchronization, quote access and backup recovery. Record the version and keep a rollback copy before promotion.

Review third-party dependencies, image rights and deployment permissions. Restrict who can publish releases. A passing automated test does not replace independent review or a recovery drill.

## Report a vulnerability

Do not publish exploit details, credentials or customer records in a public issue. Use the repository's private vulnerability reporting feature if enabled. Otherwise contact the repository owner through an established private channel and ask for a secure route.

Include the affected version, a minimal reproduction using synthetic data, the observed impact and any proposed mitigation. Remove tokens and personal information. Do not test against a live customer store without authorization.
