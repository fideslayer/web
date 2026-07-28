# v0.0.2 Product

## What this release adds

- a dogfooding-first New Run setup page for our own product changes
- required capture of the integrated environment URL and natural-language flow goal
- optional but prominent change context for pull requests, branches, release candidates, or manual system checks
- explicit auth and environment hint handling so private previews and logged-in flows fail fast before runtime starts
- Report questions and evidence requirements framed around release-confidence decisions
- a pre-run dogfood preview that explains what system change is being checked, where it will run, what flow the agent will execute, and what Report the reviewer should expect
- a path back to the v0.0.1 review command center after the dogfood run starts

## Dogfooding workflow

The QA lead or developer should be able to start a dogfood run by answering:

- what changed?
- where is the integrated environment?
- what user journey should the agent check?
- what auth or environment context is required?
- what questions must the Report answer before a release decision?
- what evidence must be visible from the Report?

The simple path remains short, but it is not generic form setup anymore.
It is the manual entry point for the smallest dogfood milestone in `docs/dogfooding-gaps.md`.

## Required setup

The client should require:

- integrated environment URL
- natural-language dogfood goal

The client should strongly encourage:

- change context: pull request, branch, release candidate, or manual check reason
- auth or environment hints when the environment is private or requires login
- Report questions that match the release decision
- evidence requirements: screenshots, logs, trace links, final Report, and any files the reviewer expects

## Pre-run dogfood preview

Before starting the run, the client should summarize:

- change: what product change or manual check this run covers
- environment: the integrated URL the agent will open
- mission: the goal in plain language
- context: optional auth or environment hints, redacted when sensitive
- Report questions: the answers needed for release confidence
- evidence requirements: screenshots, trace, logs, Report, or specific artifacts
- result surface: where the QA lead should expect to review the Report next

## What this release still avoids

- coupling client versions to product or system versions
- fully automated PR triggers
- environment discovery automation
- multiple flows per change
- organization approval policy
- editing existing flows after creation
- exposing raw secrets in preview text
- making advanced fields required when the manual dogfood path can still run safely
- changing backend run lifecycle behavior
