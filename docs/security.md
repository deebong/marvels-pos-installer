# Security reporting

Do not publish exploitable details or customer data in public issues.
Use the repository's private vulnerability reporting feature if the owner has
enabled it. Otherwise contact the repository owner through an established
private channel and request a secure reporting route. The owner must confirm
a monitored contact before public launch.

Include affected versions, a minimal synthetic reproduction, impact and
suggested mitigation if available. Remove secrets and personal information.
Do not test against live customer stores without authorization.

Release maintainers should review authorization boundaries, public endpoints,
dependency provenance, signing key custody, backup recovery and rollback.
A passing automated scan does not establish that the application is secure.