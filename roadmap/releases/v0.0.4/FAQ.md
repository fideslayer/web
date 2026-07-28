# v0.0.4 FAQ

## Why is this the next client version?

v0.0.3 makes one run reviewable. Dogfooding needs one more layer: the team must know whether every meaningful product change has current release-confidence evidence before deciding to ship.

## Is this a release-management product?

No. The release only adds dogfood coverage visibility for the startup's core loop. It does not add organization policy, approval rules, or automated merge blocking.

## Does the change have to be a GitHub pull request?

No. Change context can be a pull request, a branch pair, a release candidate, a manual system check, or another explicit product change. GitHub can be one source, not the product model.

## What happens when there is no Report?

No Report is shown as a coverage state, not as an empty row. The row should explain whether the change needs a run, is blocked by missing environment or auth context, is still running, failed, timed out, or has stale evidence.

## Where does the user make the release decision?

The human decision still happens on the v0.0.3 result surface for a specific latest run. v0.0.4 helps the release owner find which changes need that decision.

## Where is the source of truth for details?

- product.md for the client behavior delta
- architecture.md for the client architecture delta
- engineering.md for the implementation delta
- wireframes/ for ASCII UI targets
- `docs/dogfooding-gaps.md` for the system-level dogfooding goal and gaps
