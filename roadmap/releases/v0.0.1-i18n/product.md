# v0.0.1 Product Delta: i18n foundation

## What changes

The web client gains an internationalization foundation for release-confidence workflows. Static UI labels, helper copy, empty states, validation messages, action labels, and review status copy move from hard-coded English strings into locale dictionaries.

Users can:

- choose a supported UI language from the browser client
- keep their language choice across reloads on the same browser
- start dogfood runs using localized setup labels and guidance
- review localized Report context, Evidence Bundle readiness labels, retry guidance, and Go/No-Go actions
- fall back to English copy when a translation key is missing instead of seeing broken UI

## First supported scope

Minimum first version:

- English as the source locale
- one additional locale enabled end-to-end for the dogfood setup and result review surfaces
- a language switcher in persistent client chrome
- locale persistence in browser storage
- typed translation keys so missing or deleted keys fail during development
- Storybook examples for English and the additional locale on the main dogfood setup and result surfaces

## Dogfooding value

The product is meant to help release owners review agentic QA evidence. Localized UI copy makes it possible to dogfood product changes with non-English stakeholders without translating Reports by hand or changing the run payload.

The release owner still makes the Go/No-Go decision from the same Report and Evidence Bundle. i18n only changes the review surface language.

## Non-goals

- translating agent-generated Report content in this release
- asking the runtime-agent-manager, bridge, or agent harness to run in a locale
- per-organization locale policy
- server-side locale negotiation
- localized date, number, or timezone formatting beyond existing browser defaults
- RTL layout hardening unless the first additional locale requires it
- translating artifact files, Playwright traces, or raw debug logs
