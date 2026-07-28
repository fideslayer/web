# v0.0.1 i18n foundation

## Intent

Make the browser client ready for localized release-confidence workflows by moving user-facing copy behind a typed translation layer and adding a visible language switcher.

This release keeps the run model unchanged: users still configure one dogfood flow, run it against one integrated environment, and review one Report and Evidence Bundle. i18n changes how the client presents those surfaces, not what the backend, runtime, or agent harness executes.

## Docs

- [product.md](./product.md) — user-visible localization behavior and dogfooding value
- [architecture.md](./architecture.md) — client i18n boundaries and rendering flow
- [engineering.md](./engineering.md) — implementation delta for the web app
- [wireframes/](./wireframes/) — ASCII wireframes for the language switcher and translated review surfaces
- [FAQ.md](./FAQ.md) — expected reviewer and builder questions
- [open-questions.md](./open-questions.md) — unresolved product decisions
