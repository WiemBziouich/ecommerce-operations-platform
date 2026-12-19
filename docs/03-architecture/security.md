# E-commerce Operations Platform

## Security Architecture
**Document:** 08 — Security Architecture
**Version:** 0.1
**Status:** Initial Security Specification
**Date:** December 2026

---

## 1. Purpose
This document defines the security architecture and controls required to protect the E-commerce Operations Platform.

The platform processes business-sensitive and potentially personal information, including:

- Customer identities and contact details.
- Delivery addresses.
- Orders and purchase history.
- Payment and reconciliation records.
- Shipment and return history.
- Employee accounts and permissions.
- External integration credentials.
- Business configuration and operational reports.
The security architecture must protect the confidentiality, integrity and availability of this information.

It must also prevent one business from accessing another business's data.

## 2. Security Objectives
The primary objectives are:

1. Protect tenant data isolation.
2. Authenticate users securely.
3. Enforce authorization at every relevant operation.
4. Protect customer and employee information.
5. Secure external integrations and credentials.
6. Preserve financial and operational records.
7. Prevent unauthorized modifications.
8. Detect and investigate suspicious activity.
9. Support safe deployment and recovery.
10. Establish security practices throughout development.

## 3. Security Principles

### 3.1 Security by design
Security controls must be part of the architecture from the beginning.

They must not be added only after the application is functional.

### 3.2 Least privilege
Users, services and application components must receive only the permissions necessary for their responsibilities.

### 3.3 Defense in depth
Sensitive operations must be protected through multiple independent controls.

For example, tenant isolation should involve application authorization, database constraints and potentially PostgreSQL Row-Level Security.

### 3.4 Zero trust between tenants
A tenant identifier supplied by a client is not proof of authorization.

Every request must validate the identity's membership and permissions within the requested tenant.

### 3.5 Secure defaults

- New business workspaces must be private by default.
- New employee accounts must receive minimal permissions.
- Storefront customer accounts must be optional.
- Integration credentials must remain private.
- Administrative actions must require explicit authorization.
- Sensitive records must not be exposed through public endpoints.

### 3.6 Privacy by design
Only information necessary for the platform's business functions should be collected and retained.

## 4. Threat Model
The system must consider the following threats.

Threat | Potential impact | Main controls

Cross-tenant access | Exposure of another business's records | Tenant-scoped authorization and database isolation

Account compromise | Unauthorized business access | Secure authentication and session management

Privilege escalation | Employees accessing restricted operations | Permission checks and role validation

SQL injection | Database compromise | Parameterized queries and safe ORM usage

XSS | Session theft or unauthorized actions | Output encoding and content security policy

CSRF | Unauthorized authenticated actions | CSRF protection and secure cookie policy

Credential leakage | External account compromise | Encrypted secret storage and redaction

Webhook forgery | Unauthorized business updates | Signature verification and replay protection

Malicious imports | Data corruption or injection | Validation, preview and restricted parsing

Duplicate processing | Duplicate orders or shipments | Idempotency and unique constraints

Insider misuse | Unauthorized data access or changes | Least privilege and audit logging

Data loss | Operational disruption | Backups and restoration testing

Supply-chain vulnerability | Compromised dependencies | Dependency scanning and controlled updates
The threat model must be reviewed as new features and integrations are introduced.

## 5. Authentication Architecture

### 5.1 Business users
Business workspace users must authenticate before accessing operational data.

Supported authentication methods may include:

- Email and password.
- Password recovery.
- Email verification.
- Optional multi-factor authentication.
- Future external identity providers.
Password storage must use a modern password hashing algorithm such as Argon2id.

Passwords must never be stored in plaintext or reversible encrypted form.

### 5.2 Session management
The initial web application should use secure server-managed sessions.

Session cookies must use appropriate security attributes:

- `HttpOnly`
- `Secure` in production.
- Appropriate `SameSite` configuration.
- Restricted cookie scope.
Session identifiers must be regenerated after authentication and privilege changes where appropriate.

Logout must invalidate the session.

Sensitive account changes should require reauthentication when appropriate.

### 5.3 Password recovery
Password recovery must:

- Use time-limited, single-use tokens.
- Avoid revealing whether an email address exists.
- Invalidate previous recovery tokens after successful use.
- Notify the user about successful password changes.
- Never send existing passwords through email.

### 5.4 Multi-factor authentication
MFA should be supported for:

- Platform administrators.
- Business owners.
- Users with sensitive permissions.
Time-based one-time passwords may be supported.

Recovery codes must be stored securely and invalidated after use.

### 5.5 Customer authentication
Customer accounts are optional.

Storefront visitors must be able to browse and complete guest checkout without registering an account.

If customer accounts are enabled by a business, their authentication must remain separate from employee workspace permissions.

## 6. Authorization Architecture

### 6.1 Role-Based Access Control
The initial authorization model uses Role-Based Access Control (RBAC).

Example roles:

Role | Typical responsibilities

Platform Administrator | Platform-wide administration

Business Owner | Full access to own business

Business Manager | Operational and configuration management

Operations Employee | Assigned operational tasks

Viewer | Read-only access
These are defaults, not immutable role definitions.

### 6.2 Permission model
Permissions must describe specific actions.

Examples:

- `orders.read`
- `orders.create`
- `orders.update`
- `orders.cancel`
- `customers.read`
- `customers.update`
- `payments.read`
- `payments.reconcile`
- `shipments.read`
- `shipments.update`
- `employees.invite`
- `integrations.manage`
- `settings.manage`
- `audit.read`
Sensitive permissions must not be granted implicitly.

### 6.3 Authorization evaluation
Every protected operation must verify:

1. The user is authenticated.
2. The active tenant exists and is accessible.
3. The user has an active membership.
4. The requested permission is granted.
5. The target resource belongs to the active tenant.
6. Any additional business-specific conditions are satisfied.
Authorization must be performed on the backend.

Frontend visibility controls are not security controls.

### 6.4 Platform administration
Platform administrators have a separate authorization boundary.

Platform-level access must not automatically grant unrestricted access to customer personal information.

Administrative access to tenant business data should be limited, justified, logged and reviewed.

## 7. Multi-Tenant Security
Tenant isolation is a critical security requirement.

### 7.1 Tenant resolution
Tenant context must be resolved and verified server-side.

Possible sources include:

- Authenticated workspace selection.
- Verified tenant-specific routing.
- Authorized platform administration.
A client must not be able to gain access simply by changing a URL parameter or request body.

### 7.2 Application-level isolation
All tenant-owned queries must be scoped to the authorized tenant.

Repository and application services must enforce tenant ownership.

The application must not rely on developers remembering to add tenant filters manually in unrelated locations.

### 7.3 Database-level isolation
PostgreSQL composite foreign keys must prevent relationships across tenants.

Row-Level Security should be evaluated as an additional layer.

When implemented:

- Tenant context must be set transactionally.
- Connection pooling must be safe.
- Policies must cover tenant-owned tables.
- Application roles must not bypass the policies.
- Background workers must establish tenant context explicitly.

### 7.4 Cross-tenant security tests
Tests must verify that:

- A tenant cannot retrieve another tenant's customer.
- A tenant cannot modify another tenant's order.
- A tenant cannot access another tenant's shipment.
- A tenant cannot use another tenant's integration credentials.
- A user cannot switch to a workspace without membership.
- A background job cannot cross tenant boundaries.
These tests are mandatory for every release that changes tenant-scoped access.

## 8. Data Protection

### 8.1 Data classification
Information should be classified according to sensitivity.

Classification | Examples | Protection

Public | Published product catalogue | Controlled public access

Internal | Business settings and reports | Authenticated access

Confidential | Customer contact details and order history | Tenant authorization

Highly sensitive | Password hashes, integration secrets, session tokens | Restricted access and strong protection

### 8.2 Encryption in transit
All production application traffic must use HTTPS.

External API communication must use secure transport.

Invalid or expired certificates must not be silently accepted.

### 8.3 Encryption at rest
Production database storage and backups should use encryption at rest.

Integration credentials must be encrypted before persistence or stored in an appropriate managed secrets service.

Encryption keys must be managed separately from the encrypted data.

### 8.4 Sensitive information
The system must avoid exposing unnecessary personal information.

Examples:

- Do not display full customer phone numbers to roles that do not need them.
- Do not expose full addresses in analytics exports.
- Do not store raw payment card details.
- Do not log passwords, access tokens or secrets.
- Do not retain external payloads without a defined purpose.

## 9. Integration Security
External integrations create additional security risks.

The integration architecture must enforce:

- Tenant-specific credentials.
- Secure credential storage.
- Restricted credential access.
- Secret redaction in logs.
- Webhook signature verification where supported.
- Replay protection.
- Rate limiting.
- Input validation.
- External response validation.
- Audit records for account changes.
Integration credentials must never be exposed in frontend code or API responses.

External provider responses must be considered untrusted input.

## 10. API Security
The API must implement:

- Authentication.
- Authorization.
- Tenant validation.
- Input schema validation.
- Output filtering.
- Rate limiting.
- Request size limits.
- Secure error handling.
- Pagination limits.
- CORS restrictions.
- API documentation and versioning.
The API must not return database stack traces, internal credentials or unnecessary implementation details.

### 10.1 Input validation
All external input must be validated before entering domain logic.

This includes:

- JSON requests.
- URL parameters.
- Query parameters.
- Uploaded files.
- Webhook events.
- External provider responses.

### 10.2 Output security
Sensitive internal fields must not be serialized into general-purpose API responses.

Response objects should expose only the information required by the requesting application and authorized role.

### 10.3 CSRF and CORS
Cookie-authenticated state-changing requests must have CSRF protections appropriate to the deployment model.

CORS must allow only configured origins.

Wildcard origins must not be used with credentialed requests.

### 10.4 Rate limiting
Rate limits should apply to sensitive operations, including:

- Login.
- Password recovery.
- MFA verification.
- Public checkout.
- Webhook endpoints.
- Bulk imports.
- Expensive reporting operations.
Limits should account for the tenant, user, IP address and endpoint as appropriate.

## 11. File Upload Security
Uploaded files must be treated as untrusted.

Controls include:

- File type validation.
- File size limits.
- Safe filename handling.
- Malware scanning where appropriate.
- Restricted storage access.
- Safe download authorization.
- Protection against path traversal.
- Validation of imported spreadsheet and CSV content.
Uploaded files must not be executed by the application.

Import processing must guard against spreadsheet formula injection when generating exports.

## 12. Audit Logging
Important security-sensitive actions must be auditable.

Examples:

- Login and failed login attempts.
- Password and MFA changes.
- Employee invitations.
- Role and permission changes.
- Order cancellation.
- Payment reconciliation.
- Shipment status modification.
- Integration account creation and disconnection.
- Module activation.
- Sensitive data exports.
- Platform administrator access.
Audit records should contain:

- Actor.
- Tenant, when applicable.
- Action.
- Target entity.
- Timestamp.
- Relevant contextual metadata.
- Request correlation identifier where appropriate.
Audit records must not contain secrets or unnecessary personal data.

Normal application users must not be able to modify or delete audit history.

## 13. Privacy and Data Lifecycle
The platform must support responsible personal-data handling.

Requirements include:

- Purpose limitation.
- Data minimization.
- Access restrictions.
- Defined retention periods.
- Controlled export.
- Correction of inaccurate personal information.
- Deletion or anonymization where legally appropriate.
- Secure backup retention and expiry.
Deleting a customer profile must not automatically destroy legally required financial or operational records.

Where appropriate, personal identifiers may be anonymized while preserving necessary transaction history.

Applicable privacy and data-protection obligations must be reviewed before commercial launch in each target market.

## 14. Security of Financial Operations
Financial records require additional integrity controls.

The system must:

- Never store full payment card credentials.
- Keep payment and order statuses independent.
- Preserve payment history.
- Record refunds explicitly.
- Require authorization for reconciliation.
- Validate amounts and currencies server-side.
- Prevent unauthorized modification of completed transactions.
- Record financial adjustments in an auditable manner.
Financial records must not be silently overwritten to make reports appear consistent.

## 15. Security of Background Jobs
Background jobs must follow the same security principles as synchronous API requests.

Every job must establish:

- Tenant ownership.
- Authorized execution context.
- Required permissions or trusted system identity.
- Valid record ownership.
- Safe retry behavior.
Job logs must not expose secrets or sensitive personal data.

A worker must never trust a tenant identifier supplied without validation.

## 16. Secure Development Lifecycle
Security must be integrated into development.

### Development controls

- Code review for security-sensitive changes.
- Dependency vulnerability scanning.
- Static application security testing.
- Input validation tests.
- Authorization tests.
- Tenant isolation tests.
- Secret scanning.
- Secure configuration review.
- Migration review.
- Security regression testing.

### Dependency management
Dependencies must be selected from maintained and trusted sources.

Security updates should be reviewed and applied regularly.

The project should maintain a documented dependency update process.

### Environment separation
Development, staging and production must use separate credentials and databases.

Production secrets must never be copied into local development environments.

## 17. Secure Development Environment
The initial development environment must remain lightweight.

Docker is not required.

Development should use:

- Directly installed runtime tools.
- Local application processes.
- Local PostgreSQL or a managed development database.
- Environment variables for configuration.
- Managed services where appropriate.
Security controls must not depend on containerization.

Production and development must still remain logically and credential-wise isolated.

## 18. Incident Response
The platform must eventually define a security incident response procedure.

The process should include:

1. Detection.
2. Initial assessment.
3. Containment.
4. Investigation.
5. Recovery.
6. Notification where legally required.
7. Documentation.
8. Preventive follow-up.
Examples of incidents include:

- Suspected cross-tenant data exposure.
- Compromised employee account.
- Leaked integration credentials.
- Unauthorized financial changes.
- Data corruption.
- Suspicious bulk exports.

## 19. Security Testing Strategy
Security testing must cover multiple layers.

### Unit tests

- Permission evaluation.
- Domain authorization rules.
- Input validation.
- State-transition restrictions.

### Integration tests

- Tenant-scoped database access.
- Foreign-key enforcement.
- Session handling.
- Credential access.
- Webhook verification.

### End-to-end tests

- Unauthorized workspace access.
- Role restrictions.
- Cross-tenant access attempts.
- Protected administrative operations.
- Guest checkout security.

### Automated security checks
Potential tools include:

- Semgrep.
- Bandit where Python components are used.
- Dependency vulnerability scanners.
- Secret scanners.
- OWASP ZAP for authorized application security testing.
The specific tools will be selected according to the implemented technology stack.

## 20. Security Acceptance Criteria
Security architecture is ready for implementation when:

- Authentication is defined.
- Session management is secure.
- Authorization is backend-enforced.
- Tenant isolation is tested.
- Integration credentials are protected.
- Sensitive data is classified.
- API input and output controls are defined.
- Webhooks are authenticated.
- File uploads are validated.
- Audit logging is specified.
- Financial operations have integrity controls.
- Data retention and privacy requirements are documented.
- Security tests are included in the development process.
- Development and production credentials are isolated.

## 21. Open Decisions

1. Final authentication library and session implementation.
2. MFA rollout requirements.
3. PostgreSQL Row-Level Security implementation.
4. Encryption and secrets-management provider.
5. Audit retention periods.
6. File scanning implementation.
7. Rate-limiting infrastructure.
8. Security monitoring and alerting provider.
9. Privacy compliance requirements for initial launch.
10. Incident notification responsibilities.

## 22. Final Security Principle
Security must protect not only the platform but also the trust relationship between the platform and every business using it.

Every tenant must remain isolated. Every sensitive action must be authorized. Every important operation must be traceable.

**Security is a foundation of the product, not an optional feature.**