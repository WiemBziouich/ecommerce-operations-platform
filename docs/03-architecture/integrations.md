# Integrations

**Status:** Initial integration strategy.

## Integration categories

- Sales channels and external e-commerce platforms.
- Delivery and carrier providers.
- Payment providers.

## First pilot

The Fasrod pilot is expected to validate website and social-commerce order workflows, Navex delivery integration, shipment status synchronization and COD-related operations.

## Integration principles

- Isolate provider-specific behavior behind adapters.
- Validate and record incoming updates; do not invent statuses or silently drop records.
- Provide retry, monitoring, reconciliation and actionable error reporting.
- Keep credentials protected and configuration tenant-scoped.
- Design integrations so a provider outage does not corrupt internal order history.
