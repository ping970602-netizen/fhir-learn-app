# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS, no framework (explicit choice — deployable as a plain static site, e.g. GitHub Pages). No backend server; all persistence goes directly to a public FHIR R4 REST API (HAPI test server) from the browser.

## Users

Primary users are medical practitioners and health-IT staff (醫護 / 資訊人員) who are unfamiliar with the FHIR interoperability standard and are self-teaching it through short, progressive daily lessons — analogous to how someone would use Duolingo/Mimo for a technical subject rather than a language. They are learning on their own time, likely on a phone as much as a desktop.

A secondary "audience" is competition evaluators judging a student FHIR project: they will read the code, inspect the live FHIR writes/reads on the public HAPI server, and judge whether the app demonstrates real understanding of FHIR (not just calling an API once).

## Product Purpose

Teach FHIR fundamentals to non-technical-leaning healthcare staff through bite-sized lessons and quizzes, while the app's own data layer is itself built on real FHIR resources (Patient, Encounter, Observation) on a public FHIR server — so the learner is, in effect, standing inside a working FHIR system while they learn about it. Success = a learner can complete lessons, retain vocabulary (unlocked in a glossary as they progress), and see their own progress reflected as real, queryable FHIR data.

## Positioning

Most "learn FHIR" material teaches the spec in the abstract. This product's differentiator is self-reference: the act of taking a quiz produces a real `Observation` resource, written and read back through the same public FHIR REST API the lessons are teaching — so the mechanism being taught is the mechanism running the app. A neighboring "FHIR flashcards" app could not truthfully make that claim.

## Operating Context

- Two sibling static sites, both in scope for this redesign, sharing one visual language but shipped/deployed independently:
  - `fhir-learn-app/` (this root) — the learning product: entry/identity page, a winding "skill path" lesson map, one-question-at-a-time quizzes, and a glossary that unlocks as lessons complete.
  - `../fhir-progress-checker/` — a minimal sister site: paste an 8-character learner code, see that learner's progress. No login, no session, read-only, meant to be checkable by someone other than the learner (e.g. an instructor).
- No accounts/passwords. Identity is an 8-character code (avoiding 0/O/1/I) tied to a FHIR `Patient` resource on the public server; a learner can resume by re-entering that code. Session state (current patient/encounter) lives in `sessionStorage`, deliberately not `localStorage`.
- All reads/writes hit `https://hapi.fhir.org/baseR4` directly from client-side `fetch`, `Content-Type: application/fhir+json`. This is a shared public test server: writes from other unrelated users/apps exist alongside this app's data, and the search index can lag writes by a few seconds (the app already compensates with a local optimistic-completion cache).
- Lesson/glossary content lives in versioned JSON (`data/lessons.json`, `data/glossary.json`), duplicated into the progress-checker for its lesson-count display. Content authors edit JSON, not markup.
- Real content already exists: ~16 written lessons across weeks 1–4 (with weeks 5–7 as visible "coming soon" placeholders) and ~21 glossary terms, each gated behind the lesson(s) that teach it.

## Capabilities and Constraints

- Confirmed working end-to-end against the live public HAPI server: identity creation/resume, one-question-at-a-time quiz with retry-until-correct, a lesson-completion celebration state, glossary unlock-on-completion with per-view query logging, and a standalone progress lookup by code.
- No accounts, no social/leaderboard features, no spaced-repetition algorithm — deliberately excluded to keep scope small for a time-boxed student project.
- Must keep working as a plain static site with zero build step; any redesign must ship as hand-authored HTML/CSS/JS, no bundler/framework introduced.
- Mobile browser use is a real, expected primary case, not an afterthought.

## Brand Commitments

Name in use: "FHIR 漸進式學習" (learning site) and "FHIR 學習進度查詢" (progress-checker). No existing logo, mascot, or locked color identity — an earlier Duolingo-style owl mascot was explicitly rejected by the product owner as unnecessary. No competition/school branding constraints; visual direction is open.

## Evidence on Hand

- Full lesson content (teaching text + quiz questions) for weeks 1–2 and a 10-lesson "find the error" module for week 4, in `data/lessons.json`.
- ~21 glossary terms with definitions/examples in `data/glossary.json`.
- A working, tested integration against `https://hapi.fhir.org/baseR4` (Patient/Encounter/Observation create + search), including known eventual-consistency behavior on that public server.
- No real user testimonials, screenshots, or competition results yet — none should be fabricated.

## Product Principles

1. The FHIR mechanism should stay visible and honest, not decorative — the app's own use of Patient/Encounter/Observation is the proof-of-understanding, and the design should make that legible (e.g. progress genuinely reads back from FHIR data) rather than fake it.
2. Small, static, dependency-free — every design decision must survive as hand-written HTML/CSS/JS with no build step.
3. Built for a phone in one hand as much as a desktop — mobile is not a breakpoint afterthought.
4. Low-stakes, self-paced learning tone — this is a solo learner working through short lessons, not a competitive game; encouragement over pressure.
5. Two sites, one family — the learning app and the progress-checker should read as siblings, not strangers, without literally duplicating layout.

## Accessibility & Inclusion

No formal standard mandated yet. Target audience includes clinicians/health-IT staff across a range of ages and comfort with technology, so legible type sizes, clear state (locked/unlocked/completed) that doesn't rely on color alone, and forgiving touch targets on mobile matter in practice even without a named WCAG target.
