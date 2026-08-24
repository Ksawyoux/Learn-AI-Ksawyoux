# Agentic System Design Labs Implementation Plan

> **For agentic workers:** Execute inline with TDD checkpoints. Do not commit or create branches.

**Goal:** Add a typed lab registry, eight deterministic browser labs, pure computation functions, tests, and preview-aligned styling without changing lesson MDX.

**Architecture:** `lib/content/labs.ts` owns the closed lab id set. `lib/content/body.ts` and `loader.ts` collect and validate MDX lab references. `lib/content/lab-computations.ts` is a dependency-free computation layer consumed by client components in `components/labs/`; `Lab.tsx` supplies the shared preview frame and dispatches by id. The UI recomputes from controls and renders stat tiles, transformed score bars, tables, and SVG geometry.

**Tech Stack:** Next.js 15, React 19, TypeScript strict, CSS tokens in `app/components.css`, Vitest, Testing Library.

**Spec:** Approved task brief in the conversation.

## Global Constraints

- No lesson MDX or protected docs changes.
- No new dependencies and no `any`.
- Seeded PRNG only; never `Math.random()`.
- Native labelled controls; deterministic recomputation on input.
- CSS uses existing tokens, font steps, and 6 / 10 / 14 radii.
- CSS animation/transition only for `transform` and `opacity` where needed.
- Run all three gates and report verbatim tails.

## File Structure

- `lib/content/labs.ts`: `LAB_IDS` and `LabId`.
- `lib/content/lab-computations.ts`: typed pure functions and fixtures for all eight labs.
- `lib/content/body.ts`, `lib/content/loader.ts`: reference collection and missing-lab validation.
- `components/labs/Lab.tsx`: shared frame and dispatch.
- `components/labs/{ChainReliability,SeamValidator,RouterBench,RuleCoverage,ScheduleSimulator,RaceDetector,CritiquePanel,LoopSimulator}.tsx`: client controls and renderers.
- `components/mdx/index.ts`: MDX registration.
- `app/components.css`: shared lab frame, controls, stats, bars, tables, SVG, and responsive rules.
- `tests/labs/*.test.ts`: pure computation tests, plus one DOM test for live recomputation.

## Execution

1. Write failing pure-function tests for all eight computations and the DOM range-control behavior; verify expected red failures.
2. Implement minimal typed computations, fixtures, and seeded helpers; run the lab tests green and refactor shared math helpers.
3. Add content-layer wiring and the shared frame; test body/loader behavior without adding orphan checks.
4. Build each client lab around the corresponding pure function, including explicit model/measurement copy and accessible controls.
5. Add token-only CSS and verify no forbidden colour/radius/layout animation patterns.
6. Run `npm test`, `npm run validate:content`, and `npm run build`; inspect `git diff --check` and protected-file status.
