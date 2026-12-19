# Database Design

**Status:** Initial design constraints; schema and technology selection remain open.

## Design principles

- Make tenant ownership explicit on business records and enforce it in queries and authorization.
- Use stable identifiers and explicit relationships for customers, orders, order lines, shipments and payments.
- Preserve important operational history and integration synchronization outcomes.
- Avoid treating external provider data as the sole source of truth for internal records.
- Define indexes, uniqueness constraints, retention and deletion behavior alongside the schema.

## Decisions required

- Database engine and migration strategy.
- Tenant isolation mechanism and verification approach.
- Audit and event-history requirements.
- Backup, restore and production data migration procedures.

No production data migration should proceed without a reviewed plan and a verified recovery path.
