# Rebalance — Phase 11 UI/UX implementation specification

## 1. Objective and scope

Rebalance helps students and other people who procrastinate because their workload feels overwhelming. Its principal experience is turning a large assignment into a manageable next action, then offering further simplification when that action still feels too difficult.

The existing React + TypeScript + Vite + Tailwind frontend and Express/Gemini backend already implement the core workflows. This phase is a **visual and interaction refinement**, not a rewrite. The submission is for Ryze Hacks 2026 (student wellbeing and productivity). Finish a reliable, demo-ready essential stage before adding polish.

### Execution contract for Codex

1. Inspect the actual repository, its instructions (including AGENTS.md if present), git status, package scripts, components, algorithms and storage implementation. These notes describe the agreed design; the checked-out source is authoritative for exact names and signatures.
2. Preserve existing user changes. Do not reset the branch, discard edits, expose API keys, commit secrets, or automatically push.
3. Implement **ESSENTIAL** requirements in the order below. Prefer small, focused changes using the current stack; no new UI framework, router, backend, database or authentication.
4. Run the available type checks, lint and production build; test workflows in the browser where feasible.
5. Summarize changed files, checks and results, any regressions or limitations, and any essential items not completed. Stop after the essential stage. Do not implement optional polish unprompted.
6. If the owner subsequently sends the command `desirable`, implement the DESIRABLE stage only after the essentials are complete (or report any blockers), then rerun checks. If time is limited, finish optional items in priority order and report what remains.

## 2. ESSENTIAL — Layout and visual hierarchy

### Desktop

Use a centered fluid dashboard, approximately 1120–1280px maximum content width, with comfortable outer margins and 24px column gaps at desktop sizes. Use the existing lowercase wordmark **rebalance.** on the left of a compact header and a functional settings cogwheel on the right. Do not add a navbar, placeholder links, or additional pages in this phase.

Use a two-column grid at approximately 1024px and above (adjust the breakpoint if testing reveals a better fit):
- Left column, approximately 32–36%: capacity check-in, session time indicator/reset, and assignment input.
- Right column, approximately 64–68%: FocusCard as the dominant element. Keep current assignment title smaller than the actionable step, with the estimated duration, primary completion button and secondary simplification button.
- Render deadline RecoveryCard near the focus area when an alert exists; make it compact and clearly distinct from the focus action, not a competing permanent panel.
- Place switch assignment and undo controls near the focus area; preserve their existing conditional availability.
- Keep assignment/workload access below the focus area, collapsed by default as today. On expansion, show the existing task list in a readable layout without squeezing the FocusCard. Do not show every assignment or all steps by default.
- The session-complete and all-complete/empty experiences occupy the focus area rather than adding a redundant panel.
- Do not vertically center the entire dashboard: comfortable top-aligned content, no huge gaps, no needless scrolling. Give cards consistent spacing and alignment. Avoid gratuitous decorative copy or badges.

### Mobile and tablet

Use a mobile-first single-column arrangement when the two columns no longer fit, with responsive spacing and typography. Prioritize the current action above long input controls: on a populated workload, make the focus or session-complete area readily visible near the top, followed by compact check-in/session controls and access to adding assignments. When empty, prominently show task creation. Keep all controls accessible even if progressive disclosure is used. Do not introduce duplicated mounted forms or lose an in-progress input when resizing or changing a theme.

Verify at widths around 360, 390, 768, 1024 and 1440px. No horizontal scrolling, clipped text or overlapping controls. Long task and step titles must wrap naturally. Tap targets should be approximately 44px or larger. Preserve readable text, keyboard navigation and sensible reading/focus order.

## 3. ESSENTIAL — Components and interaction

### FocusCard

- The actionable step is the primary heading within the card, approximately 28–36px desktop and 24–28px mobile, with generous line height.
- Show the parent assignment and estimated step duration, with correct singular/plural minute wording.
- Keep the primary action “I've done this” prominent and the secondary “This still feels overwhelming” visually quieter.
- Preserve async simplification, loading and error states; prevent accidental concurrent submissions while pending. If a request fails, show a useful retryable message without discarding progress. Do not manipulate the underlying algorithm to make visual states easier.
- Maintain the current assignment lock and allow conscious switching via the existing controls. Preserve undo behaviour (single last completion; multi-undo belongs in the backlog).

### Capacity check-in and session

- Retain Low / Medium / High energy buttons, with the labels “Up to 5 min”, “Up to 25 min”, “Up to 60 min” per step, derived from the existing shared ENERGY_LIMITS constant rather than duplicating numbers. Keep the established energy descriptions.
- Explain that energy represents a suggested step size and available session time is a separate total budget. These are duration-based heuristics, not objective measures of mental energy. Preserve the slider range and increments in the actual code (currently 5–120 minutes in 5-minute increments).
- Present estimated session time remaining as distinct from the selected session budget and energy. Keep the progress indicator safely bounded from 0–100%, even for invalid or zero budgets. Do not silently reset counts.
- At zero remaining time show the supportive session-complete card by default with “Start another session” and “Continue anyway”. If the user explicitly chooses to continue, or chooses an assignment through the existing manual selection/RecoveryCard override, display the requested focus action even at zero minutes. Starting a new session resets the estimate and override, not completed task data.
- Avoid misleading capacity warnings when the session budget is exhausted. If continuing beyond it, a concise neutral status is appropriate; do not imply that an estimate measures actual exhaustion.
- Preserve existing automatic recommendation and deadline-aware selection logic. Do not change energy limits or scoring priorities in this redesign.

### Task creation, workload and alerts

- Retain the free-text assignment input, optional deadline editor and asynchronous Gemini decomposition. Ensure a meaningful loading indication, prevent duplicate pending submissions, preserve input on failure, and show an inline error with retry guidance. Honor existing validation and API contract.
- Keep task list collapsed by default, with progress summaries and expandable step details. Preserve manual assignment selection, check/uncheck, deadline editing, and inspection of completed tasks. Avoid accidentally conflating expanding a task with selecting it.
- RecoveryCard should communicate the existing alert reason, estimated workload and deadline time. Preserve focus/review actions. Deadline edits should immediately recalculate alerts under the existing workload algorithm; shared deadlines alone do not imply a conflict. Do not represent cumulative workload as the time required by only one assignment.
- Distinguish a truly empty workload (“What would you like to get started on?” with an obvious creation action) from all existing assignments completed (supportive completion feedback; user can still add or review assignments).
- Keep language nonjudgmental, concise and action-oriented. No streak pressure, guilt, forced productivity or new motivational filler.

## 4. ESSENTIAL — Design system and six themes

Default theme: **Modern Dark** (existing emerald/slate identity). All six themes are approved, selectable through the cogwheel settings menu. Implement the primary layout first, then theme support within the essential stage.

Use centralized semantic CSS variables (e.g. --page, --surface, --surface-muted, --border, --text, --muted, --accent, --accent-text, --focus-ring, --warning, --danger). Use a root data-theme attribute or equivalent and Tailwind-compatible variable-based styles. Theme all visible components, including input, buttons, expanded workload, progress, warnings, error messages, hover/pressed/focus/disabled states and native controls where possible. Do not maintain six component trees or scatter theme-specific conditional class strings everywhere.

The approved palette seeds are listed below (small contrast-driven refinements are permitted; retain the palette identity). Primary accents may be darkened to make white text accessible. Derive accessible warning/danger colors for both dark and light backgrounds.

| Theme ID | Display name | Page | Card | Muted surface | Primary accent | Heading/brand | Text | Muted text | Border |
|---|---|---|---|---|---|---|---|---|---|
| modern-dark | Modern Dark | #080D18 | #172131 | #0E1624 | #047857 | #34D399 | #F8FAFC | #94A3B8 | #334155 |
| organic-calm | Organic Calm | #F4F5EF | #FFFFFF | #E8EBE1 | #356859 | #356859 | #263D32 | #526559 | #D3DDD1 |
| soft-midnight | Soft Midnight | #151419 | #24232C | #1C1B23 | #7C3AED | #C4B5FD | #F5F3FF | #AAA5B7 | #454252 |
| warm-linen | Warm Linen | #F3ECE1 | #FFFCF7 | #EEE5D7 | #805839 | #805839 | #47362A | #786858 | #DED2C1 |
| rose-sand | Rose Sand | #F5EBE4 | #FFFAF6 | #EFE2DC | #A65E73 | #98566A | #533B40 | #856D72 | #E5CFD0 |
| terracotta | Terracotta | #F3EBDF | #FFFCF5 | #EEE1D1 | #A8543C | #984C36 | #513B30 | #827064 | #DFCBB8 |

- Use a clean sans-serif/system font, comfortable line heights, consistent spacing, subtly rounded cards and restrained borders. No external image or font dependency is required. No gradients, heavy shadows or glass effects unless genuinely helpful.
- Normal text target contrast at least 4.5:1; large text at least 3:1. Make interactive focus/selection states perceivable without relying on color alone. Use a clear focus ring. Refine the supplied muted and accent colors if needed to meet contrast, including on tinted surfaces.
- Settings cogwheel opens a small accessible menu or dialog showing “Appearance” and all six names, color swatches and a clearly marked selected option. Theme changes apply immediately without losing work, resetting forms, focus or session state. Support keyboard navigation, Escape/close and sensible focus return. No unrelated settings or profile placeholders.
- Persist only the theme choice using a new independent localStorage key, e.g. `rebalance.theme`. On initial load validate against the six theme IDs; absent/invalid/unavailable storage falls back to Modern Dark. Do not overwrite or rename existing storage keys. Avoid a flash of the wrong theme where practical. Set an appropriate native light/dark color scheme.
- Essential hover/focus feedback may use short, restrained transitions and must respect `prefers-reduced-motion`. Larger animation work is optional.

## 5. ESSENTIAL — Functional preservation and acceptance tests

Treat current code as the source of truth for all props, service endpoints, persistent keys and business rules. Keep TypeScript task/step shapes, backend prompts, model configuration, API contracts and persistence compatibility. Do not add mock assignments in production, expose .env secrets, introduce new service costs, or swap the backend. Do not introduce profiles, routes, a navbar, database or new adaptive algorithms.

Test manually or with existing test tooling. If the live Gemini API is unavailable, report exactly which checks were blocked; use existing fixtures/mocks for local UI checks if appropriate, without shipping mock behavior.

- [ ] Fresh empty storage launches cleanly into a usable assignment entry experience; no fake tasks appear.
- [ ] Create an assignment with an optional deadline; generated steps appear and can be used.
- [ ] Complete a step; task progress updates; same assignment remains focused where applicable; undo restores it and existing session accounting.
- [ ] Expand completed tasks, check/uncheck existing steps, manually choose an unfinished assignment and hide/show workload.
- [ ] Simplify a step; completed and unaffected steps remain intact; loading and failures are handled.
- [ ] Energy labels match shared constants; slider changes session budget; recommendations and warnings retain their established behavior.
- [ ] Exhaust a session with work still pending; completion card appears; Continue anyway restores focus; explicit assignment selection works at zero; new session resets override and budget only.
- [ ] Create two unfinished assignments whose combined estimated work exceeds the time until a shared deadline (each individually fits). Initially set one deadline later, then edit it to match the first. Reassessment reflects the combined conflict; moving it later resolves the conflict if feasible. Identical deadlines with enough time alone are not conflicts.
- [ ] Refresh and verify assignments, progress, deadlines, generated steps, capacity preferences and selected assignment remain. Existing intentionally transient session/undo behavior remains unchanged.
- [ ] Open settings; choose each of the six themes; all cards, warnings, forms, states and controls remain readable and usable. Refresh and confirm theme persists; invalid theme falls back to Modern Dark without losing tasks.
- [ ] Test keyboard navigation, labels, focus visibility and settings dismissal. Verify mobile/tablet/desktop widths, long text, and no overflow.
- [ ] No unintended console errors or broken interactions. Run the project's actual typecheck, lint and build commands (inspect package.json; do not invent scripts). Report command results and any pre-existing failures.

If a regression or functional bug is found, describe it and make the smallest safe fix necessary to satisfy this scope; request owner approval for a change to product behavior or architecture. Do not claim tests passed that were not run.

## 6. DESIRABLE — Only when explicitly prompted

When the owner sends `desirable`, implement as time permits:
1. Subtle completion feedback and calming micro-interactions (no distracting effects; respect reduced-motion preference).
2. Original minimalist Rebalance mark and theme-appropriate favicon, consistent with the lowercase brand. Avoid copying other brands or using heavy assets.
3. Further polish of card/section transitions, spacing, hover feedback, and visual details across the six themes.

Rerun relevant tests after each increment. Never sacrifice core correctness or accessibility for decorative polish.

## 7. Post-hackathon backlog (not authorized in this phase)

- Playwright end-to-end testing and Vitest algorithm tests.
- Profiles/authentication and a cloud database with cross-device synchronization.
- Dedicated focus/assignments/profile/settings pages and navbar; hide other assignments when focusing; optional “Give me an assignment” selection.
- Multi-level completion undo; duplicate assignment detection; better estimates, personalized estimates and cognitive demand independent of time; revisit persistence of in-progress session accounting.
- Broader personal productivity use cases and optional wellbeing/productivity insights.

## 8. Completion report

At the end of the authorized stage, deliver a short report: implemented changes, changed files, all six theme names/availability, test results (passed/failed/not run), remaining known issues, and how to launch the app. Do not push or deploy unless separately requested. Stop for the owner's review and next instruction.

