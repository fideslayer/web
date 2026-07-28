# v0.0.4

Goal:

Make dogfooding coverage visible per meaningful product change, not only per individual run.

## Files

- [product.md](./product.md) — what gets added to the client
- [architecture.md](./architecture.md) — the client flow and integration boundary
- [engineering.md](./engineering.md) — implementation delta
- [wireframes/](./wireframes/) — ASCII wireframes, one file per UI surface
- [FAQ.md](./FAQ.md) — common questions
- [open-questions.md](./open-questions.md) — unresolved questions

## Why this version exists

v0.0.3 makes one selected dogfood run usable as release-decision evidence.
v0.0.4 moves the client one step closer to real dogfooding: a release owner must be able to see whether each meaningful product change has a current dogfood run, a resolved integrated environment, a configured flow goal, and a latest Report or blocked reason.

The client should make missing coverage obvious before the team reaches the release decision.
