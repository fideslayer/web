# v0.0.3 FAQ

## Why is this the next client version?

Dogfooding does not end when a run starts. The team can release only when the result is visible, trustworthy, and actionable. v0.0.3 makes the client surface the Report, Evidence Bundle readiness, blocked reasons, retry path, and release decision in one dogfood result view.

## What does this add beyond v0.0.1's command center?

v0.0.1 prioritizes which runs need attention. v0.0.3 makes a selected dogfood run answer the release question directly: can this product change release, block, make an exception, or retry?

## Does this require new backend orchestration?

No. The first version should derive the dogfood result state from existing run, evidence, artifact summary, trace, comparison, and review fields. If backend fields are missing later, the client docs should make that gap explicit instead of hiding it.

## What counts as a trustworthy dogfood result?

A trustworthy result has a Report or explicit blocked reason, links to the Evidence Bundle, visible missing-evidence reasons, and a recorded human release decision when the run is reviewed.

## Should no Report be treated as empty state?

No. No Report is a dogfood outcome. The UI should explain whether the run was blocked before runtime, missing auth, failed during runtime, timed out, or failed evidence capture.

## Where is the source of truth for details?

- product.md for the client behavior delta
- architecture.md for the client architecture delta
- engineering.md for the implementation delta
- wireframes/ for ASCII UI targets
- `docs/dogfooding-gaps.md` for the system-level dogfooding goal and gaps
