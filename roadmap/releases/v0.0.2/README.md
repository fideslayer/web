# v0.0.2

Goal:

Make the client create dogfood-ready runs for our own product changes.

## Files

- [product.md](./product.md) — what gets added to the client
- [architecture.md](./architecture.md) — the client flow and integration boundary
- [engineering.md](./engineering.md) — implementation delta
- [wireframes/](./wireframes/) — ASCII wireframes, one file per UI surface
- [FAQ.md](./FAQ.md) — common questions
- [open-questions.md](./open-questions.md) — unresolved questions

## Why this version exists

v0.0.1 makes reviewing runs clearer after they exist.
v0.0.2 must serve the number one goal from `docs/dogfooding-gaps.md`: every meaningful product change should get a trustworthy end-to-end system QA Report.

The client setup flow should therefore be optimized for dogfooding first: capture change context, integrated environment URL, target flow goal, auth hints, Report questions, and evidence expectations before runtime starts.
