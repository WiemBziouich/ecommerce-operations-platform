# E-commerce Operations Platform

## Domain Model
**Document:** 05 — Domain Model
**Version:** 0.1
**Status:** Initial Domain Specification
**Date:** December 2026

---

## 1. Purpose
This document defines the core business entities, their responsibilities, relationships, and essential business rules.

The domain model provides a shared vocabulary for product development. It must remain independent of specific frontend frameworks, database implementations, and external providers.

The model is designed to support:

- Multiple independent businesses.
- Configurable business workflows.
- Optional storefronts.
- Multiple order sources.
- Customer and order history.
- Different payment methods.
- Multiple shipments and delivery providers.
- Inventory and product variants.
- Returns and exchanges.
- Operational reporting.
- Future automation and integrations.

## 2. Domain Design Principles

### 2.1 Business ownership
Every business-owned record must belong to a specific tenant, either directly or through a clearly defined parent relationship.

### 2.2 Separation of responsibilities
Different business concepts must have independent identities and lifecycles.

For example:

- An order describes a commercial transaction.
- A payment describes a financial transaction or collection.
- A shipment describes fulfilment and delivery.
- A return describes a post-purchase return or exchange process.

### 2.3 Historical integrity
Important operational changes must remain traceable.

Changing a customer's phone number must not rewrite historical shipment information.

Changing an order's current status must not erase previous status transitions.

### 2.4 Configurable workflows
The domain must support different business practices without introducing a separate implementation for each tenant.

### 2.5 Extensibility
New payment providers, carriers, order sources, and optional modules must be added without redesigning the core domain.

## 3. Domain Boundaries
The platform contains the following major domains:

Domain | Responsibility

Platform Management | Tenant registration, platform administration and subscriptions

Identity and Access | Users, memberships, roles and permissions

Business Configuration | Workspace settings and module activation

Customer Management | Customer identities and business relationships

Product Management | Products, variants and catalogues

Order Management | Orders, items, sources and order lifecycle

Inventory Management | Stock levels and movements

Payment Management | Payment methods, transactions and reconciliation

Fulfilment | Shipments, tracking and delivery history

Returns Management | Returns, exchanges and refunds

Integrations | External provider accounts and synchronization

Analytics | Operational metrics and reporting

Automation | Configurable rules and execution history

Audit | Historical records of important actions

## 4. Core Entities

### 4.1 Platform and tenant entities

#### Tenant
Represents an independent business using the SaaS platform.

Attributes:

- `id`
- `name`
- `slug`
- `legal_name` (optional)
- `business_type`
- `status`
- `created_at`
- `updated_at`
Responsibilities:

- Own business data.
- Define the business workspace.
- Control tenant-level configuration.
- Provide the isolation boundary for business operations.
A tenant must never access another tenant's operational records.

#### Workspace
Represents the operational environment through which a tenant uses the platform.

Attributes:

- `id`
- `tenant_id`
- `name`
- `status`
- `created_at`
The initial product may implement one primary workspace per tenant.

The distinction allows future support for multiple branches, teams, or operational environments without redefining the tenant concept.

#### Subscription
Represents the commercial relationship between a tenant and the SaaS platform.

Attributes:

- `id`
- `tenant_id`
- `plan_id`
- `status`
- `started_at`
- `current_period_start`
- `current_period_end`
- `cancelled_at`
Subscription billing and entitlements are separate from the operational business modules.

#### Plan
Defines a commercial subscription offering.

Attributes:

- `id`
- `name`
- `description`
- `price`
- `billing_interval`
- `limits`
- `status`
Plan restrictions must be enforced through explicit entitlements rather than scattered hardcoded conditions.

### 4.2 Identity and access entities

#### User
Represents an authenticated human identity.

Attributes:

- `id`
- `email`
- `password_hash` (when using local authentication)
- `display_name`
- `status`
- `created_at`
- `last_login_at`
A user is not automatically a member of every tenant.

#### Membership
Connects a user to a tenant or workspace.

Attributes:

- `id`
- `user_id`
- `tenant_id`
- `role_id`
- `status`
- `joined_at`
One user may have memberships in multiple businesses.

Permissions must be evaluated in the context of the active tenant.

#### Role
Defines a named collection of permissions.

Examples:

- Owner.
- Manager.
- Operations Employee.
- Viewer.

#### Permission
Defines an authorized action on a resource.

Examples:

- `orders.read`
- `orders.create`
- `orders.update`
- `orders.cancel`
- `shipments.read`
- `shipments.update`
- `payments.reconcile`
- `settings.manage`
- `employees.invite`
Role assignment and permission evaluation must be tenant-aware.

### 4.3 Customer entities

#### Customer
Represents a customer relationship within a specific business.

Attributes:

- `id`
- `tenant_id`
- `name`
- `email` (optional)
- `created_at`
- `updated_at`
- `status`
Customer records are tenant-scoped.

The same person may exist as separate customer records in different businesses.

The initial design must not assume a global shared customer database across tenants.

#### CustomerContact
Represents a customer's contact details.

Attributes:

- `id`
- `customer_id`
- `type`
- `value`
- `normalized_value`
- `is_primary`
- `verified_at`
Supported contact types may include:

- Phone.
- Email.
- Other configurable contact channels.
A customer may have multiple contact methods.

#### CustomerAddress
Represents a customer's saved address.

Attributes:

- `id`
- `customer_id`
- `label`
- `recipient_name`
- `address_line`
- `city`
- `region`
- `postal_code`
- `country`
- `is_default`
Addresses must not be assumed permanent.

Historical orders and shipments must preserve the address information used at the time of the transaction.

#### CustomerActivity
Represents relevant customer-related operational activity.

Examples:

- Order placed.
- Shipment delivered.
- Return registered.
- Customer contact updated.
Activity history must be traceable to its source record.

### 4.4 Product and inventory entities

#### Product
Represents a sellable item managed by a business.

Attributes:

- `id`
- `tenant_id`
- `name`
- `description`
- `sku` (optional)
- `status`
- `created_at`
- `updated_at`

#### ProductVariant
Represents a specific sellable variation of a product.

Examples:

- Size.
- Color.
- Material.
Attributes:

- `id`
- `product_id`
- `sku`
- `attributes`
- `price`
- `status`
Variants should be optional where a product does not require variations.

#### ProductImage
Represents an image associated with a product.

Attributes:

- `id`
- `product_id`
- `storage_key`
- `alt_text`
- `position`

#### InventoryLocation
Represents a warehouse, store, or other location where stock is held.

Attributes:

- `id`
- `tenant_id`
- `name`
- `location_type`
- `status`

#### InventoryBalance
Represents the current quantity of a product or variant at an inventory location.

Attributes:

- `id`
- `tenant_id`
- `inventory_location_id`
- `product_variant_id`
- `quantity_on_hand`
- `quantity_reserved`
- `updated_at`

#### StockMovement
Represents a recorded inventory change.

Attributes:

- `id`
- `tenant_id`
- `product_variant_id`
- `inventory_location_id`
- `movement_type`
- `quantity`
- `reference_type`
- `reference_id`
- `created_at`
Stock movements provide traceability for adjustments, reservations, sales, returns, and restocking.

### 4.5 Order entities

#### Order
Represents a customer's purchase request.

Attributes:

- `id`
- `tenant_id`
- `customer_id` (optional)
- `order_number`
- `source_id`
- `status`
- `currency`
- `subtotal`
- `discount_total`
- `shipping_total`
- `grand_total`
- `notes`
- `created_at`
- `updated_at`
An order may originate from:

- The platform storefront.
- Manual business entry.
- Social commerce.
- An external commerce platform.
- An imported file.
- Another configured channel.
Guest checkout must be supported.

A guest order may initially exist without a registered customer account.

The platform may associate it with a tenant-specific customer profile through controlled customer matching.

#### OrderItem
Represents one line item in an order.

Attributes:

- `id`
- `order_id`
- `product_id` (optional)
- `product_variant_id` (optional)
- `product_name_snapshot`
- `sku_snapshot`
- `variant_snapshot`
- `quantity`
- `unit_price`
- `discount_amount`
- `line_total`
Historical item snapshots must remain meaningful even if the original product is later modified or removed from the active catalogue.

#### OrderSource
Represents a configured source through which orders enter a business.

Examples:

- Website.
- Instagram.
- Facebook.
- Manual entry.
- External marketplace.
- CSV import.
Attributes:

- `id`
- `tenant_id`
- `name`
- `source_type`
- `configuration`
- `status`

#### OrderAddressSnapshot
Represents the delivery or billing address captured at the time of order creation.

Attributes:

- `id`
- `order_id`
- `address_type`
- `recipient_name`
- `phone`
- `address_line`
- `city`
- `region`
- `postal_code`
- `country`
These snapshots must not change automatically when a customer's saved address changes.

#### OrderStatusHistory
Records changes to an order's status.

Attributes:

- `id`
- `order_id`
- `previous_status`
- `new_status`
- `changed_by`
- `reason`
- `created_at`

#### OrderNote
Stores internal operational notes associated with an order.

Attributes:

- `id`
- `order_id`
- `author_id`
- `content`
- `created_at`
Internal notes must not automatically become visible to storefront customers.

### 4.6 Payment entities

#### PaymentMethod
Represents a payment method configured by a business.

Examples:

- Cash on Delivery.
- Bank Transfer.
- Card Payment.
- Digital Wallet.
Attributes:

- `id`
- `tenant_id`
- `name`
- `method_type`
- `provider_id` (optional)
- `configuration`
- `status`

#### Payment
Represents a payment record associated with an order.

Attributes:

- `id`
- `tenant_id`
- `order_id`
- `payment_method_id`
- `amount`
- `currency`
- `status`
- `paid_at`
- `external_reference`
One order may have multiple payment records.

Payment records must be distinct from the order's overall status.

#### PaymentReconciliation
Represents the process of comparing expected and collected payments.

Attributes:

- `id`
- `tenant_id`
- `payment_id`
- `expected_amount`
- `collected_amount`
- `difference`
- `status`
- `reconciled_by`
- `reconciled_at`
This entity is particularly relevant for cash-on-delivery operations.

### 4.7 Fulfilment and shipment entities

#### Shipment
Represents a physical package or delivery assignment.

Attributes:

- `id`
- `tenant_id`
- `order_id`
- `provider_account_id`
- `tracking_number`
- `status`
- `shipping_cost`
- `created_at`
- `delivered_at`
An order may have multiple shipments.

A shipment belongs to a specific provider account when it is managed externally.

#### ShipmentItem
Connects an order item to a shipment.

Attributes:

- `id`
- `shipment_id`
- `order_item_id`
- `quantity`
This supports partial fulfilment.

#### ShipmentEvent
Represents a shipment status event.

Attributes:

- `id`
- `shipment_id`
- `previous_status`
- `new_status`
- `event_code`
- `description`
- `event_timestamp`
- `source`
- `external_event_id`
Events must preserve the history of delivery activity.

Repeated synchronization of the same external event must not create duplicate history records.

#### ShipmentAddressSnapshot
Preserves the destination address and recipient details used by a specific shipment.

A shipment must not rely on a customer's current address as its historical delivery destination.

### 4.8 Returns and exchanges entities

#### Return
Represents a request or process to return purchased items.

Attributes:

- `id`
- `tenant_id`
- `order_id`
- `status`
- `reason`
- `requested_at`
- `resolved_at`

#### ReturnItem
Represents an item and quantity involved in a return.

Attributes:

- `id`
- `return_id`
- `order_item_id`
- `quantity`
- `condition`
- `resolution`
Possible resolutions:

- Refund.
- Exchange.
- Restock.
- No restock.
- Other configured resolution.

#### Refund
Represents money returned to a customer.

Attributes:

- `id`
- `tenant_id`
- `payment_id`
- `return_id` (optional)
- `amount`
- `currency`
- `status`
- `processed_at`
A return does not automatically imply that a refund has been completed.

### 4.9 Integration entities

#### IntegrationProvider
Represents an available external service.

Examples:

- Delivery companies.
- Payment gateways.
- Commerce platforms.
- Notification providers.
Attributes:

- `id`
- `name`
- `provider_type`
- `status`

#### IntegrationAccount
Represents a tenant-specific connection to an external provider account.

Attributes:

- `id`
- `tenant_id`
- `provider_id`
- `name`
- `external_account_reference`
- `credentials_reference`
- `status`
- `connected_at`
- `disconnected_at`
The actual credentials must be stored securely outside ordinary business records.

An integration account represents a specific provider account, not merely a provider name.

This distinction is important when a business changes delivery accounts over time.

#### IntegrationSync
Represents a synchronization execution.

Attributes:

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

#### ExternalReference
Maps an internal platform entity to an external provider record.

Attributes:

- `id`
- `tenant_id`
- `integration_account_id`
- `entity_type`
- `internal_entity_id`
- `external_reference`
- `created_at`
Uniqueness must be scoped to the integration account and entity type where appropriate.

Two different provider accounts may legitimately use the same external tracking code.

### 4.10 Platform configuration entities

#### Module
Represents a capability available in the SaaS platform.

Examples:

- Orders.
- Inventory.
- Shipping.
- Analytics.
- Storefront.

#### TenantModule
Represents the activation and configuration of a module for a specific tenant.

Attributes:

- `id`
- `tenant_id`
- `module_id`
- `status`
- `configuration`
- `activated_at`
Module dependencies must be explicit.

A tenant must not be forced to activate an unrelated module to use a core business workflow.

#### BusinessSetting
Represents configurable tenant-level settings.

Attributes:

- `id`
- `tenant_id`
- `key`
- `value`
- `updated_at`
Frequently used settings should be represented by validated, typed structures rather than arbitrary unvalidated values.

### 4.11 Audit and automation entities

#### AuditLog
Records important actions performed in the system.

Attributes:

- `id`
- `tenant_id` (optional for platform-level actions)
- `actor_id`
- `action`
- `entity_type`
- `entity_id`
- `metadata`
- `created_at`
Examples:

- Order updated.
- Payment reconciled.
- Employee invited.
- Integration connected.
- Module activated.
Audit records must be protected against unauthorized modification.

#### AutomationRule
Represents a configurable business rule.

Attributes:

- `id`
- `tenant_id`
- `name`
- `trigger`
- `conditions`
- `actions`
- `status`

#### AutomationExecution
Represents one execution of an automation rule.

Attributes:

- `id`
- `tenant_id`
- `automation_rule_id`
- `status`
- `trigger_reference`
- `started_at`
- `completed_at`
- `result_summary`
Automation executions must be traceable and must not bypass normal authorization and domain rules.

## 5. Main Entity Relationships
The following relationships describe the initial domain structure.

Relationship | Cardinality

Tenant → Workspace | One-to-many

Tenant → Membership | One-to-many

User → Membership | One-to-many

Role → Membership | One-to-many

Tenant → Customer | One-to-many

Customer → CustomerContact | One-to-many

Customer → CustomerAddress | One-to-many

Tenant → Product | One-to-many

Product → ProductVariant | One-to-many

Product → ProductImage | One-to-many

Tenant → Order | One-to-many

Customer → Order | One-to-many, optional customer association

Order → OrderItem | One-to-many

Order → Payment | One-to-many

Order → Shipment | One-to-many

Shipment → ShipmentEvent | One-to-many

Shipment → ShipmentItem | One-to-many

Order → Return | One-to-many

Return → ReturnItem | One-to-many

Payment → Refund | One-to-many

Tenant → IntegrationAccount | One-to-many

IntegrationAccount → IntegrationSync | One-to-many

IntegrationAccount → ExternalReference | One-to-many

Tenant → TenantModule | One-to-many

Tenant → AuditLog | One-to-many

## 6. Domain Relationship Diagram

```
erDiagram
    TENANT ||--o{ WORKSPACE : owns
    TENANT ||--o{ MEMBERSHIP : has
    USER ||--o{ MEMBERSHIP : joins
    ROLE ||--o{ MEMBERSHIP : assigns

    TENANT ||--o{ CUSTOMER : manages
    CUSTOMER ||--o{ CUSTOMER_CONTACT : has
    CUSTOMER ||--o{ CUSTOMER_ADDRESS : saves
    CUSTOMER o|--o{ ORDER : places

    TENANT ||--o{ PRODUCT : owns
    PRODUCT ||--o{ PRODUCT_VARIANT : contains
    PRODUCT ||--o{ PRODUCT_IMAGE : displays

    TENANT ||--o{ ORDER : receives
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--o{ PAYMENT : has
    ORDER ||--o{ SHIPMENT : fulfils
    ORDER ||--o{ RETURN : receives

    SHIPMENT ||--o{ SHIPMENT_EVENT : records
    SHIPMENT ||--o{ SHIPMENT_ITEM : contains
    ORDER_ITEM ||--o{ SHIPMENT_ITEM : allocated_to

    PAYMENT ||--o{ REFUND : produces
    RETURN ||--o{ RETURN_ITEM : contains

    TENANT ||--o{ INTEGRATION_ACCOUNT : connects
    INTEGRATION_ACCOUNT ||--o{ INTEGRATION_SYNC : executes
    INTEGRATION_ACCOUNT ||--o{ EXTERNAL_REFERENCE : maps

    TENANT ||--o{ TENANT_MODULE : enables
    TENANT ||--o{ AUDIT_LOG : records
```
The diagram is conceptual. It does not represent every foreign key or optional relationship.

## 7. Important Business Invariants
The following rules must always hold.

### 7.1 Tenant isolation

- Every tenant-owned entity must be associated with exactly one tenant, directly or through a verified ownership chain.
- Cross-tenant references must be rejected.
- External references must not be globally unique when their scope is actually one provider account.

### 7.2 Orders

- An order must preserve its original item, price and address snapshots.
- An order may exist without a registered customer profile.
- An order may have multiple shipments.
- An order's commercial total must be consistent with its line items, discounts, shipping and adjustments.
- Cancelled orders must not silently disappear from history.

### 7.3 Payments

- Payment records must not be confused with order status.
- A refund must reference a valid payment.
- Reconciliation must preserve expected and collected values.
- Financial history must not be silently overwritten.

### 7.4 Shipments

- Shipment status history must be preserved.
- Each shipment must retain its provider-account identity.
- A shipment status update must not rewrite the order's unrelated payment state.
- Repeated external events must be handled idempotently.
- A delivered shipment should not automatically block a future order from the same customer.

### 7.5 Customer identity

- Customer matching must not rely exclusively on a name.
- Phone and email normalization must be handled carefully.
- Customer merging must be explicit and auditable.
- Historical order snapshots must remain intact after profile changes.

### 7.6 Inventory

- Stock changes must have traceable movements.
- Reservations and physical stock must be represented separately.
- Inventory updates must not produce negative stock unless the business explicitly permits it.

### 7.7 Returns

- Returned quantities must not exceed the quantities originally purchased, accounting for previous returns.
- A return must not automatically imply a completed refund.
- Restocking must depend on the recorded resolution and product condition.

## 8. Customer Matching and Duplicate Detection
Customer matching is an operational assistance feature, not a universal identity guarantee.

Potential matching signals include:

- Normalized phone number.
- Email address.
- Name similarity.
- Delivery address.
- Historical order records.
The system should distinguish between:

1. A confirmed existing customer.
2. A probable customer match.
3. A possible duplicate.
4. An unrelated customer.
Duplicate warnings must provide an explanation.

Examples:

- Existing customer has an undelivered shipment.
- A recent order is already being processed.
- A previous shipment was returned.
- Another order was recently placed using the same contact details.
A delivered shipment alone must not be treated as a reason to block a new order.

No automatic rejection of an order should occur solely because a matching customer record exists.

## 9. Data Lifecycle and Historical Integrity
The domain must support controlled data lifecycle operations.

Important distinctions:

- Active: currently used in normal workflows.
- Archived: retained but excluded from normal active views.
- Deleted: removed according to an approved retention and deletion policy.
Archiving and restoration must not destroy business history.

Permanent deletion must respect legal, financial, privacy and operational retention requirements.

Historical shipment events, financial records and audit records require appropriate protection.

## 10. Domain Events
The following events are proposed for important business operations:

Event | Trigger

TenantCreated | A business is registered

MembershipCreated | A user joins a workspace

TenantModuleActivated | A module is enabled

CustomerCreated | A customer profile is created

OrderCreated | An order is registered

OrderStatusChanged | An order changes state

PaymentRecorded | A payment is recorded

PaymentReconciled | A payment is reconciled

ShipmentCreated | A shipment is registered

ShipmentStatusChanged | Shipment status changes

ReturnRegistered | A return is opened

RefundProcessed | A refund is completed

IntegrationSyncCompleted | A synchronization finishes
Events should represent meaningful domain changes, not every database update.

## 11. Initial Domain Scope

### P0 — Required for the operational foundation

- Tenant.
- Workspace.
- User.
- Membership.
- Role and Permission.
- TenantModule.
- Customer.
- CustomerContact.
- CustomerAddress.
- Order.
- OrderItem.
- OrderSource.
- OrderAddressSnapshot.
- OrderStatusHistory.
- PaymentMethod.
- Payment.
- Shipment.
- ShipmentEvent.
- IntegrationProvider.
- IntegrationAccount.
- IntegrationSync.
- ExternalReference.
- AuditLog.

### P1 — Important expansion

- Product.
- ProductVariant.
- ProductImage.
- InventoryLocation.
- InventoryBalance.
- StockMovement.
- ShipmentItem.
- PaymentReconciliation.
- Return.
- ReturnItem.
- Refund.
- CustomerActivity.
- OrderNote.

### P2 — Advanced capabilities

- Subscription.
- Plan and entitlement management.
- AutomationRule.
- AutomationExecution.
- Advanced analytics entities.
- Multi-warehouse optimization.
- Advanced customer segmentation.
The scope is a proposed implementation priority, not a restriction on future product capabilities.

## 12. Open Domain Decisions
The following require validation before implementation:

1. Whether a tenant can have multiple workspaces in the first commercial release.
2. Whether customer records should support multiple identities or contact histories.
3. How guest orders are matched to customer profiles.
4. Whether one order can have multiple currencies or must use one currency throughout.
5. How exchange workflows should represent replacement orders.
6. How stock reservations behave during order cancellation.
7. How shipment reconciliation handles provider accounts that have been deactivated.
8. How long historical integration events should be retained.
9. Which subscription and entitlement rules apply to the first paid plan.
10. Which entity fields must support localization.

## 13. Acceptance Criteria
The domain model is ready for database design when:

- Every major business concept has a clear responsibility.
- Tenant ownership is defined.
- Entity relationships and cardinalities are documented.
- Orders, payments, shipments and returns have separate lifecycles.
- Historical snapshots are defined.
- External references are account-scoped.
- Customer matching rules are documented.
- Important business invariants are explicit.
- P0 entities are sufficiently stable for initial schema design.
- Open decisions are recorded rather than silently assumed.

## 14. Final Principle
The domain model must represent the real operational life of an e-commerce business, not merely the structure of one existing application.

The system must preserve the distinction between people, businesses, orders, money, products and deliveries.

**Model the business correctly first. Build the database around that model second.**