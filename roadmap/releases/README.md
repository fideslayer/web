# Web Client Releases

This folder is the forward plan for browser-client releases.

## Release strategy

- version the client roadmap independently from the system roadmap
- make each client release small enough to implement and validate in Storybook plus the running app
- add one clear operator workflow at a time
- keep product, runtime, storage, and MCP service details in the product roadmap unless the browser must expose them
- prefer client-visible review value over backend-only capability

## Per-release docs

Each release folder contains:

- README.md — short index
- product.md — client behavior added in this version
- architecture.md — client flow shape and integration boundaries
- engineering.md — implementation delta for the web app
- wireframes/ — ASCII wireframes, each in its own file
- FAQ.md — common questions
- open-questions.md — unresolved questions

## Release ladder

Implemented client releases are cannibalized into the app and long-lived product docs.

- [v0.0.1 i18n foundation](./v0.0.1-i18n/README.md) — move client-owned static copy behind typed locale dictionaries and add a visible language switcher for the dogfood setup/review loop.

## What this is for

This is not the long-lived product roadmap.
This is the smallest possible forward path for the browser client.
