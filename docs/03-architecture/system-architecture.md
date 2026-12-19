# E-commerce Operations Platform

## System Architecture
**Document:** 04 — System Architecture
**Version:** 0.1
**Status:** Initial Architecture Proposal
**Date:** December 2026

---

## 1. Purpose
This document defines the proposed technical architecture for the E-commerce Operations Platform.

The objective is to establish a reliable, secure, maintainable foundation that can support multiple independent businesses through one SaaS application.

The architecture must support:

- Multiple businesses operating independently.
- Configurable modules and workflows.
- Optional customer-facing storefronts.
- Multiple order sources, payment methods and delivery providers.
- Secure employee access and role-based permissions.
- Integration with external services.
- Future growth without requiring a complete architectural redesign.
The architecture should remain practical for an initial product and its first pilot. It must not introduce unnecessary infrastructure or complexity before the product needs it.

## 2. Architectural Principles

### 2.1 Multi-tenant by design
The platform is one central application serving multiple businesses.

Each business operates inside its own isolated workspace, with its own:

- Users and permissions.
- Customers and orders.
- Products and inventory.
- Payment and shipment records.
- Integrations and credentials.
- Business settings.
- Enabled modules.
A business must never access another business's data unless an explicitly authorized platform-level operation permits it.

### 2.2 Modular monolith first
The initial architecture will use a modular monolith.

The application will have clearly separated business modules inside one backend codebase and one primary deployment unit.

This approach provides:

- Simpler development and deployment.
- Easier debugging.
- Lower infrastructure costs.
- Consistent transactions across related operations.
- Clear boundaries that allow future extraction of services if justified.
Microservices are not part of the initial architecture.

A module should only become a separately deployed service when measurable operational or scaling requirements justify that decision.

### 2.3 Configuration over customization
Different businesses may need different operational workflows.

The platform should support these differences through:

- Module activation and deactivation.
- Business-level settings.
- Configurable order sources.
- Configurable payment methods.
- Configurable delivery providers.
- Permission settings.
- Workflow rules.
Customer-specific requirements should not normally require customer-specific code branches.

### 2.4 Integration-first design
External services must be accessed through defined integration interfaces.

The core business logic must not depend directly on one delivery provider, payment gateway, or external commerce platform.

A provider can be replaced or added without redesigning the entire order-management system.

### 2.5 Reliable data before automation
The platform must establish accurate operational records and clear state transitions before introducing advanced automation or AI.

AI must not independently modify financial records, shipment states, or important business data without appropriate authorization and validation.

## 3. High-Level Architecture
The system is divided into three main environments.

1. **SaaS Platform Layer:** manages the platform itself and its business tenants.
2. **Business Operations Layer:** manages each tenant's operational activities.
3. **Customer Commerce Layer:** optionally provides a storefront and customer-facing purchasing experience.
These environments share the same platform foundation but have different responsibilities and access rules.

### 3.1 Logical architecture

```
flowchart TB
    subgraph Clients["Client Applications"]
        ADMIN["SaaS Administration"]
        WORKSPACE["Business Workspace"]
        STOREFRONT["Optional Storefront"]
    end

    subgraph Application["Application Layer"]
        API["API and Request Layer"]
        AUTH["Authentication and Authorization"]
        TENANT["Tenant Context"]
        MODULES["Module Configuration"]

        subgraph Core["Business Modules"]
            ORDERS["Orders"]
            CUSTOMERS["Customers"]
            PRODUCTS["Products and Inventory"]
            PAYMENTS["Payments"]
            SHIPPING["Fulfilment and Shipments"]
            RETURNS["Returns"]
            ANALYTICS["Analytics"]
            AUTOMATION["Automation"]
        end

        INTEGRATIONS["Integration Adapters"]
        JOBS["Background Jobs"]
        AUDIT["Audit and Activity"]
    end

    subgraph Infrastructure["Infrastructure Layer"]
        DB[("PostgreSQL")]
        CACHE[("Optional Cache")]
        STORAGE["Object Storage"]
        QUEUE["Job Processing"]
    end

    subgraph External["External Providers"]
        CARRIERS["Delivery Providers"]
        PAYMENT["Payment Providers"]
        COMMERCE["External Commerce Platforms"]
        NOTIFY["Notification Services"]
    end

    ADMIN --> API
    WORKSPACE --> API
    STOREFRONT --> API

    API --> AUTH
    API --> TENANT
    API --> MODULES
    API --> Core

    Core --> INTEGRATIONS
    Core --> AUDIT
    INTEGRATIONS --> JOBS

    Core --> DB
    AUDIT --> DB
    JOBS --> QUEUE
    JOBS --> DB
    JOBS --> CACHE
    STORAGE --> DB

    INTEGRATIONS --> External
```
This diagram describes logical responsibilities, not a requirement to deploy every component independently.

## 4. Application Layers

### 4.1 Presentation Layer
Responsible for the interfaces used by:

- SaaS administrators.
- Business owners and managers.
- Operational employees.
- Read-only users.
- Storefront visitors.
- Optional customer accounts.
The presentation layer must not contain authoritative business rules.

It communicates with the backend through defined APIs and displays information according to the authenticated user's permissions and the active business configuration.

### 4.2 API and Request Layer
Responsible for:

- Receiving requests.
- Validating input.
- Applying request-level authentication.
- Establishing tenant context.
- Enforcing authorization.
- Calling the appropriate application services.
- Returning consistent responses.
Business rules should not be duplicated between frontend components and API handlers.

### 4.3 Application Layer
Contains use cases and application services.

Examples:

- Create an order.
- Update an order.
- Register a payment.
- Create a shipment.
- Synchronize shipment statuses.
- Register a return.
- Activate a business module.
- Invite an employee.
Application services coordinate domain logic, persistence and integrations.

### 4.4 Domain Layer
Contains the central business concepts and rules.

It should define:

- Entities and their relationships.
- State transitions.
- Business invariants.
- Validation rules.
- Domain events.
- Rules for customer and shipment history.
The domain layer should not depend directly on frontend frameworks, HTTP controllers or specific external providers.

### 4.5 Infrastructure Layer
Provides technical implementations for:

- Database access.
- File storage.
- Background processing.
- External API communication.
- Email and notifications.
- Logging and monitoring.
- Caching when necessary.

## 5. Core Business Modules
The backend should be organized into independent but connected modules.

Module | Main responsibility

Tenant Management | Businesses, workspaces and tenant configuration

Identity and Access | Authentication, memberships, roles and permissions

Module Management | Feature activation and business configuration

Orders | Order creation, editing, lifecycle and sources

Customers | Customer profiles and operational history

Products | Products, variants and catalogues

Inventory | Stock quantities and movements

Payments | Payment methods, records and reconciliation

Shipping | Shipments, providers, tracking and status history

Returns | Returns, exchanges and refund workflows

Analytics | Operational reports and business metrics

Automation | Configurable operational rules

Integrations | External provider connections

Audit | Important actions and historical accountability

Notifications | Business and customer notifications
Each module owns its application logic and data access responsibilities.

Modules may communicate through explicit application interfaces and domain events rather than accessing one another's internal implementation directly.

## 6. Multi-Tenant Architecture

### 6.1 Tenant identification
Every business workspace must have a stable tenant identifier.

The application must establish the tenant context before processing tenant-specific operations.

Tenant context may be resolved through:

- The authenticated user's active workspace.
- A verified workspace identifier.
- A configured storefront domain.
- An authorized platform administration operation.
A tenant identifier supplied by a browser must never be treated as proof of access.

The backend must verify that the authenticated identity is authorized to operate within the resolved tenant.

### 6.2 Data isolation
The initial architecture will use a shared PostgreSQL database with shared tables and tenant ownership.

Tenant-owned records must contain a tenant identifier or have an explicitly documented relationship to a tenant-owned parent.

Data access must always be tenant-scoped.

Important safeguards include:

- Tenant-scoped database queries.
- Authorization checks at application boundaries.
- Foreign-key constraints.
- Tenant-aware unique constraints.
- Automated cross-tenant isolation tests.
- Restricted platform administration operations.
PostgreSQL Row-Level Security may be introduced as an additional defense-in-depth measure after its operational implications have been tested.

### 6.3 Tenant-specific configuration
Each business should have its own configuration for:

- Business profile.
- Enabled modules.
- Currency and timezone.
- Languages and localization.
- Order sources.
- Payment methods.
- Delivery providers.
- Notification preferences.
- Operational settings.
- Employee permissions.
Configuration must be stored as structured, validated data rather than arbitrary executable code.

## 7. Identity and Access Architecture
Business workspace access requires authentication.

The initial identity model includes:

- Platform administrator.
- Business owner.
- Business manager.
- Operational employee.
- Read-only employee.
- Optional storefront customer account.
A user may belong to more than one business, with different roles in each workspace.

Authorization must consider:

1. The authenticated identity.
2. The active tenant.
3. The user's membership in that tenant.
4. The assigned role and permissions.
5. The requested action.
The optional customer account system must remain separate from employee workspace access.

Guest storefront browsing and guest checkout must be supported by default.

Authentication tokens, session credentials and integration secrets must never be exposed to client-side application code.

## 8. Order and Shipment Architecture
Orders, payments and shipments must be modeled as related but independent business concepts.

They must not share one combined status field.

### 8.1 Order lifecycle
An order represents a customer's purchase request and its commercial details.

Its lifecycle may include:

- Draft.
- Pending confirmation.
- Confirmed.
- Processing.
- Fulfilled.
- Completed.
- Cancelled.
The exact transitions must be defined in the domain model and depend on the business workflow.

### 8.2 Payment lifecycle
A payment record represents a financial transaction or collection obligation.

Payment states may include:

- Unpaid.
- Pending.
- Partially paid.
- Paid.
- Failed.
- Refunded.
- Partially refunded.
Cash on delivery must be supported without requiring an online payment gateway.

### 8.3 Shipment lifecycle
A shipment represents the fulfilment and delivery process.

Shipment states may include:

- Not created.
- Prepared.
- Awaiting pickup.
- In transit.
- Out for delivery.
- Delivered.
- Delivery failed.
- Returned.
- Cancelled.
A shipment must retain its tracking history and provider events.

A delivered shipment should not automatically prevent a customer from placing another order.

### 8.4 Relationship
One order may have:

- Multiple payment records.
- Multiple shipment records.
- Multiple return or exchange records.
- A historical record of its status transitions.
This allows partial fulfilment, multiple packages and future operational complexity without distorting the original order.

## 9. Integration Architecture
All external providers must be accessed through integration adapters.

An adapter translates the provider's API and data format into the platform's internal contracts.

Examples:

- Delivery provider adapter.
- Payment gateway adapter.
- Commerce platform adapter.
- Email provider adapter.
- Notification adapter.
The core order and shipment modules must not depend on provider-specific field names or status codes.

Each integration should support, where applicable:

- Secure credential storage.
- Connection validation.
- Explicit tenant ownership.
- Request and response validation.
- Error classification.
- Retry policies.
- Rate-limit handling.
- Synchronization history.
- Provider-specific status mapping.
Integration credentials must be scoped to the correct tenant and provider account.

## 10. Asynchronous Processing
Some operations should execute outside the main request-response cycle.

Examples include:

- Shipment synchronization.
- Importing external orders.
- Sending notifications.
- Generating large reports.
- Processing bulk updates.
- Scheduled automation.
The initial architecture should keep job processing simple.

A PostgreSQL-backed job mechanism may be sufficient for the first pilot. A separate Redis-backed queue can be introduced if measured throughput or processing requirements justify it.

Jobs must be:

- Tenant-aware.
- Traceable.
- Retryable where safe.
- Idempotent where possible.
- Observable through execution status and error information.
A failed synchronization must not silently appear successful.

## 11. Data and Event Architecture
PostgreSQL is the proposed primary relational database.

It will store the platform's authoritative business records.

The architecture should distinguish between:

- Current entity state.
- Historical state transitions.
- Audit records.
- External integration events.
- Background job execution records.
Important business operations should produce explicit events where useful.

Examples:

- `OrderCreated`
- `OrderConfirmed`
- `PaymentRecorded`
- `ShipmentCreated`
- `ShipmentStatusChanged`
- `ReturnRegistered`
- `WorkspaceModuleActivated`
For reliable asynchronous processing, the architecture should introduce a transactional outbox pattern when required.

This prevents important events from being lost when a database transaction succeeds but an external job or message publication fails.

Event history must not be treated as a substitute for the authoritative current entity state.

## 12. File and Object Storage
Files should be stored outside the primary relational database.

Examples include:

- Product images.
- Business logos.
- Exported reports.
- Import files.
- Relevant operational attachments.
The application stores file metadata and authorized references in PostgreSQL.

Object storage must support:

- Private access by default.
- Controlled public access for storefront assets.
- File type and size validation.
- Secure upload handling.
- Access authorization.
- Retention and deletion policies.
Sensitive integration credentials must never be stored as ordinary uploaded files.

## 13. API Architecture
The backend should expose documented APIs for the web applications and future integrations.

API responsibilities include:

- Authentication.
- Tenant resolution.
- Input validation.
- Permission enforcement.
- Consistent error responses.
- Pagination and filtering.
- Rate limiting where appropriate.
- API versioning for externally consumed contracts.
The API should use stable internal identifiers.

External provider identifiers and tracking codes must be stored separately from internal record IDs.

API contracts should be documented using OpenAPI where applicable.

## 14. Proposed Technology Direction
The following is the initial technology proposal. Final versions and library choices should be confirmed during the technical design phase.

Area | Proposed direction

Frontend | React with Next.js and TypeScript

Backend | NestJS with TypeScript

API | REST with OpenAPI documentation

Primary database | PostgreSQL

Data access | Prisma or an equivalent typed ORM

Background jobs | PostgreSQL-backed job processing initially

Cache | Optional; introduce only when needed

File storage | S3-compatible object storage

Authentication | Secure server-managed sessions

Testing | Unit, integration and end-to-end testing

Deployment | Managed application hosting and managed PostgreSQL

Monitoring | Structured logs, error tracking and health checks
The frontend and backend may live in one repository while remaining separate application boundaries.

The backend's worker process should reuse the same application and domain modules rather than introducing a second independent business implementation.

The initial development environment should not require a heavy local infrastructure stack. Managed services and lightweight local development should be preferred where practical.

## 15. Security Architecture
Security is a cross-cutting architectural requirement.

The system must implement:

- Tenant isolation.
- Authentication and authorization.
- Secure session management.
- Password hashing.
- Secret management.
- Input validation.
- Protection against common web vulnerabilities.
- Audit logging.
- Rate limiting.
- Secure file handling.
- Integration credential protection.
- Backup and recovery procedures.
Sensitive actions should require appropriate permissions and produce audit records.

Security requirements are detailed further in the dedicated Security Architecture document.

## 16. Deployment Architecture
The initial deployment should remain simple.

Expected deployment units:

1. Web application.
2. Backend API.
3. Background worker, when required.
4. Managed PostgreSQL database.
5. Object storage.
The web application, API and worker may share one repository and common domain code.

Production, staging and development environments must be isolated.

Production credentials and databases must never be reused for development or automated tests.

Database migrations must be version-controlled, reviewed and tested before production deployment.

## 17. Observability and Reliability
The platform must make operational failures visible.

The initial system should provide:

- Structured application logs.
- Request correlation identifiers.
- Background job execution logs.
- Integration synchronization history.
- Error reporting.
- Health checks.
- Database backup monitoring.
- Basic performance metrics.
Important operations should be traceable across API requests, jobs and external integrations.

The system should distinguish between a failed operation, a partially completed operation and a successful operation.

## 18. Scalability Strategy
Scalability should be introduced progressively.

### Stage 1 — Pilot

- Modular monolith.
- Shared PostgreSQL database.
- Tenant-scoped queries.
- Simple background processing.
- Limited number of external integrations.
- Basic observability.

### Stage 2 — Growing customer base

- Database indexing and query optimization.
- Improved background job processing.
- Caching for measured bottlenecks.
- More robust integration scheduling.
- Read optimization and reporting improvements.

### Stage 3 — Larger workloads

- Separate worker scaling.
- Dedicated reporting or analytics workloads.
- More advanced database optimization.
- Selective service extraction when justified.
- Stronger infrastructure redundancy.
Microservices should only be considered when a specific module has independent scaling, deployment or operational requirements that cannot be addressed effectively within the modular monolith.

## 19. Architecture Decisions

Decision | Initial direction | Reason

Application architecture | Modular monolith | Simplicity and maintainability

Tenant model | Shared database, shared tables | Practical initial SaaS model

Tenant isolation | Tenant-scoped access and constraints | Prevent cross-business data exposure

Database | PostgreSQL | Relational operational data

Storefront | Optional application capability | Businesses have different sales channels

Checkout | Guest checkout by default | Avoid unnecessary customer registration

Payment | Configurable methods | Support COD and online payments

Shipping | Provider adapters | Avoid provider lock-in

Background jobs | Lightweight processing initially | Avoid premature infrastructure

AI | Later, controlled capability | Reliable operational foundation first

## 20. Risks and Mitigations

Risk | Mitigation

Cross-tenant data leakage | Centralized tenant context, scoped queries and isolation tests

Growing monolith complexity | Explicit module boundaries and architecture reviews

Provider lock-in | Integration adapters and internal data contracts

Unreliable synchronization | Idempotency, retries and execution history

Inconsistent business states | Explicit domain rules and separate lifecycles

Excessive infrastructure cost | Start with managed services and minimal deployment units

Premature complexity | Require measurable justification for new infrastructure

Data loss | Backups, migrations, audit history and recovery tests

## 21. Open Technical Decisions
The following decisions require further evaluation before implementation:

1. Final ORM and database migration strategy.
2. Exact authentication and session implementation.
3. Whether PostgreSQL Row-Level Security will be enabled in the initial release.
4. Background job library and scheduling mechanism.
5. Object storage provider.
6. Deployment provider and environment topology.
7. Initial integration contracts and webhook strategy.
8. Tenant-specific domain and subdomain strategy.
9. Data retention and backup policies.
10. Reporting architecture as data volume grows.
These decisions should be recorded as Architecture Decision Records (ADRs) when finalized.

## 22. Architecture Acceptance Criteria
The architecture is considered ready for implementation when:

- Every business has an isolated workspace.
- Tenant context is established and validated server-side.
- Cross-tenant access is prevented and tested.
- Business modules have clear responsibilities.
- Optional modules do not become mandatory dependencies.
- Storefront access is independent of employee workspace authentication.
- Orders, payments and shipments have independent lifecycles.
- External providers are accessed through adapters.
- Important operations are auditable.
- Background jobs are traceable and safe to retry.
- Development and production data are isolated.
- Database migrations and backup procedures are defined.

## 23. Final Architectural Principle
The platform must be built as one coherent product with clear internal boundaries.

It should be flexible enough to support different businesses without becoming a collection of custom applications, and structured enough to grow without introducing unnecessary complexity too early.

**One platform. Isolated workspaces. Configurable modules. Reliable operations.**