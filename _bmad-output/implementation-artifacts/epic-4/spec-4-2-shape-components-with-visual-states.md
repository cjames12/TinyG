---
title: 'Story 4-2: Shape Components with Visual States'
type: 'feature'
created: '2026-12-03'
status: 'draft'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4/epic-4-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4/spec-4-4-match-animation.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Shape artwork and its interaction states are currently rendered inline in `App`, making the visual treatment harder to keep consistent. The selected cue exists, but matching lacks a persistent, semi-transparent shape at the silhouette.

**Approach:** Extract the existing SVG artwork and shape button into reusable, presentational components. Keep the existing design tokens and CSS snap animation, while making idle, selected, matching, and matched visuals explicit and consistent.

## Boundaries & Constraints

**Always:**
- Keep game rules and state in the existing game store and matching utilities; shape components receive state and callbacks through props.
- Preserve the shape catalog colors, accessible button semantics, responsive layout, and 48px minimum hit target.
- Keep selection immediate, with the golden glow and 1.1× scale. Matching uses the existing 400ms CSS snap and smooth easing, then remains visible at 0.55 opacity at the silhouette.

**Never:**
- Do not add Framer Motion or another runtime dependency.
- Do not change match logic, board positions, silhouette-target visuals, or the existing snap timing and coordinate calculation.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Idle shape | `selected=false`, `matching=false`, `matched=false` | Normal-scale, unselected shape; enabled button with `aria-pressed=false` | No new fallback; use existing catalog entry |
| Selected shape | `selected=true` | Golden glow and 1.1× scale appear immediately; `aria-pressed=true` | Selection remains controlled by the store |
| Successful match | `matching=true`, `matched=true`, target position/style supplied | Existing snap runs; shape fades to 0.55 opacity and stays at the target, with the matched button disabled | Preserve current match and animation lifecycle |

</frozen-after-approval>

## Code Map

- `src/App.tsx` -- Maps board items, currently defines `ShapeArtwork`, derives selection/match state and target-position animation variables, and renders both shape and target buttons. Replace only the shape-button markup with `ShapeTile`; reuse the SVG for target artwork and leave target rendering and match handling intact.
- `src/App.css` -- Owns shared board-button geometry and shape state selectors. Apply the 12% shape-button corner radius, exact 1.1 selected scale, and matched fade; preserve the current snap keyframe duration, easing, and coordinate inputs.
- `src/components/ShapeArtwork.tsx` -- New shared SVG primitive. Move the current viewBox and artwork paths without changing shape geometry; it is used by both the shape and silhouette.
- `src/components/ShapeTile.tsx` -- New presentational shape button. Accept shape ID, selected/matching/matched state, position/animation style, and selection callback; use existing catalog labels and color tokens.
- `src/components/ShapeTile.test.tsx` -- New focused component tests for idle, selected, matching, matched, accessibility attributes, and selection callback.
- `src/game/shapeCatalog.ts` -- Existing source of labels and color tokens; reuse as-is.
- `src/game/gameStore.ts` -- Existing `animatingShapes` and `matchedShapes` provide the transient and persistent states; do not alter store behavior.
- `src/game/story-4-4-match-animation.test.ts` -- Existing CSS snap contract; preserve its timing and easing behavior.

## Tasks & Acceptance

**Execution:**
- [ ] `src/components/ShapeArtwork.tsx` -- Extract the inline SVG artwork for reuse by shape and target rendering without changing paths.
- [ ] `src/components/ShapeTile.tsx` -- Add a typed presentational button that exposes idle, selected, matching, and matched states through props and accessible button attributes.
- [ ] `src/App.tsx` -- Use `ShapeTile` for shape board items, passing existing store state, color/position styles, animation deltas, and selection callback; preserve target rendering and game flow.
- [ ] `src/App.css` -- Align selected scale to 1.1, give the shape button a 12% radius, and animate matching opacity from 1 to 0.55 alongside the existing snap; retain 400ms smooth easing and final matched opacity.
- [ ] `src/components/ShapeTile.test.tsx` -- Verify state classes, button accessibility/disabled behavior, and selection callback.

**Acceptance Criteria:**
- Given a shape is idle, when rendered, then it appears at normal scale with its catalog color and an enabled, unselected accessible button.
- Given a shape is selected, when selection state updates, then it immediately shows the golden glow and 1.1× scale without changing selection behavior.
- Given a shape is successfully matched, when the existing snap runs, then it moves to the silhouette using the current 400ms CSS animation and smooth easing, fades to 0.55 opacity, and remains there as a disabled matched shape.
- Given the shape board renders both shapes and silhouettes, when the shared artwork is used, then all existing SVG geometry, catalog colors, target behavior, and responsive hit targets remain unchanged.
- Given a mismatch occurs, when existing feedback runs, then the new components do not alter mismatch recovery, selection, or target feedback.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

The source story mentions Framer Motion, but the approved Story 4-4 spec explicitly keeps match movement in CSS and prohibits adding Framer Motion. Reuse that established snap rather than introducing a dependency. Use the existing silhouette artwork opacity (`0.55`) for the matched shape so the two visual states remain consistent. The catalog, design-token stylesheet, and global CSS are the current implementation conventions; do not migrate to CSS Modules as part of this story.

## Verification

**Commands:**
- `npm test -- src/components/ShapeTile.test.tsx src/game/story-4-4-match-animation.test.ts` -- expected: focused component and existing snap tests pass.
- `npm run build` -- expected: TypeScript and production build complete successfully.
