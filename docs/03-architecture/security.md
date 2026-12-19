# Security

**Status:** Foundational requirements; detailed threat model and controls to be completed before production launch.

## Tenant and access security

- Authenticate all private business-workspace access.
- Enforce tenant isolation at the application and data-access boundaries.
- Use roles and permissions for employee actions and least-privilege defaults.
- Prevent cross-tenant access through automated tests.

## Data and integrations

- Protect credentials and sensitive business information in transit and at rest.
- Restrict access to integration secrets and rotate them when appropriate.
- Record security-relevant changes and sensitive operational actions.
- Avoid exposing personal or business data in logs and error messages.

## Operational safeguards

- Define backup, recovery, incident response and vulnerability handling procedures.
- Protect Fasrod's existing application and production database during development and migration.
- Review security controls before enabling production tenants or integrations.
