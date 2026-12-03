# Epic 4 Context: Design System & Visual Polish

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Game has a cohesive, friendly visual identity with consistent design tokens, smooth animations, and celebratory feedback that feels delightful to a 4-year-old.

## Stories

- Story 4-1: Design Tokens System (Colors, Typography, Spacing)
- Story 4-2: Shape Components with Visual States
- Story 4-3: Silhouette Components & Highlight on Match
- Story 4-4: Match Animation (Smooth Snap into Silhouette)
- Story 4-5: Mismatch Feedback Animation (Shake/Pulse)
- Story 4-6: Round-End Celebration Message
- Story 4-7: Mute Toggle & Settings Panel

## Requirements & Constraints

**Identity & Tokens (FR20–21, FR8, UX-DR1–6):**
- Use a consistent palette: Red (#EF5350), Blue (#42A5F5), Yellow (#FDD835), Green (#66BB6A), Purple (#AB47BC), Pink (#F48FB1), Orange (#FFA726), and Teal (#4DB6AC).
- Background is very light gray (#FAFAFA); high-contrast dark/charcoal silhouettes provide clear targets.
- Typography uses Quicksand/Rubik: display 32px, body 16px, and small 12px. Round-end copy is at least 32px and friendly.
- Spacing uses 4px, 8px, 16px, 24px, and 32px scales.
- Rounded shapes should feel friendly; shape corners or SVG treatment are intentionally soft. Selection uses the warm golden glow (#FFD54F).
- Keep the visual language uncluttered: no visual noise, and every element should serve the interaction.

**Interactive States & Feedback (FR8, FR23–24):**
- Shapes need clear idle, selected, matching, matched, and recovery states.
- Selection is immediate and obvious: glow plus slight scale-up is preferred; it must remain visible until the selected shape changes or a matching attempt occurs.
- On a match, the shape moves smoothly into its silhouette, the origin fades, and the silhouette becomes filled or highlighted with the shape color.
- A matched silhouette remains visible after the match.
- On a mismatch, the silhouette provides a gentle 300–500ms shake/pulse with a small 5–10px amplitude, while the shape recovers to its origin and remains retryable.

**Motion & Performance:**
- Match motion lasts approximately 300–500ms with smooth cubic-bezier easing, without bouncing or overshooting in the primary match path.
- Origin fade and mismatch recovery are similarly brief and smooth.
- Target 60 FPS and avoid stuttering or tap lag. GPU-friendly transform and opacity changes are preferred to layout thrashing.
- Tap-to-feedback latency is required to remain under 100ms.
- The game stays free of time pressure.

**Round Completion & Celebration (FR16, UX-DR25):**
- When all shapes are matched, show “Great job!” or equivalent simple celebratory copy centered on screen.
- The message is vibrant, lasts 1–2 seconds, and fades smoothly without blocking shapes or disrupting the next-round transition.
- Confetti, sparkle particles, and animated character traits are Phase 2 concepts, not Phase 1 requirements.

**Controls & Accessibility:**
- A mute control is parent-facing and available in the top-right play view and optionally through a settings panel. Both locations represent the same mute state.
- Muting suppresses audio while preserving every visual state and feedback cue.
- Interactive targets remain at least 48 CSS pixels with adequate spacing. Shape and silhouette visuals maintain at least 3:1 graphic contrast and do not rely on color alone.
- The design provides audio and visual feedback; mute control is independent of visual feedback.

## Technical Decisions

**Token and Styling Approach:**
- Define reusable tokens for colors, typography, spacing, radii, durations, and easing.
- Store tokens centrally and reference them from components; do not duplicate visual constants across the UI.
- CSS Modules provide scoped styling, while Framer Motion is appropriate for coordinated movement and CSS keyframes are suitable for fast local effects.

**Motion Strategy:**
- Use a smooth cubic-bezier curve for match and visual transitions.
- Separate fast mismatch feedback from longer match choreography so feedback remains immediate.
- Preserve transform and opacity behavior across responsive breakpoints.

**Component and State Scope:**
- Shape and silhouette components expose visual state rather than embedding round or matching rules.
- Selection, matched, feedback, and mute state belong to the shared game state but are reflected through component props.
- The settings panel may overlay the play view without interrupting gameplay.

**Session Behavior:**
- Mute state is needed for the current game session and synchronized between control locations.
- No cross-session audio preference is specified as a Phase 1 requirement.

## UX & Interaction Patterns

- Idle shapes are calm and readable; selection adds instant glow and scale.
- A successful match reads as one continuous action: shape snaps, origin fades, silhouette fills, and the child continues.
- A mismatch reads as a gentle correction: silhouette shakes, shape returns, selection remains available, and the child can retry immediately.
- Round completion celebrates briefly, then play resumes automatically.
- Settings and audio controls remain secondary and unobtrusive but are easy for a parent to access.
- The overall tone is playful, warm, encouraging, and non-punitive.

## Cross-Story Dependencies

- The token system is the visual foundation for shape, silhouette, feedback, and settings components.
- Shape states and silhouette states connect the visual system to the match and mismatch flows.
- Round-completion messaging depends on the round-complete state already established by the gameplay epics.
- Mute controls provide the visual parent-facing surface consumed by the audio system.
