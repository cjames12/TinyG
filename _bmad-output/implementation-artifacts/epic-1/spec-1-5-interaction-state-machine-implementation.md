---
title: 'Story 1-5: Interaction State Machine Implementation'
type: 'refactor'
created: '2026-12-04'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'a3ad79228643617cb7a7fb3c2f1137bace812cc5'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** `gameStore` declares a `VALID_TRANSITIONS` table, but no action uses it. Every action writes `state` directly, and the real flow (`selecting → feedback`) is not in the table. The table also lists a `matching` state that nothing uses. `startNewRound` sets `roundComplete` but nothing in the app calls it, so a finished round never reaches `roundComplete`. Nothing records state changes, so the flow cannot be traced in tests.

**Approach:** Send every `state` change through one transition helper, also exposed as a `transitionTo(next, action)` store action that returns whether the move happened. The helper checks the move against a corrected transition table, refuses invalid moves with a `console.warn`, and appends each real change to a bounded `stateLog` in the store. A match that completes the round moves the store to `roundComplete`. The `matching` state and `startNewRound` are removed.

## Boundaries & Constraints

**Always:**
- The transition table describes the real flow:
  - `idle → selecting`
  - `selecting → feedback | roundComplete`
  - `feedback → animating | selecting | roundComplete`
  - `animating → selecting | roundComplete`
  - `roundComplete → selecting | idle`
  - Every state may go to `selecting`, because round resets (`initializeRound`, `advanceToNextRound`) are valid from anywhere.
- A transition to the current state is a silent no-op: no log entry, no warning.
- `stateLog` entries are `{ from, to, action }`. The log keeps at most the last 50 entries.
- `canTransitionTo` stays public and reads the same table.
- Story 1-4 behavior is unchanged:
  - Taps work in `selecting`, `feedback` and `animating`.
  - Taps are ignored in `idle` and `roundComplete`.
  - `attemptMatch` keeps the current state when it is already `feedback` or `animating`.
- `remove*` actions return to `selecting` only from `feedback` or `animating`, never from `roundComplete` or `idle`.

**Never:**
- No changes to visuals, CSS, timings, sounds, `App.tsx` behavior or round generation.
- No logging to the console for valid transitions.
- No new dependencies such as a state-machine library.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Match flow | `selecting`, match then animation ends | log `selecting→feedback (attemptMatch)`, `feedback→animating`, `animating→selecting` | N/A |
| Final match | last unmatched pair matched | state `roundComplete`; later `removeAnimatingShape` keeps `roundComplete` | N/A |
| Next round | `roundComplete`, `advanceToNextRound` | state `selecting`, logged | N/A |
| Invalid move | `idle`, `transitionTo('animating', 'test')` | state unchanged, nothing logged, returns `false` | `console.warn('Invalid transition: idle -> animating')` |
| Same-state | `selecting`, `advanceToNextRound` | state `selecting`, no log entry | N/A |
| Log bound | more than 50 transitions | `stateLog.length === 50`, newest last | N/A |

</frozen-after-approval>

## Code Map

- `src/game/gameStore.ts`
  - `GameState` union and `VALID_TRANSITIONS`: drop `matching`, fix the table.
  - `state` is written directly in these actions: `initializeRound`, `advanceToNextRound`, `attemptMatch`, `addAnimatingShape`, `removeAnimatingShape`, `addShakingTarget`, `removeShakingTarget`, `startNewRound`. Route every one through the helper.
  - In `attemptMatch`, use `isRoundComplete` (exported from `./shapeMatching`) to detect the final match.
  - Remove `startNewRound` from the interface and the implementation.
  - Leave `INTERACTIVE_STATES` and `canProcessTap` unchanged.
- `src/game/gameStore.test.ts`
  - Transition tests are around lines 35–70; `startNewRound` tests are at about 268–284 and 399.
  - The `canTransitionTo('matching')` assertion is at line 50.
  - Rewrite these to the new table and the auto-`roundComplete` behavior.
- `src/App.test.tsx`
  - `beforeEach` replaces the whole store with `getInitialState()`, so the new `stateLog` field resets automatically.
  - The auto-advance test (roundComplete → selecting) must still pass.
- `src/App.tsx` (~line 115) calls `advanceToNextRound` after the celebration. Reuse it; do not change it.
- `src/game/story-2-3-*`, `story-2-4-*`, `story-3-4-*` and `story-3-5-*` tests call `advanceToNextRound` or `remove*` from `selecting` and expect `selecting`. With the same-state no-op rule they need no change.

## Tasks & Acceptance

**Execution:**
- [x] `src/game/gameStore.ts`:
  - Remove `matching` and `startNewRound`, and fix `VALID_TRANSITIONS`.
  - Add `stateLog: StateTransition[]` and a pure helper that returns the `{ state, stateLog }` patch for a valid move. Actions spread the patch into their own `set`; the public `transitionTo` action uses the same helper. For a same-state move it returns `{}`. For an invalid move it warns and returns `{}`.
  - Route every state write through the helper. Make the final match go to `roundComplete`. Guard `remove*` so they never leave `roundComplete` or `idle`.
- [x] `src/game/gameStore.test.ts`:
  - Replace the `startNewRound` and `matching` tests.
  - Cover every matrix row, including the log contents and order, the invalid-move warning (spy on `console.warn`), and the 50-entry cap.
  - Add `stateLog: []` to the `beforeEach` resets.

**Acceptance Criteria:**
- Given the store, when any action changes `state`, then the move appears in the transition table and is the newest `stateLog` entry, with the action name.
- Given a full round played through the rendered `App`, when the last pair matches and the celebration ends, then the store went `roundComplete → selecting` and the new round is playable.
- Given the full suite, when `npx vitest run` and `npm run build` run, then both pass.

### Review Findings

Branch code review on 2026-12-04, covering `master...epic-1-shape-matching-interaction-core` (Stories 1-4 and 1-5, `src/` and `AGENTS.md`). Layers: Blind Hunter, Edge Case Hunter, Verification Gap (no gaps found), and Acceptance Auditor.

- [x] [Review][Patch] The "correct tap during shake" App test did not check the announcement [src/App.test.tsx:84]
- [x] [Review][Patch] The "select right after match" App test did not prove the store was busy. It now asserts `animating` before the next selection [src/App.test.tsx:106]
- [x] [Review][Patch] Removed the stale comment "colored shape is removed from DOM". Since Story 4-4, matched sources stay in the DOM, disabled [src/App.test.tsx:103]
- [x] [Review][Patch] Added the missing blank line between two App tests [src/App.test.tsx:62]
- [x] [Review][Defer] The celebration timer restarts on every store update because the effect depends on `[complete, store]` [src/App.tsx:124] — deferred: existed before this branch
- [x] [Review][Defer] `handleTargetTap` repeats the `canProcessTap` guards inline [src/App.tsx:127] — deferred: existed before this branch
- [x] [Review][Defer] `ARCHITECTURE.md` still mentions the removed `startNewRound` [_bmad-output/planning-artifacts/architecture-TinyG-2026-11-20/ARCHITECTURE.md:150] — deferred: planning doc
- [x] [Review][Defer] The `GameState` names in the epic-1 context are out of date [epic-1/epic-1-context.md] — deferred: context doc
- [x] [Review][Defer] The 400ms remove-timers are never cleared, so a stale timer could reach a reset store (Blind Hunter and Edge Case Hunter) [src/App.tsx:152] — deferred: already listed in deferred-work.md from Story 1-4
- [x] [Review][Defer] The AGENTS.md layout diagram is incomplete [AGENTS.md] — deferred: already listed in deferred-work.md from Story 1-4

**Rejected:**

Ruled out by the spec — each is behavior the approved spec requires:
- The "any state → `selecting`" bypass is too broad: the frozen spec says every state may go to `selecting`.
- Public `transitionTo` is an escape hatch: the spec's Approach requires it.
- `canTransitionTo` returns `false` for a same-state move: the frozen spec makes a same-state move a silent no-op.
- `transitionTo` returns the same `false` for a no-op and a refused move: a same-state move is a no-op by spec; tri-state is low value.
- A final match overrides "keep `feedback`/`animating`": the spec's Approach requires a completing match to go to `roundComplete`.

False — the claimed problem can't happen:
- `console.warn` fires on ordinary taps during `roundComplete`: when the round is complete every target is matched, so App's matched guard returns before `attemptMatch`, and every source is disabled.
- The 1-4 "tap during `roundComplete`" row has no App test: as above, App can't send that tap.
- The store gets stuck in `feedback` if a caller skips `add*`: App is the only caller and always calls `add*` after `matched`/`mismatch`.
- Sprint status says `review` while the specs say `done`: this is by design. bmad-build marks the spec done and the story `review` until code review closes it.
- The diff has no story artifacts: I narrowed the diff to code on purpose; the commits do include the specs and sprint-status.
- `log.at(-2)` doesn't pin `from`: intentional, because the state before the final match depends on timing.

Low and existed before this branch:
- `advanceToNextRound` has no guard; App calls it only from `roundComplete`.
- `idle` is unreachable.

Low, not worth fixing now:
- `stateLog` has no round marker: nothing reads the log yet.
- The Story 3-4 test is still shallow: it was equally a table check before.
- No App-level test for a shake ending after `roundComplete`: the store-level `it.each` covers the guard.

## Implementation Notes

- Implemented directly in the main session, without an implementation subagent.
- `transitionPatch` (pure) holds the guard, warning and log logic. Actions spread it into their own `set`, and `transitionTo` wraps it. `isValidTransition` allows `→ selecting` from any state, so `VALID_TRANSITIONS` lists only the non-reset edges.
- `canTransitionTo` returns `false` for a same-state move because that is now a no-op, not a transition.
- `src/game/story-3-4-error-recovery.test.ts`: the test "transition back to selecting immediately" asserted `selecting → selecting`. It now starts from `animating`, which is the mismatch path its comment describes. The expectation is unchanged.
- `src/App.test.tsx`: the auto-advance test now also asserts that the last two log entries are `→ roundComplete (attemptMatch)` and `roundComplete → selecting (advanceToNextRound)`. This covers the App-level acceptance criterion.
- Matrix audit, all in `gameStore.test.ts` › "State Log":
  - Match flow → "logs the match flow…"
  - Final match and Next round → "moves to roundComplete on the final match…"
  - Invalid move → "refuses an invalid move…"
  - Same-state → "does not log a same-state move"
  - Log bound → "keeps only the last 50 transitions…"

## Spec Change Log

## Review Triage Log

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | blind | `VALID_TRANSITIONS` still lists `selecting` edges that the reset bypass makes redundant | low | True, but harmless: the table mirrors the spec's listed flow and the bypass agrees with it. Nothing diverges. | reject (negligible) |
| 2 | blind, edge | The `→ selecting` bypass accepts any caller, including `transitionTo('selecting')` from `roundComplete` | false | The frozen spec requires "Every state may go to `selecting`". No production caller uses `transitionTo`. | reject |
| 3 | blind | Public `transitionTo` with a free-form `action: string` is an escape hatch | false | The spec's Approach requires a public `transitionTo(next, action)`. | reject |
| 4 | blind | A refused move lets `round` change while `state` does not | false | Every action's target is always valid. Resets go to `selecting` (always allowed). `attemptMatch` runs only in interactive states, which all allow `feedback`/`roundComplete` or keep the same state. `add*` is guarded to `feedback`, and `remove*` to `feedback`/`animating`. | reject |
| 5 | blind, verif-gap | No log test for the shake path (`addShakingTarget`/`removeShakingTarget`) or `initializeRound` | medium | The action names were not asserted anywhere; a wrong string would pass. | patch — added "logs the mismatch flow…" and "logs initializeRound…" |
| 6 | blind, verif-gap | Final match during `feedback`/`animating` is not tested for reaching `roundComplete` | medium | Only the `selecting` path was covered, and the App test depends on timing. | patch — added `it.each(['feedback','animating'])` |
| 7 | blind, verif-gap | The `remove*` guard keeping `roundComplete`/`idle` is untested (a shake ending after the final match) | medium | Removing the guard would not fail any test, yet App can reach this through the 400ms shake timeout. | patch — added `it.each(['roundComplete','idle'])` |
| 8 | blind | The log-cap test does not prove the oldest entries are dropped | low | It asserted only the length and the newest entry. The fix was a direct assertion. | patch — loop count derived from `STATE_LOG_LIMIT`; asserts `log[0]` |
| 9 | blind | `console.warn` spy not restored if an assertion fails | low | `mockRestore` ran after the assertions. The fix is a direct correction. | patch — `afterEach(vi.restoreAllMocks)` |
| 10 | blind | The Story 3-4 test's `setState({state:'animating'})` leaks to later tests | false | No later test in that file reads the store, and Vitest isolates modules per file. | reject |
| 11 | blind | `canTransitionTo(current)` now returns false; `idle` is never entered | false | Same-state-as-no-op is in the frozen spec, and no production code calls `canTransitionTo`. Unreachable `idle` existed before this story and was out of scope. | reject |
| 12 | blind | Sprint-status update missing from diff | false | It happens in step 5, before the commit. | reject |
| 13 | blind | Verification results not recorded in the spec | false | Fixing it would mean editing this build's spec. Results: 613/613 tests, build passes. | reject |

## Verification

**Commands:**
- `npx vitest run` -- expected: 0 failures
- `npm run build` -- expected: success
