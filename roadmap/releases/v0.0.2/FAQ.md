# v0.0.2 FAQ

## Why does this version come before the result surface?

A useful dogfood Report depends on the setup contract. The agent needs a real integrated environment and a plain-language goal before runtime starts, and the reviewer needs Report questions and evidence expectations attached up front.

## What is the minimum setup?

Target URL plus natural-language goal. That keeps the first dogfood path lightweight while still giving the agent a concrete environment and mission.

## Is change context required?

No. Manual dogfood checks are valid. Pull request, branch, and release-candidate context improve traceability, but the product model should not force every run into a one-PR shape.

## Should auth hints include secrets?

No. The UI should collect access context, not encourage users to paste raw tokens. Sensitive hints should be redacted in the pre-run preview.

## Why include Report questions?

Generic summaries are not enough for release confidence. Report questions tell the agent what the human reviewer must learn before making a Go/No-Go decision.

## Where is the source of truth for details?

- product.md for the client behavior delta
- architecture.md for the client architecture delta
- engineering.md for the implementation delta
- wireframes/ for ASCII UI targets
- `docs/dogfooding-gaps.md` for the system-level dogfooding goal and gaps
