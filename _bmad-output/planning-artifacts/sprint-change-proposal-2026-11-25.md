---
title: "Sprint Change Proposal — Remove Device Vibration"
project: TinyG
date: 2026-11-25
author: cjlansangan (via bmad-correct-course)
status: approved
approved: 2026-11-25
approved_by: cjlansangan
scope: Moderate
trigger_commit: 51f862e
---

# Sprint Change Proposal — Remove Device Vibration

## 1. Issue Summary

**Problem statement:** On 2026-11-24 the product requirement changed: TinyG must not use device vibration (haptic feedback) for any game interaction, success or mismatch. The silhouette shake animation is now the primary mismatch cue; success is conveyed by snap animation, origin fade, and success sound.

**Discovery:** Commit `51f862e` ("Remove device vibration feedback - silhouette shake is primary feedback") implemented the change in code (`App.tsx` no longer calls `vibrateForSuccess`/`vibrateForMismatch`; vibration tests removed) and edited Stories 3.4 and 3.6 in `stories-part2.md` only. The 2026-11-25 `bmad-sprint-planning` readiness gate returned **CONCERNS** because `epics.md`, the PRD, Architecture, UX docs, and Epic 1/5/7 stories still required vibration.

**Category:** New requirement from stakeholders (scope reduction).

**Evidence:**
- Commit `51f862e` message: "Requirement change: Remove all device vibration (haptic feedback) for game interactions."
- `epics.md` Story 3.6 "Sound + Vibration + Visual" vs `stories-part2.md` Story 3.6 "Sound + Visual".
- PRD FR7, FR11, NFR10, NFR14, NFR15, §4.7 and Epic 5 Stories 5.3/5.4 still mandate vibration.
- `src/game/feedback.ts` retains unused `vibrateForSuccess`/`vibrateForMismatch`.

## 2. Impact Analysis

### Epic Impact
| Epic | Impact |
|---|---|
| Epic 1 | Goal and Stories 1.2/1.3 drop vibration ACs; add "no vibration" AC. FR7/FR11/NFR14/NFR15 removed from coverage. |
| Epic 3 | Stories 3.4/3.6 in `epics.md` synced to `stories-part2.md`. Story 3.6 key changes. |
| Epic 4 | Story 4.7 "haptic" wording removed. |
| Epic 5 | Renamed "Audio Feedback System"; Stories 5.3/5.4 deleted; 5.5→5.3, 5.6→5.4. |
| Epic 7 | Stories 7.2/7.3/7.5 drop vibration; 7.2 adds a "never vibrates" guard test. |
| Epics 2, 6 | No impact. |

No epic becomes obsolete; no new epic needed; sequencing unchanged.

### Artifact Conflicts
- **PRD:** FR7, FR11, NFR14, NFR15 retired; FR30, NFR10, NFR17, §4.7, §4.8, §7, §8, §9, §10, §11 revised.
- **Architecture:** feedback flow, sound manager responsibilities, accessibility principle wording. No component/stack change.
- **UX (DESIGN.md, EXPERIENCE.md):** haptic rows/sections removed; silhouette mismatch shake promoted from optional to **required**.
- **Implementation artifacts:** backlog spec for Story 1.2 and Epic 1/4 context docs corrected; completed specs/audits marked superseded.

### Technical Impact
- Code already compliant (no vibration calls). Dead code and stale vibration tests remain → Developer cleanup task.
- `sprint-status.yaml` keys change for 3.6 and Epic 5 (all affected entries are `backlog`; no progress lost).

## 3. Recommended Approach

**Selected: Option 1 — Direct Adjustment.**

| Option | Viable | Effort | Risk | Notes |
|---|---|---|---|---|
| 1. Direct Adjustment | ✅ | Low | Low | Docs edits + small code cleanup |
| 2. Rollback | ❌ | — | — | Code already matches the new requirement |
| 3. MVP Review | ❌ (not needed) | — | — | MVP still achievable; scope slightly reduced |

**Rationale:** The implementation is already done; only planning artifacts lag. Aligning them removes the readiness-gate conflict, prevents a developer from reintroducing vibration from stale ACs, and keeps traceability intact by retiring (not renumbering) requirement IDs. Accessibility ("never audio-only") is preserved by making the silhouette shake required. Timeline impact: none.

## 4. Detailed Change Proposals

All proposals approved incrementally on 2026-11-25.

### 4.1 PRD — `prds/prd-TinyG-2026-11-20/prd.md`
| Section | OLD | NEW |
|---|---|---|
| §1 Summary | "…instant visual and audio-haptic feedback." | "…instant visual and audio feedback." |
| §4.1 Success | "- Device vibration triggers (gentle, brief haptic feedback)" | *(removed)* |
| §4.1 Mismatch | "- Device vibration triggers (gentler than success, or different pattern)" | *(removed)* |
| §4.3 table | "Standard (sound + vibration)" | "Standard (sound + visual)" |
| §4.7 | Haptic Feedback (Vibration) specs | "Haptic Feedback — Removed (2026-11-24)" note |
| §4.8 Audio | "…sound + vibration + visual (not sound alone)" | "…sound + visual (never sound alone)" |
| §4.8 assumption | "…visual and tactile; audio + haptic covers…" | "…visual; audio + visual feedback covers…" |
| §7 In Scope | "Mismatch vibration + sound + shape returns" | "Mismatch silhouette shake + sound + shape returns" |
| §7 Out of Scope | — | "✗ Device vibration / haptic feedback (removed 2026-11-24)" |
| §8 Feedback | "Device vibrates on success and mismatch…" | "Silhouette shakes on mismatch (300–500ms) and no device vibration is triggered" |
| §8 Accessibility | "…sound + vibration + visual" | "…sound + visual" |
| §9 Scenarios 1, 3 | "device vibrates" / "Sound, vibration, fade" | removed / "Sound, snap, fade" |
| §10, §11 | "Sounds and vibration patterns…" / "…sounds, vibration patterns" | "Sounds…" / "…shapes and sounds" |

**Justification:** PRD is the source of truth for the retired requirements.

### 4.2 Epics — requirements inventory & coverage (`epics.md`)
- FR7, FR11, NFR14, NFR15 → `[REMOVED 2026-11-24]` (IDs kept for traceability).
- FR30 → "(visual and audio combined)"; NFR10 → "sound + visual (never sound alone)"; NFR17 → "Mute option controls all game audio across browsers/devices".
- Total: "87 (83 active, 4 removed)".
- Epic 1 list entry: drop FR7, FR11, NFR14, NFR15; goal "…with sound and animation."
- Epic 5 list entry: "Audio Feedback System"; NFRs "NFR11–13, NFR16–17"; Tech stack drops Vibration API.
- FR coverage map: FR7, FR11 → "— (removed)".

### 4.3 Stories 1.2 / 1.3 (`stories-part1.md`, `epics.md`)
```
Epic 1 intro  OLD: …with sound, vibration, and animation.
              NEW: …with sound and animation.
Story 1.2     OLD: …snap into place with sound and vibration,
              NEW: …snap into place with a success sound,
              OLD: **And** the device vibrates (100–150ms, medium intensity)
              NEW: **And** no device vibration is triggered
Story 1.3     OLD: **And** the device vibrates (50–100ms, lighter intensity, distinct from success)
              NEW: **And** no device vibration is triggered (silhouette shake is the primary rejection cue)
```

### 4.4 Stories 3.4 / 3.6 / 4.7
- `epics.md` Stories 3.4 and 3.6 synced verbatim to `stories-part2.md` (no vibration; "Multi-Modal Feedback (Sound + Visual)").
- Story 4.7 (both files): "visual and haptic feedback still work (not muted)" → "visual feedback still works (not muted)".

### 4.5 Epic 5 restructure (`stories-part3.md`, `epics.md`)
- Title → "EPIC 5: Audio Feedback System"; goal → "…distinct, non-scary audio feedback…".
- Delete Story 5.3 (Vibration on Success) and Story 5.4 (Vibration on Mismatch).
- Renumber 5.5 Mute Toggle State Management → 5.3; 5.6 Audio Asset Management → 5.4.
- New 5.3: "visual and haptic feedback still work (only audio is muted)" → "visual feedback still works (only audio is muted)".

### 4.6 Epic 7 (`stories-part3.md`, `epics.md`)
- 7.2: "mocking is used for Web Audio API and Vibration API" → "mocking is used for Web Audio API" + "a test asserts navigator.vibrate is never called on match or mismatch".
- 7.3: success scenario drops "vibration triggers"; mismatch scenario → "silhouette shakes, shape returns, error sound plays".
- 7.5: "audio/vibration work on iOS and Android" → "audio works on iOS and Android".

### 4.7 Architecture & UX
- **ARCHITECTURE.md:** l.105, 166, 185–186, 403, 406, 488, 495, 550, 756 — vibration/haptic removed; mismatch = error sound + silhouette shake.
- **DESIGN.md:** `duration-fast` description; `match-vibration` → `mismatch-shake` (required, 300–500ms, 5–10px); Silhouette §2 shake required; §4/§5 Haptic lines removed; §6 Mute vibration bullet removed; Do's updated.
- **EXPERIENCE.md:** Haptic rows removed from Match/Mismatch timing tables (mismatch silhouette row → "Shakes (primary rejection cue), 300–500ms"); mute vibration bullet removed; all vibration/haptic references removed; Vibration API platform bullets removed; "Vibration Patterns" section replaced by removal note.

### 4.8 Implementation artifacts & tracking
- **Dev task (handoff):** delete `vibrateForMismatch`/`vibrateForSuccess` from `src/game/feedback.ts`; remove vibration constants/tests from `story-4-2-visual-feedback-consistency.test.ts`; fix header comment in `story-3-4-error-recovery.test.ts`; add guard test that `navigator.vibrate` is never called.
- **Docs:** `spec-1-2-silhouette-tap-success.md` vibration tasks/AC removed; `epic-1-context.md`, `epic-4-context.md` updated; completed specs/audits (`spec-4-5`, `spec-4-7`, `spec-shape-silhouette-sorter`, `spec-irregular-scatter-and-error-sound`, `STORY-3-4-AUDIT-REPORT`) get a "Superseded by SCP 2026-11-25" note.
- **sprint-status.yaml:** regenerate from `stories-part1–3.md`: `3-6-multi-modal-feedback-sound-visual`; remove `5-3-vibration-on-success`, `5-4-vibration-on-mismatch-distinct-pattern`; `5-3-mute-toggle-state-management`, `5-4-audio-asset-management`.

## 5. Implementation Handoff

**Scope classification: Moderate** — backlog reorganization (Epic 5 renumber, key changes) plus a minor code cleanup.

| Role | Responsibility |
|---|---|
| Correct-course (this workflow) | Apply approved planning/UX/architecture/implementation-doc edits; regenerate `sprint-status.yaml` |
| Developer agent (`bmad-build`) | Execute dev cleanup task (4.8); run `npm test` |
| PO / Sprint planning | Re-run `bmad-sprint-planning` readiness gate to confirm PASS |

**Success criteria:**
1. `grep -ri "vibrat\|haptic"` over planning artifacts returns only removal notes/"no vibration" ACs.
2. `epics.md` and `stories-part1–3.md` agree on every story.
3. `sprint-status.yaml` validates and contains no vibration story keys.
4. `npm test` passes; `grep -ri vibrat src` matches only the guard test.
5. `bmad-sprint-planning` readiness gate returns PASS.

## 6. Execution Log

- 2026-11-25 — Proposal approved by cjlansangan (all 8 change proposals approved incrementally).
- 2026-11-25 — Planning, UX, architecture, and implementation-doc edits applied (16 files). `epics.md` and `stories-part1–3.md` verified identical in story content.
- 2026-11-25 — `sprint-status.yaml` regenerated from `stories-part1–3.md` (7 epics, 41 stories); validation passed.
- **Done (2026-11-25):** Developer cleanup task (§4.8) via `bmad-build` — see `implementation-artifacts/spec-remove-vibration-dead-code.md`. Guard tests in `src/App.vibration-guard.test.tsx` and `src/game/feedback.test.ts`. Pre-existing suite failures (10 in App.test.tsx) deferred to `deferred-work.md`.
- **Pending:** re-run `bmad-sprint-planning` readiness gate.
