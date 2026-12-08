---
title: 'Story 4-1: Design Tokens System (Colors, Typography, Spacing)'
type: 'feature'
created: '2026-12-02'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'fd680c2f1369d75fa232e42ab8d6e50eb30c5285'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-4/epic-4-context.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture-TinyG-2026-11-20/ARCHITECTURE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Visual values are scattered through global and component CSS, making the game difficult to keep consistent or update. The existing shape catalog already centralizes the colors assigned to game shapes, but spacing, typography, and animation values are inconsistently specified.

**Approach:** Add a shared CSS custom-property token layer for the visual system, then migrate existing UI styles to consume those tokens without changing gameplay behavior or the current shape palette. Keep the existing shape catalog as the source for dynamic per-shape colors and bundle local Quicksand/Rubik font files so the token font stack is available consistently.

## Boundaries & Constraints

**Always:** Preserve current UI appearance, interactions, responsive behavior, reduced-motion handling, and shape colors unless a requirement specifically adds a named token. Keep values reusable and use existing token conventions where possible.

**Never:** Add a runtime styling dependency, change gameplay state or component behavior, or introduce remote font requests. Use locally bundled font assets only.

</frozen-after-approval>

## Code Map

- `src/App.css` -- Global styles and the existing `--ink`/`--purple` variables; migrate repeated colors, spacing, typography, and animation values to tokens while preserving responsive rules.
- `src/styles/celebration-message.css` -- Existing Quicksand/Rubik stack and repeated celebration sizes, colors, and timings; consume shared tokens without changing message timing or reduced-motion behavior.
- `src/styles/settings-panel.css` and `src/styles/mute-toggle.css` -- Component styles with repeated spacing, typography, and colors; replace shared values with tokens while preserving layout and interaction states.
- `src/silhouette-tokens.css` -- Existing silhouette and shake custom properties imported by `src/App.tsx`; retain these specialized names/behavior and reuse or alias shared tokens only where that does not break Story 4-3.
- `src/main.tsx` -- Global stylesheet entry point; import the new shared token stylesheet here so tokens exist regardless of component mount order.
- `index.html` and `public/fonts/` -- HTML head and static asset location; preload and serve locally bundled font files without a third-party runtime request.
- `src/game/shapeCatalog.ts` -- Canonical source of dynamic per-shape color values and token-role mapping; preserve `getShapeColor` for callers needing concrete colors and use the token helper for rendered CSS colors.
- Existing `src/game/*test.ts` -- Story 3-3 validates palette contrast and Story 4-3 asserts shape color rendering and silhouette tokens; preserve their behavioral guarantees and add focused token coverage alongside established tests.

## Tasks & Acceptance

**Execution:**
- [x] `src/styles/design-tokens.css` -- Define named CSS custom properties for the eight primary shape-color roles using the existing palette values, background/ink/accent colors, Quicksand/Rubik font stack, display/body/small sizes (32px/16px/12px), spacing scale (4px/8px/16px/24px/32px), fast/normal animation durations (300ms/400–500ms), and smooth easing -- provide the reusable visual foundation without changing existing colors.
- [x] `public/fonts/`, `src/styles/design-tokens.css`, and `index.html` -- Add locally bundled Quicksand/Rubik font assets, define their `@font-face` rules and preload them -- make the font stack consistent and avoid remote requests.
- [x] `src/main.tsx` -- Import the shared token stylesheet -- make global tokens available to all app and component styles.
- [x] `src/App.css`, `src/styles/celebration-message.css`, `src/styles/settings-panel.css`, and `src/styles/mute-toggle.css` -- Replace duplicated fixed design values with shared tokens where semantically equivalent -- establish consistent design usage without changing layout or feedback behavior.
- [x] `src/game/story-4-1-design-tokens.test.ts` -- Verify required token names/values, local font declarations, and that the existing shape catalog still exposes the eight required color roles -- guard the design contract against regressions.
- [x] Existing visual and accessibility tests -- Keep Story 3-3 palette-contrast and Story 4-3 silhouette/color behavior passing -- ensure tokenization preserves existing requirements.

**Acceptance Criteria:**
- Given the design token stylesheet is loaded, when application styles are evaluated, then tokens provide red, blue, yellow, green, purple, pink, orange, and teal shape colors.
- Given typography styles consume tokens, when display, body, or small text is styled, then locally bundled Quicksand/Rubik fonts are available through the token font stack at 32px, 16px, and 12px sizes.
- Given components use spacing and animation values, when those styles are applied, then the token scale provides 4px, 8px, 16px, 24px, 32px spacing, 300ms fast timing, 400–500ms normal timing, and smooth easing.
- Given the app renders before and after tokenization, when existing gameplay and responsive styles are used, then shape colors, contrast, interactions, animation feedback, and reduced-motion behavior remain unchanged.

## Implementation Notes

- Added the shared CSS token layer and locally bundled Quicksand/Rubik WOFF2 assets with their SIL Open Font Licenses. Existing `SHAPE_CATALOG` runtime colors remain unchanged and map to the eight primary CSS color roles, with an additional token for the existing ninth shape color.
- Migrated equivalent global, celebration, settings, and mute-toggle styles to shared color, typography, spacing, duration, and easing tokens. Preserved distinct timings, responsive rules, and specialized silhouette tokens.
- Added focused contract tests for token values, local font declarations/preloads, and the unchanged dynamic shape palette.
- Review corrections mapped shape tokens to the existing catalog palette, routed rendered shape colors through those tokens, preserved original transition durations, avoided preloading the fallback Rubik font, and added coverage for token adoption and RGB consistency.
- Review raised existing planning-palette/contrast and sub-48px icon-target/28px mobile-celebration issues; these remain deferred because they predate this story and were not changed.
## Spec Change Log

## Review Triage Log

- medium — Deferred planning palette mismatch: architecture and UX specify palette values that differ from the current `shapeCatalog` values; the approved story intentionally keeps current rendered colors, so reconciling the two palettes is follow-up work.
- medium — Deferred contrast shortfall in planned palette: yellow `#FDD835` against `#FAFAFA` does not meet the stated 3:1 graphics contrast target; the palette is not the current runtime catalog and remains a planning follow-up.
- medium — Deferred control target sizing: existing desktop/mobile mute and settings icon buttons lack a 48px minimum and remain below that target; these styles predate this token change.
- medium — Deferred mobile celebration size: existing celebration CSS allows 28px below the prior 32px minimum requirement; preserving responsive behavior was part of this story.
- low — Patched status mismatch by setting sprint story state to `review` alongside spec completion; they were inconsistent during review.
- low — Patched Epic 4 context story labels from dotted numbering to sprint-standard hyphen numbering.
- low — Patched font preload to preload only Quicksand; Rubik remains bundled and declared as fallback, avoiding an unnecessary preload.
- low — Patched token regression coverage to verify migrated global/component styles reference shared tokens.
- low — Patched token test coverage to verify the RGB shadow channels match the selection hex value.
- low — Patched the token test description to distinguish eight primary roles from the extra catalog color token.

## Verification

**Commands:**
- `npm test -- src/game/story-4-1-design-tokens.test.ts src/game/story-3-3-color-contrast.test.ts src/game/story-4-3-silhouette-components.test.ts src/App.vibration-guard.test.tsx` -- expected: all selected tests pass.
- `npm run build` -- expected: TypeScript and production build complete successfully.

**Results:**
- Focused test command: passed (4 test files, 73 tests).
- Production build: passed.
- Additional App interaction suite: 10 pre-existing `src/App.test.tsx` failures; same order-dependent test isolation issue documented in `deferred-work.md`. Vibration guard and all other selected files passed.
