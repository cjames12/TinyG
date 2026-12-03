---
title: 'Repair TypeScript build errors'
type: 'bugfix'
created: '2026-12-01'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context:
  - '{project-root}/package.json'
  - '{project-root}/tsconfig.json'
---

<frozen-after-approval reason="human-owned intent - do not modify unless human renegotiates">

## Intent

**Problem:** `npm run build` stops in `tsc --noEmit` because test-only imports and declarations are stale, test APIs are typed incorrectly, and jsdom types are missing.

**Approach:** Add the missing jsdom dependency types and make surgical test-only corrections without changing application behavior. Restore a passing build and run focused validation.

</frozen-after-approval>

## Implementation Notes

- Added `@types/jsdom` for TypeScript declarations.
- Replaced test-time `global` references with `globalThis`.
- Removed stale test imports and unused variables, and corrected one `userEvent.click` call that had an unsupported second argument.
- Verified `npm run build` passes.

