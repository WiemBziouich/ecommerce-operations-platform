# E-commerce Operations Platform

## Integrations Architecture
**Document:** 07 — Integrations Architecture
**Version:** 0.1
**Status:** Initial Architecture Specification
**Date:** December 2026

---

## 1. Purpose
This document defines how the E-commerce Operations Platform communicates with external services.

The platform must integrate with different delivery providers, payment gateways, commerce platforms, sales channels, notification services and data-import sources without becoming dependent on a single provider.

The integration architecture must support:

- Multiple providers within the same category.
- Different provider accounts for different businesses.
- Account replacement and reconnection.
- Historical tracking of external operations.
- Reliable synchronization.
- Duplicate prevention.
- Error handling and recovery.
- Secure credential management.
- Optional integrations depending on business needs.

## 2. Integration Principles

### 2.1 Provider independence
Core business modules must not depend directly on provider-specific APIs.

For example, the shipment module must work with an internal shipment model regardless of whether the external delivery company is Navex, another Tunisian carrier, or an international provider.

### 2.2 Adapter-based architecture
Each provider is accessed through an integration adapter.

The adapter translates external requests, responses and events into the platform's internal contracts.

### 2.3 Tenant-specific connections
Each business manages its own external connections.

One business's integration credentials must never be reused by another business.

### 2.4 Account-aware identity
External identifiers must be scoped to their provider account.

A tracking number, order reference or transaction identifier must not automatically be assumed globally unique.

### 2.5 Reliable synchronization
Synchronization must be traceable, repeatable where safe and recoverable after failures.

The platform must distinguish between successful, partially successful and failed operations.

### 2.6 No mandatory provider
Businesses should be able to use the operational platform without connecting every available integration.

A business may manually manage orders and shipments if it does not use external providers.

## 3. Integration Architecture Overview

```
flowchart TB
    subgraph Core["Platform Core"]
        ORDERS["Order Management"]
        PAYMENTS["Payment Management"]
        SHIPPING["Shipment Management"]
        CUSTOMERS["Customer Management"]
        NOTIFICATIONS["Notification Management"]
    end

    subgraph IntegrationLayer["Integration Layer"]
        REGISTRY["Provider Registry"]
        ADAPTERS["Provider Adapters"]
        NORMALIZER["Data Normalization"]
        VALIDATOR["Validation"]
        SYNC["Synchronization Engine"]
        WEBHOOK["Webhook Handler"]
        RETRY["Retry and Recovery"]
    end

    subgraph Persistence["Integration Persistence"]
        ACCOUNTS["Integration Accounts"]
        REFERENCES["External References"]
        HISTORY["Synchronization History"]
        EVENTS["Webhook Events"]
    end

    subgraph Providers["External Providers"]
        DELIVERY["Delivery Companies"]
        GATEWAYS["Payment Gateways"]
        COMMERCE["Commerce Platforms"]
        SOCIAL["Sales Channels"]
        MESSAGES["Email and Messaging"]
    end

    ORDERS --> ADAPTERS
    PAYMENTS --> ADAPTERS
    SHIPPING --> ADAPTERS
    CUSTOMERS --> ADAPTERS
    NOTIFICATIONS --> ADAPTERS

    ADAPTERS --> REGISTRY
    ADAPTERS --> NORMALIZER
    NORMALIZER --> VALIDATOR
    VALIDATOR --> SYNC

    SYNC --> REFERENCES
    SYNC --> HISTORY
    WEBHOOK --> EVENTS
    RETRY --> SYNC

    ADAPTERS --> Providers
    WEBHOOK --> Providers
    ACCOUNTS --> ADAPTERS
```
The integration layer belongs to the modular monolith initially. It does not need to be a separate microservice.

## 4. Integration Categories

### 4.1 Delivery providers
Responsibilities:

- Shipment creation.
- Tracking number retrieval.
- Shipment status synchronization.
- Delivery event retrieval.
- Shipment cancellation where supported.
- Return and failed-delivery information.
- Delivery cost retrieval where available.
The platform must normalize provider-specific shipment states into its internal shipment lifecycle.

### 4.2 Payment providers
Responsibilities:

- Payment initiation.
- Payment confirmation.
- Transaction verification.
- Refund operations.
- Webhook processing.
- Payment reconciliation.
Online payments are optional.

Cash on delivery must remain a first-class payment method without requiring an online payment integration.

### 4.3 Commerce platforms
Responsibilities:

- Importing orders.
- Synchronizing product catalogues where supported.
- Retrieving order updates.
- Handling cancellations.
- Importing customer information.
- Preventing duplicate order imports.
A business using an existing website should be able to connect it without adopting the platform's optional storefront.

### 4.4 Social-commerce sources
The platform should support the operational registration of orders originating from social channels.

Potential sources include:

- Instagram.
- Facebook.
- WhatsApp.
- Manual sales conversations.
Not every social platform provides the same API access or order-management capabilities.

The system must distinguish between:

- Official API integrations.
- Manual order entry.
- CSV imports.
- Third-party connectors.
Manual order entry must remain supported even when no official API is available.

### 4.5 Import and export
The platform should support structured data exchange.

Initial formats:

- CSV.
- XLSX, where justified.
- JSON for technical integrations.
Imports must include validation, preview, error reporting and duplicate handling.

Exports must respect tenant permissions and data access policies.

### 4.6 Notification providers
Potential capabilities:

- Email notifications.
- SMS.
- Messaging integrations.
- Internal operational notifications.
Notification providers should be configurable per business and use approved templates.

## 5. Provider Adapter Design
Each integration adapter implements a shared internal contract.

A conceptual delivery adapter may expose:

```
interface DeliveryProviderAdapter {
  validateConnection(): Promise<ConnectionResult>;

  createShipment(
    request: CreateShipmentRequest
  ): Promise<ShipmentResult>;

  getShipment(
    externalReference: string
  ): Promise<ShipmentResult>;

  getShipmentEvents(
    externalReference: string
  ): Promise<ShipmentEvent[]>;

  cancelShipment?(
    externalReference: string
  ): Promise<CancellationResult>;
}
```
The actual contracts will differ by provider category.

Optional operations must be explicitly declared as unsupported rather than silently simulated.

### Adapter responsibilities

- Authenticate with the provider.
- Convert internal requests to provider formats.
- Validate provider responses.
- Normalize provider statuses.
- Classify provider errors.
- Preserve external references.
- Return structured results.
- Avoid exposing provider-specific details to unrelated business modules.

## 6. Integration Account Management
An integration account represents one specific external provider account connected to one tenant.

A tenant may connect multiple accounts over time or simultaneously, depending on the provider and business requirements.

Each account should have:

- Internal account ID.
- Tenant ID.
- Provider ID.
- Display name.
- External account reference, where available.
- Credential reference.
- Connection status.
- Connection date.
- Disconnection date.

### Account lifecycle
Possible states:

- Pending setup.
- Connected.
- Authentication expired.
- Temporarily unavailable.
- Disconnected.
- Disabled.
Disconnecting an account must not delete its historical shipment, payment or synchronization records.

Historical external references must retain their original account association.

This is essential when a business changes providers or replaces an account.

## 7. Credential Management
Integration credentials must be protected.

The platform must never:

- Store plaintext API secrets in ordinary configuration tables.
- Return credentials to the browser.
- Write secrets into logs.
- Include tokens in error messages.
- Reuse one tenant's credentials for another tenant.
The initial architecture should use encrypted credential storage or a managed secrets service.

Each credential must be associated with its integration account.

Credential access should be restricted to the integration execution layer.

Rotation and revocation must be supported.

## 8. Synchronization Architecture
Synchronization may be initiated through:

- Manual user action.
- Scheduled execution.
- Incoming webhook.
- An internal business event.
- A controlled retry.
Each synchronization creates an execution record.

### Synchronization lifecycle

```
flowchart TD
    START["Synchronization Requested"]
    AUTH["Validate Integration Account"]
    FETCH["Fetch External Data"]
    NORMALIZE["Normalize Records"]
    VALIDATE["Validate and Match"]
    PROCESS["Process Valid Records"]
    REPORT["Store Execution Results"]
    ERROR["Record Errors and Warnings"]
    END["Synchronization Completed"]

    START --> AUTH
    AUTH --> FETCH
    FETCH --> NORMALIZE
    NORMALIZE --> VALIDATE
    VALIDATE --> PROCESS
    PROCESS --> REPORT
    VALIDATE --> ERROR
    PROCESS --> ERROR
    ERROR --> REPORT
    REPORT --> END
```
The system must report:

- Total records discovered.
- New records created.
- Existing records updated.
- Unmatched records.
- Duplicate records.
- Failed records.
- Warnings.
- Execution duration.
Partial success must be represented accurately.

A synchronization that processed some records but failed on others must not be reported as a complete success.

## 9. Idempotency and Duplicate Prevention
External integrations may deliver the same information more than once.

The platform must prevent duplicate operational records.

Idempotency should use a stable external identity.

Recommended identity:

`integration_account_id + entity_type + external_reference`

For operations without a stable external reference, use a controlled idempotency key or an explicit matching strategy.

The platform must not assume that two records are identical solely because they share:

- A phone number.
- A customer name.
- A product name.
- A price.
- A tracking number from unrelated provider accounts.
Ambiguous matches must be surfaced for review.

## 10. Shipment Integration Strategy
Shipment integration is a priority operational capability.

The platform must distinguish between:

1. Internal shipment identity.
2. External tracking number.
3. Provider identity.
4. Provider account identity.
5. Provider event identity.

### 10.1 Shipment creation
When a business creates a shipment:

1. Validate the order and shipment information.
2. Identify the selected provider account.
3. Validate the account connection.
4. Submit the shipment request.
5. Store the provider response and external reference.
6. Update the internal shipment state.
7. Record the operation in synchronization history.
The internal shipment record must not depend on a successful provider response to exist if the business chooses to manage shipments manually.

### 10.2 Shipment status synchronization
The system must support status updates from multiple sources:

- Provider API polling.
- Provider webhooks.
- Authorized manual updates.
All external statuses must pass through a provider-specific mapping layer.

Unknown provider statuses must be retained as unmapped events for review rather than incorrectly translated into a final state.

### 10.3 Historical coverage
The platform must distinguish between:

- Current shipments.
- Pending shipments.
- In-transit shipments.
- Delivered shipments.
- Returned shipments.
- Historical shipments.
A provider's pending-shipment endpoint must never be treated as a complete shipment history.

Historical coverage depends on provider API capabilities and available records.

Where full history is unavailable, the platform must clearly communicate coverage limitations.

### 10.4 Account changes
When a business changes its delivery account:

- Existing shipments retain their original account association.
- New shipments use the newly selected account.
- Old account history remains accessible.
- Repeated tracking codes across accounts must not merge records.
- Account reconnection must not silently rewrite historical references.

## 11. Webhook Architecture
Webhooks allow external providers to notify the platform of events.

The webhook handler must:

1. Identify the provider and integration account.
2. Verify the webhook signature or authentication mechanism where supported.
3. Validate the incoming event.
4. Check whether the event was already processed.
5. Persist minimal event metadata.
6. Process the event through the appropriate adapter.
7. Update the internal business record.
8. Record the processing result.
Webhook processing should be idempotent.

Invalid or unauthenticated events must not update business records.

Providers without webhook support must use polling or manual synchronization.

## 12. Retry and Recovery Strategy
Not all integration errors are equivalent.

### Retryable errors
Examples:

- Temporary network failure.
- Provider service unavailable.
- Rate limit response.
- Temporary server error.

### Non-retryable errors
Examples:

- Invalid credentials.
- Invalid shipment data.
- Unsupported operation.
- Missing required customer information.
- Invalid external reference.
Retry policies must distinguish between these categories.

Retries should use bounded exponential backoff with jitter.

Non-idempotent operations must not be blindly repeated.

For example, retrying shipment creation without checking whether the original request succeeded could create duplicate parcels.

Failed operations must be visible to authorized users.

## 13. Import and Export Architecture
Imports must follow a controlled workflow.

### Import process

1. Upload file.
2. Validate file format.
3. Preview records.
4. Map external columns to internal fields.
5. Validate required fields.
6. Detect possible duplicates.
7. Present warnings and errors.
8. Require confirmation where appropriate.
9. Process valid records.
10. Produce an import report.
The platform must not silently discard invalid records.

### Export process
Exports must:

- Respect tenant ownership.
- Respect user permissions.
- Support selected filters.
- Use documented column mappings.
- Avoid exposing sensitive internal information.
- Provide an execution record for important exports.

## 14. Integration Observability
Every integration should provide a visible operational history.

Important information includes:

- Provider name.
- Connected account.
- Last successful synchronization.
- Last attempted synchronization.
- Current connection status.
- Records processed.
- Records failed.
- Warnings.
- Error details.
- Retry availability.
Sensitive information must be redacted.

The platform should make it easy to answer:

- Did synchronization run?
- Which account was used?
- Which records were processed?
- Which records failed?
- Was any data left unmatched?
- When was the last successful update?

## 15. Integration Security
Security requirements include:

- Encrypted credentials.
- Secure webhook verification.
- Tenant-specific account ownership.
- Permission-controlled integration management.
- Rate limiting.
- Input validation.
- Output sanitization.
- Secret redaction.
- Audit records for account changes.
- Restricted access to integration history.
External provider responses must be treated as untrusted data.

Provider responses must never be allowed to execute application instructions or bypass domain validation.

## 16. Initial Integration Priorities

### P0 — Operational foundation

- Manual order creation.
- CSV import and export.
- Generic delivery provider adapter contract.
- Integration account management.
- Shipment tracking.
- Shipment status synchronization.
- External reference mapping.
- Synchronization history.
- Error and duplicate handling.

### P1 — Provider expansion

- First production delivery provider integration.
- Additional delivery providers.
- Commerce platform integration.
- Payment gateway integration.
- Webhook support where available.
- More advanced reconciliation.

### P2 — Advanced capabilities

- Social platform APIs where officially available.
- Advanced integration marketplace.
- Automated provider selection.
- Advanced synchronization scheduling.
- Integration analytics.
The initial provider selection should be based on the first pilot's actual operational requirements and provider API availability.

## 17. Local Development and Infrastructure Constraints
The integration architecture must not require Docker or container-based local infrastructure.

The development environment should support:

- Backend execution directly on the host machine.
- Frontend execution directly on the host machine.
- A locally installed PostgreSQL instance or managed PostgreSQL.
- Lightweight job execution in the application or a separate host process.
- Managed external services where appropriate.
- Environment-specific configuration.
Redis, message brokers and local object-storage emulators are not mandatory for the initial development environment.

A background worker may run as a normal application process.

Production infrastructure may use managed services, but the product must not depend on Docker for local development or normal feature implementation.

## 18. Open Decisions

1. First delivery provider to integrate.
2. Exact delivery provider API capabilities and limitations.
3. Credential encryption and secret-management implementation.
4. Webhook support per provider.
5. Synchronization scheduling frequency.
6. Initial retry and backoff limits.
7. Import file size and record limits.
8. External reference retention policy.
9. Payment gateway selection.
10. Notification provider selection.
11. Whether integration accounts can be shared across workspaces within one tenant.
12. Historical synchronization coverage requirements.

## 19. Acceptance Criteria
The integration architecture is ready for implementation when:

- Provider adapters have documented contracts.
- Integration accounts are tenant-scoped.
- External references are account-scoped.
- Credentials are securely managed.
- Synchronization executions are traceable.
- Duplicate prevention is defined.
- Shipment events are normalized.
- Partial synchronization failures are visible.
- Retry behavior is safe.
- Webhook authentication is defined.
- Import and export workflows are controlled.
- Historical records survive provider disconnection.
- Local development does not require Docker.

## 20. Final Principle
External services should extend the platform, not control its internal architecture.

The platform must own its business records, preserve its operational history and translate provider-specific behavior into consistent internal workflows.

**Integrate without becoming dependent. Synchronize without duplicating. Preserve history when providers change.**