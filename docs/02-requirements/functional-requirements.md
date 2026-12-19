# Functional Requirements

Canonical specification: [Product Requirements](product-requirements.md).

# 3. Functional Requirements
Requirements are assigned priorities:

- **P0:** Essential foundation or initial operational release.
- **P1:** Important capability for subsequent releases.
- **P2:** Advanced or optional capability.

## 3.1 SaaS Workspace Management

### FR-WKS-001 — Business registration
**Priority:** P0

The system shall allow a business to create a workspace.

The workspace shall contain:

- Business identity.
- Contact information.
- Country and region.
- Default currency.
- Time zone.
- Locale and language preferences.
- Business configuration.
Acceptance criteria:

- A workspace receives a unique identifier.
- Workspace ownership is established.
- Default settings are initialized.
- Data belonging to another workspace cannot be accessed.

### FR-WKS-002 — Tenant isolation
**Priority:** P0

Every business-owned record shall be associated with the appropriate workspace.

Acceptance criteria:

- A user cannot access another workspace's records by changing an identifier or request parameter.
- Authorization is enforced on the server.
- Background jobs preserve tenant context.
- Tenant isolation is covered by automated tests.

### FR-WKS-003 — Employee management
**Priority:** P0

Business owners shall be able to invite employees and manage their access.

Acceptance criteria:

- Invitations are associated with one workspace.
- Access can be revoked.
- Employee roles and permissions are enforced.
- Sensitive actions are recorded.

### FR-WKS-004 — Module configuration
**Priority:** P0

A business owner shall be able to activate or deactivate available modules according to its subscription and dependencies.

Acceptance criteria:

- Disabled modules are not available as active business workflows.
- Existing data is preserved when a module is disabled.
- Module dependencies are checked.
- Re-enabling a module does not silently duplicate records.

### FR-WKS-005 — Business configuration
**Priority:** P0

Businesses shall be able to configure operational settings such as:

- Currency.
- Language.
- Time zone.
- Contact information.
- Address.
- Payment methods.
- Delivery providers.
- Order numbering preferences.
- Relevant workflow settings.

## 3.2 Order Management

### FR-ORD-001 — Centralized order records
**Priority:** P0

The platform shall maintain a central order record regardless of the order's origin.

Potential order sources:

- Integrated storefront.
- External e-commerce website.
- Social-commerce channels.
- Marketplace integrations.
- Manual entry.
- Supported API integrations.
Every order shall record its origin.

### FR-ORD-002 — Manual order creation
**Priority:** P0

Authorized employees shall be able to create orders manually.

Order information may include:

- Customer details.
- Products and variants.
- Quantities.
- Unit prices.
- Discounts.
- Delivery fees.
- Payment method.
- Delivery address.
- Notes.
- Order source.
Acceptance criteria:

- Required fields are validated.
- Prices and totals are calculated consistently.
- The order is associated with the correct workspace.
- The creator and creation time are recorded.

### FR-ORD-003 — Order lifecycle
**Priority:** P0

The platform shall support an order lifecycle with configurable business-facing statuses.

Initial suggested statuses:

- Draft.
- New.
- Confirmed.
- Processing.
- Ready for fulfilment.
- Fulfilled.
- Completed.
- Cancelled.
The system must distinguish order status from shipment status and payment status.

A delivered shipment does not automatically imply that every other business process is complete.

### FR-ORD-004 — Order updates
**Priority:** P0

Authorized employees shall be able to update order details according to business permissions and lifecycle rules.

Acceptance criteria:

- Changes are validated.
- Relevant changes are recorded.
- Historical information is retained where required.
- Completed or financially reconciled records are not silently overwritten.

### FR-ORD-005 — Order search and filtering
**Priority:** P0

The system shall support filtering by:

- Order identifier.
- Customer.
- Phone number.
- Date.
- Source.
- Order status.
- Payment status.
- Fulfilment status.
- Shipment status.

### FR-ORD-006 — Duplicate and review detection
**Priority:** P1

The system should identify potentially problematic orders and display understandable warnings.

Possible signals:

- Recent order from the same customer.
- Existing open shipment.
- Previous returned or failed delivery.
- Similar active order.
- Incomplete customer information.
Acceptance criteria:

- Warnings explain why an order was flagged.
- Delivered historical shipments do not automatically block a new order.
- Employees can review and override warnings when authorized.
- The system does not automatically reject customers based only on a matching phone number.

### FR-ORD-007 — Order cancellation
**Priority:** P0

Orders may be cancelled according to lifecycle and permission rules.

Cancellation must not silently erase associated shipment, payment or audit records.

## 3.3 Customer Management

### FR-CUS-001 — Customer profiles
**Priority:** P0

The platform shall maintain customer profiles containing relevant contact and business information.

Potential fields:

- Name.
- Phone numbers.
- Email.
- Addresses.
- Customer notes.
- Creation date.
- Associated orders.

### FR-CUS-002 — Customer history
**Priority:** P0

A customer profile shall provide access to relevant historical activity.

Examples:

- Previous orders.
- Current orders.
- Associated shipments.
- Delivery outcomes.
- Returns.
- Payment-related history.

### FR-CUS-003 — Customer matching
**Priority:** P0

The system shall support customer matching without assuming that one phone number always represents one unique person.

Matching may consider:

- Normalized phone numbers.
- Additional contact information.
- Existing customer records.
- Employee-assisted confirmation.
Potential matches should be handled carefully when ambiguity exists.

### FR-CUS-004 — Customer privacy
**Priority:** P0

Access to customer information shall be permission-controlled.

The platform must support appropriate data retention, correction and deletion policies subject to applicable legal and operational obligations.

## 3.4 Product and Inventory Management

### FR-INV-001 — Product catalogue
**Priority:** P1

The platform shall support products with:

- Name.
- Description.
- Images.
- SKU.
- Categories.
- Price.
- Variants.
- Product status.

### FR-INV-002 — Product variants
**Priority:** P1

Products may have variants such as size, color or other configurable attributes.

### FR-INV-003 — Stock management
**Priority:** P1

Businesses that activate inventory management shall be able to track available stock.

Potential capabilities:

- Stock quantities.
- Stock movements.
- Reservations.
- Adjustments.
- Low-stock warnings.
- Stock history.

### FR-INV-004 — Optional inventory
**Priority:** P1

Businesses that do not require inventory management shall be able to operate without activating this module.

The order system must not assume that every business maintains stock quantities.

## 3.5 Storefront and Commerce

### FR-COM-001 — Optional storefront
**Priority:** P1

The platform may provide a configurable public storefront for businesses that choose to use it.

A business that already operates a website must be able to use the operations platform without activating this module.

### FR-COM-002 — Public product browsing
**Priority:** P1

Storefront visitors shall be able to browse published products without authentication.

### FR-COM-003 — Shopping cart
**Priority:** P1

Visitors shall be able to add, update and remove products from a cart without creating an account.

### FR-COM-004 — Guest checkout
**Priority:** P1

The storefront shall support guest checkout by default.

The checkout process shall collect only the information necessary to fulfil the order.

### FR-COM-005 — Optional customer accounts
**Priority:** P2

Businesses may enable customer accounts.

Customer account functionality must not become a requirement for ordinary guest checkout.

### FR-COM-006 — Storefront customization
**Priority:** P2

Businesses may configure storefront identity and presentation.

Potential settings:

- Logo.
- Brand colors.
- Product presentation.
- Contact information.
- Store policies.
- Available payment methods.
- Available delivery options.

## 3.6 Payment Management

### FR-PAY-001 — Multiple payment methods
**Priority:** P0

The platform shall support different payment workflows depending on business configuration.

Potential methods:

- Cash on delivery.
- Online card payment.
- Bank transfer.
- Other supported local payment methods.
Businesses shall only activate methods they actually support.

### FR-PAY-002 — Payment status
**Priority:** P0

The system shall distinguish payment status from order and shipment status.

Initial payment states:

- Unpaid.
- Pending.
- Partially paid.
- Paid.
- Failed.
- Refunded.
- Partially refunded.

### FR-PAY-003 — Payment records
**Priority:** P0

Payment records shall preserve:

- Amount.
- Currency.
- Method.
- Status.
- Transaction reference where available.
- Related order.
- Relevant timestamps.

### FR-PAY-004 — Online payment integrations
**Priority:** P1

The platform should support payment-provider integrations through independent adapters.

Payment confirmation must rely on verified provider responses or appropriately authenticated callbacks, not merely a browser redirect.

### FR-PAY-005 — COD reconciliation
**Priority:** P1

Businesses using cash on delivery should be able to compare expected collections with reported carrier collections and recorded payments.

Differences must be visible and traceable.

## 3.7 Fulfilment and Shipment Management

### FR-SHP-001 — Shipment records
**Priority:** P0

The platform shall maintain shipment records associated with relevant orders.

A shipment may contain:

- Delivery provider.
- Tracking identifier.
- Recipient information.
- Delivery address.
- Shipment status.
- Creation date.
- Relevant delivery events.

### FR-SHP-002 — Multiple delivery providers
**Priority:** P0

The system shall support multiple delivery providers through a common integration interface.

The first implementation will prioritize Navex for the Fasrod pilot.

### FR-SHP-003 — Shipment lifecycle
**Priority:** P0

The platform shall represent shipment states independently of order states.

Initial normalized shipment states:

- Pending.
- Prepared.
- Picked up.
- In transit.
- Out for delivery.
- Delivered.
- Failed delivery.
- Returned.
- Cancelled.
- Unknown or requires review.
Provider-specific statuses shall be mapped into the platform's normalized model without discarding the original provider status.

### FR-SHP-004 — Shipment event history
**Priority:** P0

The platform shall preserve shipment status transitions and relevant delivery events.

Acceptance criteria:

- Event timestamps are recorded.
- Provider source is identified.
- Duplicate synchronization events are handled safely.
- Previous events are not silently overwritten.
- Uncertain status mappings remain visible for review.

### FR-SHP-005 — Shipment synchronization
**Priority:** P0

The platform shall synchronize shipment information from supported delivery providers.

Synchronization must support:

- Scheduled execution.
- Manual execution when authorized.
- Retry mechanisms.
- Error reporting.
- Duplicate-event prevention.
- Partial-result reporting.
A successful request must not be reported as a complete synchronization if only a subset of shipments was processed.

### FR-SHP-006 — Unmatched shipments
**Priority:** P0

The system shall identify provider shipments that cannot confidently be associated with an existing order.

Employees with permission shall be able to investigate and associate them.

The platform must not silently attach uncertain shipments to customers or orders.

### FR-SHP-007 — Shipment reconciliation
**Priority:** P1

The system should help identify discrepancies between internal shipment records and delivery-provider information.

### FR-SHP-008 — Shipment history
**Priority:** P0

Employees shall be able to view shipment history from the associated order and customer context.

### FR-SHP-009 — Delivery-provider account management
**Priority:** P1

The platform should support configurable provider accounts and credentials.

Provider account identity must be preserved where tracking identifiers may overlap between accounts.

Credentials must be encrypted or stored using an appropriate secrets-management mechanism.

## 3.8 Returns and Exchanges

### FR-RET-001 — Return records
**Priority:** P1

The platform shall support return records associated with orders and relevant shipments.

### FR-RET-002 — Return reasons
**Priority:** P1

Businesses may configure return reasons.

### FR-RET-003 — Return lifecycle
**Priority:** P1

The system should track return progress, decisions and outcomes.

### FR-RET-004 — Exchange workflows
**Priority:** P2

The platform may support product exchanges and replacement shipments.

## 3.9 Analytics and Reporting

### FR-ANA-001 — Operational dashboard
**Priority:** P1

The business workspace shall provide operational indicators.

Potential indicators:

- Orders received.
- Orders awaiting processing.
- Shipments in transit.
- Delivered shipments.
- Failed deliveries.
- Returns.
- Pending payment reconciliation.
Metrics must use clearly defined calculation rules.

### FR-ANA-002 — Sales reports
**Priority:** P1

Businesses should be able to review sales performance over selected periods.

### FR-ANA-003 — Delivery reports
**Priority:** P1

Businesses should be able to analyze delivery outcomes and provider performance.

### FR-ANA-004 — Export
**Priority:** P1

Authorized employees should be able to export relevant records in supported formats.

Exports must respect permissions and tenant isolation.

### FR-ANA-005 — Configurable dashboards
**Priority:** P2

Businesses may configure dashboard views according to enabled modules and their operational priorities.

## 3.10 Automation and AI Assistance

### FR-AUT-001 — Workflow rules
**Priority:** P2

The platform may support configurable automation rules based on business events.

Examples:

- Notify employees when a shipment fails.
- Flag orders with incomplete information.
- Notify employees about delayed synchronization.
- Trigger low-stock alerts.

### FR-AUT-002 — AI-assisted information extraction
**Priority:** P2

The platform may help extract structured order information from supported inputs such as messages.

Extracted information must be reviewed before it creates or modifies important business records unless an explicitly authorized automation workflow exists.

### FR-AUT-003 — AI operational assistant
**Priority:** P2

The platform may provide an assistant that summarizes operational information and answers questions using authorized business data.

### FR-AUT-004 — Safe AI behavior
**Priority:** P0

AI-generated recommendations must not silently:

- Reject customers.
- Invent shipment statuses.
- Change financial records.
- Delete operational records.
- Execute irreversible actions without authorization.
Important actions require explicit controls and auditability.

## 3.11 Audit and Data Lifecycle

### FR-AUD-001 — Audit history
**Priority:** P0

Important business actions shall be recorded.

Examples:

- Order creation and modification.
- Status transitions.
- Shipment associations.
- Payment changes.
- Permission changes.
- Integration configuration changes.
- Archival and restoration.

### FR-AUD-002 — Archival
**Priority:** P0

Operational records that should no longer appear in normal working lists may be archived without immediate permanent deletion.

### FR-AUD-003 — Restoration
**Priority:** P0

Authorized employees shall be able to restore eligible archived records.

### FR-AUD-004 — Permanent deletion
**Priority:** P1

Permanent deletion shall follow explicit retention and authorization policies.

Financial, shipment and audit records must not be silently destroyed through ordinary cleanup actions.
