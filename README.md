# Marvels POS installer site

## Direct quotation integration review

This branch starts from the stable site checkpoint `a9b83a863b9fc4172a8f42c45144fa91b9064f46`.
The production branch and deployment remain unchanged.

The build keeps the existing site, showroom and installer styling. After the
normal build it integrates the direct-quotation client into the generated
manual POS installer, including the tab-local online request handoff. The
quotation client is pinned to POS-v3 commit
`080815e462a1c937c543af97165af4aae7023203`. The original staging and
extension source pins remain unchanged.

The build checks the changed client syntax, quote capability checks, request
idempotency and handoff validation. Run the same checks with the pinned
checkouts using the commands in `.github/workflows/publish-site.yml`.

## Release limits

The workflow builds this branch without deploying it. Direct quotations
require the matching hosting overlay and an authorized disposable-store
acceptance test. Existing stores need an administrator to prepare their quote
table. Verify public links, two counters, store isolation and backup recovery
before any production promotion. Keep private hosting configuration and
customer data outside the repository.
