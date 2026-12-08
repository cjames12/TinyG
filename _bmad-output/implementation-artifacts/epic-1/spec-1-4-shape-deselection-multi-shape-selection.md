---
title: 'Story 1-4: Shape Deselection & Multi-Shape Selection'
type: 'bugfix'
created: '2026-12-03'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'd91981c083759938338d7a8896c9b5ee09692e5c'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** For ~400ms after every match or mismatch the store sits in `feedback`/`animating`, and `selectShape` silently drops taps, so a child who quickly picks the next shape gets no selection. Separately, `App.handleTargetTap` decides match/mismatch with its own pure call and fires sound/animation, while `store.attemptMatch` is ignored outside `selecting` — so the UI can celebrate a match the store never recorded. Unblocking selection (this story) makes that desync easy to hit, so both must be fixed together.

**Approach:** Treat `selecting`, `feedback`, and `animating` as interactive states: shape selection and match attempts are accepted in all three; per-shape guards (`animatingShapes`, `shakingTargets`, matched) remain the only per-piece locks. `store.attemptMatch` becomes the single source of truth and returns its result; `App` drives sound, animation, and announcements only from that returned result.

## Boundaries & Constraints

**Always:** Keep toggle-off on re-tapping the selected shape (established convention, asserted by Story 3-4/3-5 tests and the story's "Deselection" title). Selection cue stays instant (no transition added). Mismatch keeps the shape selected. A target that is shaking or a shape that is animating/matched still ignores taps. Only `matched`/`mismatch` results change the state machine; `no-selection`/`already-matched` leave it untouched.

**Never:** No changes to visuals, CSS, timings (400ms), sounds, or round generation. Do not remove `matching`/`startNewRound`/`canTransitionTo` (Story 1-5 scope). No interaction in `idle`/`roundComplete`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Switch shapes | A selected, tap B (`selecting`) | B selected, A cue removed | N/A |
| Select right after match | `feedback`/`animating` after a match, tap shape B | B selected immediately | N/A |
| Correct tap during shake | mismatch shaking target X, tap correct target Y | store records match, `correct` sound, snap | N/A |
| Re-tap selected shape | A selected, tap A | selection cleared | N/A |
| Tap during round complete | `roundComplete`, tap shape or target | nothing changes, no sound | `attemptMatch` returns `ignored` |
| Target tap with no selection | nothing selected, tap target | no state change, no sound | result `no-selection` |

</frozen-after-approval>

## Code Map

- `src/game/gameStore.ts` -- `selectShape` / `attemptMatch` guard on `state !== 'selecting'` (lines ~127, ~151); `attemptMatch` returns void and always sets `feedback`. `addAnimatingShape`/`addShakingTarget` promote `feedback`→`animating`; `remove*` return to `selecting` when both sets are empty — reuse as-is.
- `src/game/shapeMatching.ts` -- pure `selectShape` (toggle) and `attemptMatch` returning `MatchResult`; reuse, do not change.
- `src/App.tsx` -- `handleTargetTap` (~line 130) calls `attemptMatchLogic` (pure) then `store.attemptMatch`; must switch to the store's return value and drop the `attemptMatchLogic` import.
- `src/game/gameStore.test.ts` -- "prevents selection in non-selecting state" and "prevents attempts in non-selecting state" encode the old blocking; rewrite to the new contract.
- `src/App.test.tsx` -- `beforeEach` only resets `isMuted`/`showSettings`; round/state leak between tests (deferred-work item from spec-remove-vibration-dead-code). The test "dispatches the correct feedback…" reproduces the blocked-selection bug.

## Tasks & Acceptance

**Execution:**
- [x] `src/game/gameStore.ts` -- Add interactive-state check (`selecting|feedback|animating`) for `selectShape` and `attemptMatch`; `attemptMatch` returns `MatchResult | 'ignored'`, applies the pure result, and moves `selecting`→`feedback` only on `matched`/`mismatch` (otherwise keep current state) -- single source of truth, no dropped taps.
- [x] `src/App.tsx` -- In `handleTargetTap`, call `store.attemptMatch` first and branch on its return to add animating/shaking, announce, and `playFeedback`; remove the pure `attemptMatchLogic` call -- eliminates UI/store desync.
- [x] `src/game/gameStore.test.ts` -- Replace the two blocking tests with: selection and attempts accepted in `feedback`/`animating`; ignored (returns `ignored`) in `roundComplete`/`idle`; `no-selection` leaves state unchanged; matrix rows covered.
- [x] `src/App.test.tsx` -- Reset full store (fresh round via `initializeRound`, `state: 'selecting'`, empty sets, `roundNumber: 1`) in `beforeEach`; add a test: mismatch, then tap the correct target during the shake → matched + `correct` sound + progress increments.

**Acceptance Criteria:**
- Given any matrix scenario, when executed through the rendered `App`, then the store state, DOM classes, announcement, and `playFeedback` calls agree.
- Given the full suite, when `npm test` runs, then all tests pass including the 10 previously order-dependent `App.test.tsx` failures.

## Implementation Notes

- The branch code review (2026-12-04) covered Stories 1-4 and 1-5 together. See `### Review Findings` in `spec-1-5-interaction-state-machine-implementation.md`.

- Implemented directly, without a subagent. `INTERACTIVE_STATES` in `gameStore.ts` gates `selectShape` and `attemptMatch`. `attemptMatch` keeps the current state when it is already `feedback` or `animating`.
- Deviation: only 6 of the 10 baseline `App.test.tsx` failures were caused by state leaking between tests. The other 4 tests were out of date with shipped behavior:
  - Story 4-4 keeps matched sources in the DOM, disabled and snapped onto the target.
  - Story 2-3 replaced the "Play again" button with auto-advance after the celebration.
- Those tests now pick sources with an `unmatchedSources()` helper and assert the snap and auto-advance behavior. Before this change, all 10 App tests failed at baseline `d91981c`.

## Spec Change Log

## Review Triage Log

| # | Layer | Finding | Verdict | Route / Evidence |
|---|-------|---------|---------|------------------|
| 1 | verification-gap, blind, edge | No rendered-App test for target tap with no selection; other matrix rows only tested at store level | medium | patch: added App tests "ignores target taps when no shape is selected" and "switches selection between shapes and clears it on re-tap" |
| 2 | blind, edge | `attemptMatch` not tested in `feedback` state | low | patch: animating test turned into `it.each(['feedback','animating'])` |
| 3 | blind, edge | `roundComplete` → `ignored` row unreachable in App (App never sets `roundComplete`) | low | reject: no harm; when a round is complete every board button is disabled; state-machine wiring belongs to Story 1-5 |
| 4 | edge | Pending 400ms remove-timers in `handleTargetTap` are never cleared on unmount or round change | maybe-false | defer: existed before this story; harm unverified (see deferred-work) |
| 5 | edge | Same shaking target tapped twice before re-render plays mismatch twice | false | React flushes re-renders between discrete click events, so the App-level `shakingTargets` guard sees fresh state |
| 6 | edge | Target tap with no selection gives no feedback | false | Matches the approved matrix row ("no state change, no sound") |
| 7 | blind | deferred-work spec-1-1 entry asks for re-tap to stay selected | false | The approved spec deliberately keeps toggle-off (Always section); story 3-4/3-5 tests assert it |
| 8 | blind | Epic AC "rapid taps / no double-selection" not covered | low | reject: toggle on re-tap is the approved behavior; no defect shown |
| 9 | blind | `animating` store test sets the state with empty animation sets | low | reject: covers the gate, not concurrent animation timing; adding that would need extra fixtures for no demonstrated defect |
| 10 | blind | Auto-advance App test uses real timers (~1.5s) | low | reject: stable in 3 repeated runs; a fake-timer conversion adds complexity |
| 11 | blind | sprint-status edits outside this story; 1-4 status mismatch | false | Sprint-status reconciliation was approved by the user this session; 1-4 status is synced at present step |
| 12 | blind | Empty Implementation Notes / triage sections | false | Filled during review/present per workflow |
| 13 | blind | Story commit mixes AGENTS.md and the artifact reorg | false | User explicitly asked for AGENTS.md and the reorg to ship with the epic/story work |
| 14 | blind | AGENTS.md layout gaps (no epic-3 in diagram, cross-epic specs, root STORY_* reports, `story_location`) | low | defer: fix edits agent-context file |
| 15 | blind | Absolute Windows path in STORY_4-6 report | low | reject: existed before this story; doc-only |

## Verification

**Commands:**
- `npx vitest run` -- expected: 0 failures
- `npm run build` -- expected: success
