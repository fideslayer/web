# v0.0.3

Goal:

Make dogfood run results usable as release-decision evidence in the client.

## Files

- [product.md](./product.md) — what gets added to the client
- [architecture.md](./architecture.md) — the client flow and integration boundary
- [engineering.md](./engineering.md) — implementation delta
- [wireframes/](./wireframes/) — ASCII wireframes, one file per UI surface
- [FAQ.md](./FAQ.md) — common questions
- [open-questions.md](./open-questions.md) — unresolved questions

## Why this version exists

v0.0.2 gets a dogfood-ready run started.
v0.0.3 completes the next dogfooding step: the QA lead must be able to open the client and answer whether the meaningful product change has a trustworthy Report, enough Evidence Bundle proof, and a clear release decision.

The client should make missing or blocked results explicit instead of treating "no Report" as an empty detail page.
