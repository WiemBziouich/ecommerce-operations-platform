# Definition of Done

**Status:** Initial checklist; tailor to repository tooling and release process.

A work item is done when:

- Its agreed acceptance criteria are met.
- Relevant automated tests pass and meaningful edge cases are covered.
- Tenant ownership and authorization are enforced for affected data and actions.
- Errors and integration failures are visible and recoverable; no important record is silently discarded.
- Changes are reviewed and follow the project's formatting and code-quality checks.
- User-facing behavior and directly related documentation are updated.
- Data migrations, if any, have a reviewed application and recovery plan.
- The change is deployable without exposing credentials or putting protected production data at risk.
