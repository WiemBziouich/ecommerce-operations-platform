# E-commerce Operations Platform

## Database Design
**Document:** 06 — Database Design
**Version:** 0.1
**Status:** Initial Database Specification
**Date:** December 2026

---

## 1. Purpose
This document defines the proposed relational database structure for the E-commerce Operations Platform.

It translates the domain model into:

- Database tables.
- Primary and foreign keys.
- Relationships and constraints.
- Tenant isolation rules.
- Indexing strategy.
- Data integrity rules.
- Historical data management.
- Migration and backup strategy.
The database must support multiple independent businesses using one shared SaaS platform without compromising data isolation.

## 2. Database Technology
**Primary database: PostgreSQL**

PostgreSQL is selected because it provides:

- Relational data integrity.
- Transactions.
- Foreign-key constraints.
- Advanced indexing.
- JSONB for structured configuration.
- Row-Level Security.
- Reliable migration support.
- Strong ecosystem and operational tooling.
The database will be shared across tenants initially.

Each tenant's records will be logically isolated through tenant ownership, scoped queries, database constraints and authorization controls.

Separate databases per tenant are not required for the initial product.

## 3. Database Design Principles

### 3.1 Tenant ownership
Every tenant-owned record must be associated with a tenant.

Where a record belongs to a tenant through a parent entity, the relationship must be explicitly validated.

### 3.2 Referential integrity
Foreign keys must protect relationships between records.

The application must not rely exclusively on frontend validation to preserve data consistency.

### 3.3 Historical preservation
Important business records must preserve the information that was valid when a transaction occurred.

For example:

- Order items preserve purchased product details.
- Orders preserve their delivery address.
- Shipments preserve their recipient and destination.
- Payments preserve their original amount and currency.
- Shipment events preserve their historical status.

### 3.4 Configurable data
Tenant configuration should use typed columns for core business concepts and JSONB only for flexible settings that genuinely vary between providers or businesses.

### 3.5 Controlled deletion
Financial and operational history must not disappear through accidental cascading deletion.

Deletion policies must be defined per relationship.

### 3.6 Database normalization
Core transactional data should use normalized relational tables.

JSONB must not become a substitute for properly modeled relationships or frequently queried business fields.

## 4. Naming Conventions
The database should follow consistent conventions:

- Table names: plural, `snake_case`.
- Column names: `snake_case`.
- Primary keys: `id`.
- Foreign keys: `{entity}_id`.
- Timestamps: `created_at`, `updated_at`.
- Boolean fields: `is_...` or `has_...`.
- Status fields: explicit domain status names.
- Monetary amounts: integer minor units or fixed-precision decimal values, with a documented currency convention.
- Internal identifiers: UUID.
All monetary values must have an associated currency.

The application must not assume that every tenant uses the same currency.

## 5. Core Database Tables

### 5.1 Platform and tenant tables

#### `tenants`

Column | Type | Constraints

id | UUID | PK

name | VARCHAR(150) | NOT NULL

slug | VARCHAR(100) | UNIQUE, NOT NULL

legal_name | VARCHAR(200) | NULL

business_type | VARCHAR(80) | NULL

status | VARCHAR(30) | NOT NULL

created_at | TIMESTAMPTZ | NOT NULL

updated_at | TIMESTAMPTZ | NOT NULL

#### `workspaces`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

name | VARCHAR(150) | NOT NULL

status | VARCHAR(30) | NOT NULL

created_at | TIMESTAMPTZ | NOT NULL
Unique constraint: `(tenant_id, id)`.

#### `subscriptions`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

plan_id | UUID | FK → plans

status | VARCHAR(30) | NOT NULL

started_at | TIMESTAMPTZ | NOT NULL

current_period_start | TIMESTAMPTZ | NULL

current_period_end | TIMESTAMPTZ | NULL

cancelled_at | TIMESTAMPTZ | NULL

#### `plans`

Column | Type | Constraints

id | UUID | PK

name | VARCHAR(100) | NOT NULL

description | TEXT | NULL

price_amount | BIGINT | NOT NULL

currency | CHAR(3) | NOT NULL

billing_interval | VARCHAR(30) | NOT NULL

entitlements | JSONB | NOT NULL

status | VARCHAR(30) | NOT NULL

## 6. Identity and Access Tables

#### `users`

Column | Type | Constraints

id | UUID | PK

email | VARCHAR(255) | UNIQUE, NOT NULL

password_hash | TEXT | NULL

display_name | VARCHAR(150) | NOT NULL

status | VARCHAR(30) | NOT NULL

email_verified_at | TIMESTAMPTZ | NULL

created_at | TIMESTAMPTZ | NOT NULL

updated_at | TIMESTAMPTZ | NOT NULL
Authentication provider identities and session records should be stored separately if external authentication is introduced.

#### `roles`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | NULL

name | VARCHAR(80) | NOT NULL

description | TEXT | NULL

is_system_role | BOOLEAN | NOT NULL DEFAULT FALSE
A null tenant identifier may represent a platform-defined role. Tenant-specific roles belong to one tenant.

#### `permissions`

Column | Type | Constraints

id | UUID | PK

code | VARCHAR(120) | UNIQUE, NOT NULL

description | TEXT | NULL

#### `role_permissions`

Column | Type | Constraints

role_id | UUID | FK → roles

permission_id | UUID | FK → permissions
Primary key: `(role_id, permission_id)`.

#### `memberships`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

user_id | UUID | FK → users

role_id | UUID | FK → roles

status | VARCHAR(30) | NOT NULL

joined_at | TIMESTAMPTZ | NULL
Unique constraint: `(tenant_id, user_id)`.

Composite foreign keys or equivalent validation must ensure that a membership cannot reference a role belonging to another tenant.

## 7. Customer Tables

#### `customers`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

name | VARCHAR(200) | NOT NULL

email | VARCHAR(255) | NULL

status | VARCHAR(30) | NOT NULL

created_at | TIMESTAMPTZ | NOT NULL

updated_at | TIMESTAMPTZ | NOT NULL

archived_at | TIMESTAMPTZ | NULL

#### `customer_contacts`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

customer_id | UUID | NOT NULL

contact_type | VARCHAR(30) | NOT NULL

value | VARCHAR(255) | NOT NULL

normalized_value | VARCHAR(255) | NULL

is_primary | BOOLEAN | NOT NULL DEFAULT FALSE

verified_at | TIMESTAMPTZ | NULL
Foreign key: `(tenant_id, customer_id)` → `customers(tenant_id, id)`.

#### `customer_addresses`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

customer_id | UUID | NOT NULL

label | VARCHAR(80) | NULL

recipient_name | VARCHAR(200) | NOT NULL

address_line | TEXT | NOT NULL

city | VARCHAR(120) | NOT NULL

region | VARCHAR(120) | NULL

postal_code | VARCHAR(30) | NULL

country | CHAR(2) | NOT NULL

is_default | BOOLEAN | NOT NULL DEFAULT FALSE
All customer records must be tenant-scoped.

## 8. Product and Inventory Tables

#### `products`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

name | VARCHAR(200) | NOT NULL

description | TEXT | NULL

sku | VARCHAR(100) | NULL

status | VARCHAR(30) | NOT NULL

created_at | TIMESTAMPTZ | NOT NULL

updated_at | TIMESTAMPTZ | NOT NULL

archived_at | TIMESTAMPTZ | NULL

#### `product_variants`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

product_id | UUID | NOT NULL

sku | VARCHAR(100) | NULL

attributes | JSONB | NOT NULL

price_amount | BIGINT | NOT NULL

currency | CHAR(3) | NOT NULL

status | VARCHAR(30) | NOT NULL
Foreign key: `(tenant_id, product_id)` → `products(tenant_id, id)`.

#### `product_images`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

product_id | UUID | NOT NULL

storage_key | TEXT | NOT NULL

alt_text | VARCHAR(255) | NULL

position | INTEGER | NOT NULL DEFAULT 0

#### `inventory_locations`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

name | VARCHAR(150) | NOT NULL

location_type | VARCHAR(50) | NOT NULL

status | VARCHAR(30) | NOT NULL

#### `inventory_balances`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

inventory_location_id | UUID | NOT NULL

product_variant_id | UUID | NOT NULL

quantity_on_hand | INTEGER | NOT NULL

quantity_reserved | INTEGER | NOT NULL DEFAULT 0

updated_at | TIMESTAMPTZ | NOT NULL
Unique constraint: `(tenant_id, inventory_location_id, product_variant_id)`.

#### `stock_movements`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

inventory_location_id | UUID | NOT NULL

product_variant_id | UUID | NOT NULL

movement_type | VARCHAR(40) | NOT NULL

quantity_delta | INTEGER | NOT NULL

reference_type | VARCHAR(50) | NULL

reference_id | UUID | NULL

created_at | TIMESTAMPTZ | NOT NULL
Stock movements should be append-only under normal application operations.

## 9. Order Tables

#### `order_sources`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

name | VARCHAR(100) | NOT NULL

source_type | VARCHAR(50) | NOT NULL

configuration | JSONB | NOT NULL DEFAULT '{}'

status | VARCHAR(30) | NOT NULL

#### `orders`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

customer_id | UUID | NULL

order_source_id | UUID | NULL

order_number | VARCHAR(80) | NOT NULL

status | VARCHAR(40) | NOT NULL

currency | CHAR(3) | NOT NULL

subtotal_amount | BIGINT | NOT NULL

discount_amount | BIGINT | NOT NULL DEFAULT 0

shipping_amount | BIGINT | NOT NULL DEFAULT 0

grand_total_amount | BIGINT | NOT NULL

notes | TEXT | NULL

created_at | TIMESTAMPTZ | NOT NULL

updated_at | TIMESTAMPTZ | NOT NULL

archived_at | TIMESTAMPTZ | NULL
Unique constraint: `(tenant_id, order_number)`.

Foreign keys for `customer_id` and `order_source_id` must include tenant ownership validation.

#### `order_items`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

order_id | UUID | NOT NULL

product_id | UUID | NULL

product_variant_id | UUID | NULL

product_name_snapshot | VARCHAR(200) | NOT NULL

sku_snapshot | VARCHAR(100) | NULL

variant_snapshot | JSONB | NULL

quantity | INTEGER | NOT NULL

unit_price_amount | BIGINT | NOT NULL

discount_amount | BIGINT | NOT NULL DEFAULT 0

line_total_amount | BIGINT | NOT NULL
Foreign key: `(tenant_id, order_id)` → `orders(tenant_id, id)`.

Product references are optional to preserve imported or historical orders even when catalogue records are unavailable.

#### `order_address_snapshots`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

order_id | UUID | NOT NULL

address_type | VARCHAR(30) | NOT NULL

recipient_name | VARCHAR(200) | NOT NULL

phone | VARCHAR(50) | NULL

address_line | TEXT | NOT NULL

city | VARCHAR(120) | NOT NULL

region | VARCHAR(120) | NULL

postal_code | VARCHAR(30) | NULL

country | CHAR(2) | NOT NULL

#### `order_status_history`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

order_id | UUID | NOT NULL

previous_status | VARCHAR(40) | NULL

new_status | VARCHAR(40) | NOT NULL

changed_by | UUID | NULL

reason | TEXT | NULL

created_at | TIMESTAMPTZ | NOT NULL

#### `order_notes`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

order_id | UUID | NOT NULL

author_id | UUID | NULL

content | TEXT | NOT NULL

created_at | TIMESTAMPTZ | NOT NULL

## 10. Payment Tables

#### `payment_methods`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

name | VARCHAR(100) | NOT NULL

method_type | VARCHAR(40) | NOT NULL

provider_id | UUID | NULL

configuration | JSONB | NOT NULL DEFAULT '{}'

status | VARCHAR(30) | NOT NULL

#### `payments`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

order_id | UUID | NOT NULL

payment_method_id | UUID | NULL

amount | BIGINT | NOT NULL

currency | CHAR(3) | NOT NULL

status | VARCHAR(40) | NOT NULL

external_reference | VARCHAR(255) | NULL

paid_at | TIMESTAMPTZ | NULL

created_at | TIMESTAMPTZ | NOT NULL

#### `payment_reconciliations`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

payment_id | UUID | NOT NULL

expected_amount | BIGINT | NOT NULL

collected_amount | BIGINT | NOT NULL

difference | BIGINT | NOT NULL

status | VARCHAR(40) | NOT NULL

reconciled_by | UUID | NULL

reconciled_at | TIMESTAMPTZ | NULL

#### `refunds`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

payment_id | UUID | NOT NULL

return_id | UUID | NULL

amount | BIGINT | NOT NULL

currency | CHAR(3) | NOT NULL

status | VARCHAR(40) | NOT NULL

processed_at | TIMESTAMPTZ | NULL

## 11. Shipment and Fulfilment Tables

#### `integration_providers`

Column | Type | Constraints

id | UUID | PK

name | VARCHAR(120) | NOT NULL

provider_type | VARCHAR(50) | NOT NULL

status | VARCHAR(30) | NOT NULL

#### `integration_accounts`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

provider_id | UUID | FK → integration_providers

name | VARCHAR(120) | NOT NULL

external_account_reference | VARCHAR(255) | NULL

credentials_reference | TEXT | NULL

status | VARCHAR(30) | NOT NULL

connected_at | TIMESTAMPTZ | NULL

disconnected_at | TIMESTAMPTZ | NULL

#### `shipments`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

order_id | UUID | NOT NULL

integration_account_id | UUID | NULL

tracking_number | VARCHAR(150) | NULL

status | VARCHAR(40) | NOT NULL

shipping_cost_amount | BIGINT | NULL

currency | CHAR(3) | NULL

created_at | TIMESTAMPTZ | NOT NULL

delivered_at | TIMESTAMPTZ | NULL

#### `shipment_items`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

shipment_id | UUID | NOT NULL

order_item_id | UUID | NOT NULL

quantity | INTEGER | NOT NULL

#### `shipment_events`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

shipment_id | UUID | NOT NULL

previous_status | VARCHAR(40) | NULL

new_status | VARCHAR(40) | NOT NULL

event_code | VARCHAR(100) | NULL

description | TEXT | NULL

event_timestamp | TIMESTAMPTZ | NOT NULL

source | VARCHAR(40) | NOT NULL

external_event_id | VARCHAR(255) | NULL
External event identifiers should be unique within their provider account or the appropriate external event scope, not globally.

#### `shipment_address_snapshots`
Preserves the recipient and delivery destination associated with the shipment.

It should contain the same essential address information as the order snapshot, with shipment-specific historical ownership.

## 12. Returns Tables

#### `returns`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

order_id | UUID | NOT NULL

status | VARCHAR(40) | NOT NULL

reason | TEXT | NULL

requested_at | TIMESTAMPTZ | NOT NULL

resolved_at | TIMESTAMPTZ | NULL

#### `return_items`

Column | Type | Constraints

id | UUID | PK

tenant_id | UUID | FK → tenants

return_id | UUID | NOT NULL

order_item_id | UUID | NOT NULL

quantity | INTEGER | NOT NULL

condition | VARCHAR(40) | NULL

resolution | VARCHAR(40) | NULL

## 13. Integration and Synchronization Tables

#### `integration_syncs`
Stores synchronization executions, including partial failures.

Fields:

- `id`
- `tenant_id`
- `integration_account_id`
- `operation_type`
- `status`
- `started_at`
- `completed_at`
- `records_processed`
- `records_failed`
- `error_summary`

#### `external_references`
Maps internal entities to external provider identifiers.

Fields:

- `id`
- `tenant_id`
- `integration_account_id`
- `entity_type`
- `internal_entity_id`
- `external_reference`
- `created_at`
Recommended unique constraint:

`(integration_account_id, entity_type, external_reference)`

This allows the same tracking code to exist in different provider accounts without accidental identity collisions.

#### `integration_webhook_events`
Stores minimal processing metadata for incoming webhook events.

Fields:

- `id`
- `tenant_id`
- `integration_account_id`
- `external_event_id`
- `event_type`
- `received_at`
- `processed_at`
- `processing_status`
- `error_summary`
Raw external payloads should not be retained by default. If temporary payload retention is required for troubleshooting, it must have explicit security, access and deletion policies.

## 14. Module and Configuration Tables

#### `modules`
Defines available platform modules.

Fields:

- `id`
- `code`
- `name`
- `description`
- `status`

#### `tenant_modules`
Stores module activation per tenant.

Fields:

- `id`
- `tenant_id`
- `module_id`
- `status`
- `configuration`
- `activated_at`
Unique constraint: `(tenant_id, module_id)`.

#### `business_settings`
Stores validated tenant configuration.

Fields:

- `id`
- `tenant_id`
- `setting_key`
- `setting_value`
- `updated_at`
Unique constraint: `(tenant_id, setting_key)`.

## 15. Audit and Automation Tables

#### `audit_logs`
Stores important platform and business actions.

Fields:

- `id`
- `tenant_id` (nullable for platform-level actions)
- `actor_id`
- `action`
- `entity_type`
- `entity_id`
- `metadata`
- `created_at`
Audit records must not contain passwords, access tokens, full payment credentials or unnecessary sensitive personal data.

#### `automation_rules`
Stores configured automation rules.

Fields:

- `id`
- `tenant_id`
- `name`
- `trigger_type`
- `conditions`
- `actions`
- `status`
- `created_at`
- `updated_at`

#### `automation_executions`
Stores automation execution history.

Fields:

- `id`
- `tenant_id`
- `automation_rule_id`
- `status`
- `trigger_reference`
- `started_at`
- `completed_at`
- `result_summary`

## 16. Tenant Isolation Strategy
Tenant isolation is one of the most important database requirements.

### 16.1 Tenant identifiers
Tenant-owned tables should include `tenant_id`, even when tenant ownership could technically be inferred through a parent relationship.

This improves:

- Query clarity.
- Index design.
- Authorization checks.
- Composite foreign-key enforcement.
- Row-Level Security compatibility.

### 16.2 Composite foreign keys
For tenant-owned relationships, use composite keys where appropriate.

Example:

```
ALTER TABLE customers
ADD CONSTRAINT customers_tenant_id_id_unique
UNIQUE (tenant_id, id);

ALTER TABLE orders
ADD CONSTRAINT orders_customer_same_tenant_fk
FOREIGN KEY (tenant_id, customer_id)
REFERENCES customers (tenant_id, id);
```
This prevents an order from referencing a customer belonging to another tenant.

The same principle applies to other tenant-owned relationships.

### 16.3 Row-Level Security
PostgreSQL Row-Level Security should be evaluated as an additional isolation layer.

When enabled:

- Tenant context must be established for every database transaction.
- Tenant policies must cover all tenant-owned tables.
- Connection pooling must not leak tenant context between requests.
- Application database roles must not bypass policies.
- Platform administration must use a separate, carefully controlled access path.
RLS is defense in depth, not a replacement for application authorization.

### 16.4 Isolation testing
Automated tests must verify that:

- Tenant A cannot read Tenant B's orders.
- Tenant A cannot modify Tenant B's customers.
- Tenant A cannot reference Tenant B's products.
- Tenant A cannot access another tenant's integration credentials.
- Tenant switching requires valid membership.
- Background jobs cannot process records outside their authorized tenant scope.

## 17. Indexing Strategy
Indexes must support common operational queries without adding unnecessary write overhead.

Initial index candidates:

Table | Index | Purpose

tenants | `slug` | Workspace identification

memberships | `(tenant_id, user_id)` | Membership lookup

customers | `(tenant_id, created_at)` | Customer listing

customer_contacts | `(tenant_id, normalized_value)` | Customer matching

orders | `(tenant_id, created_at)` | Order listing

orders | `(tenant_id, status, created_at)` | Status filtering

orders | `(tenant_id, customer_id, created_at)` | Customer order history

orders | `(tenant_id, order_number)` | Order lookup

shipments | `(tenant_id, tracking_number)` | Tracking lookup

shipments | `(tenant_id, status, created_at)` | Shipment filtering

shipment_events | `(shipment_id, event_timestamp)` | Shipment timeline

integration_syncs | `(tenant_id, started_at)` | Synchronization history

external_references | `(integration_account_id, entity_type, external_reference)` | External record lookup

audit_logs | `(tenant_id, created_at)` | Audit history
Additional indexes must be based on real query patterns and execution plans.

## 18. Monetary Data Strategy
All monetary fields must use a consistent representation.

The initial proposal is to store monetary values as integer minor units using `BIGINT`.

Examples:

- A value of 25.500 TND can be stored as 25500 millimes.
- A value of 19.99 EUR can be stored as 1999 cents.
Every monetary record must include a currency code.

The application must use currency-aware conversion and formatting rules.

It must not assume that all currencies have two decimal places.

Order totals should be calculated using deterministic server-side logic.

Rounding rules must be documented per currency and payment context.

## 19. Data Lifecycle and Deletion Policies
Deletion behavior must be explicit.

Entity | Recommended policy

Tenant | Deactivation and controlled deletion workflow

User | Deactivation, with historical actor references preserved

Customer | Archive or privacy-controlled anonymization

Product | Archive rather than cascade deletion

Order | Preserve historical record

Payment | Preserve financial history

Shipment | Preserve shipment and event history

Integration account | Disconnect while preserving historical references

Audit log | Restricted append-only retention

Temporary import data | Controlled cleanup policy
Foreign-key deletion behavior must not accidentally erase business history.

Archiving must be consistently applied to normal views, search, exports and operational workflows.

Permanent deletion must follow applicable legal and privacy obligations.

## 20. Database Transactions and Concurrency
Important operations must be transactional.

Examples:

- Creating an order and its items.
- Recording a payment.
- Creating a shipment and its item allocations.
- Updating inventory balances.
- Registering a return and its item records.
Concurrent operations must not cause inconsistent balances or duplicate records.

The application should use:

- Database transactions.
- Unique constraints.
- Appropriate locking or atomic updates.
- Optimistic concurrency where appropriate.
- Idempotency keys for retryable external operations.

## 21. Background Jobs and Transactional Outbox
The database may contain an `outbox_events` table to support reliable event publication.

Suggested fields:

- `id`
- `tenant_id`
- `event_type`
- `aggregate_type`
- `aggregate_id`
- `payload`
- `created_at`
- `published_at`
- `processing_status`
The application writes the business change and outbox event in the same database transaction.

A worker publishes or processes the event later.

This avoids losing important asynchronous work when the application fails between committing a transaction and scheduling a job.

Outbox processing must be idempotent.

## 22. Migration Strategy
Database changes must be version-controlled.

Every migration must:

1. Have a unique ordered identifier.
2. Be reviewed.
3. Be tested against a development database.
4. Preserve existing data unless an approved migration explicitly changes it.
5. Include a rollback or recovery strategy where practical.
6. Be applied through controlled deployment procedures.
Production migrations must never be tested against disposable assumptions or executed casually.

Destructive schema changes require explicit review and backup verification.

## 23. Backup and Recovery
The production database must have:

- Automated backups.
- Defined retention periods.
- Access restrictions.
- Backup integrity monitoring.
- Documented restoration procedures.
- Periodic restoration tests.
The project must eventually define:

- Recovery Point Objective (RPO).
- Recovery Time Objective (RTO).
- Backup frequency.
- Backup retention.
- Disaster recovery responsibilities.
A backup is not considered reliable until restoration has been tested.

## 24. Database Acceptance Criteria
The database design is ready for implementation when:

- Every core entity has a defined table.
- Primary and foreign keys are documented.
- Tenant-owned records have explicit ownership.
- Cross-tenant relationships are prevented.
- Historical snapshots are represented.
- Financial amounts and currencies are consistent.
- Shipment events and integration history are preserved.
- Deletion policies are explicit.
- Common query patterns have index candidates.
- Transactions and concurrency requirements are identified.
- Migrations and backup procedures are defined.
- Isolation tests are included in the development plan.

## 25. Open Decisions
The following remain subject to implementation validation:

1. Final UUID generation strategy.
2. ORM and migration tooling.
3. PostgreSQL RLS deployment strategy.
4. Exact monetary conversion and rounding implementation.
5. Customer contact uniqueness and matching policies.
6. Whether subscription billing tables are needed in the first pilot.
7. Outbox and job-processing implementation.
8. Audit retention and privacy policies.
9. Database hosting and backup configuration.
10. Whether additional workspace-level scoping is required for branch operations.

## 26. Final Principle
The database is the authoritative source of operational truth.

It must preserve business history, enforce tenant boundaries, support reliable transactions and remain flexible enough to accommodate different business workflows.

**Protect the data. Preserve the history. Enforce ownership. Design for change.**