# Domain Model

**Status:** Initial domain concepts; detailed entities and lifecycle rules to be validated.

## Core concepts

- **Tenant / Business:** An isolated business workspace with its own configuration.
- **User / Membership:** An employee identity and its role within a tenant.
- **Product / Variant:** A catalogue item and its sellable options, when catalogue features are enabled.
- **Customer:** A buyer profile associated with business activity.
- **Order / Order Line:** A purchase request and its items, source and lifecycle.
- **Shipment:** A fulfilment and delivery record linked to an order and potentially a carrier.
- **Payment / COD Reconciliation:** Payment records and amounts due or collected.
- **Integration:** A tenant-configured connection to an external system.

## Modeling principles

- Tenant ownership must be explicit and enforced.
- Model order, shipment and payment lifecycles separately while preserving their relationships.
- Store source and synchronization history for externally managed records.
- Keep product and customer-account features optional where business configuration permits.
