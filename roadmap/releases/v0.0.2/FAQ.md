# v0.0.2 FAQ

## Why is this the next client version?

Dogfooding is the number one goal.
v0.0.1 improves review after runs exist. v0.0.2 improves the manual dogfood entry point so our own meaningful product changes can get a trustworthy end-to-end QA Report.

## Does this version depend on a matching system version?

No. Client versions are independent from product and system versions.
This version should use the existing flow creation and run start API unless a later implementation proves a small API addition is necessary.

## What is required to start a dogfood run?

The client should require an integrated environment URL and a natural-language goal.
It should also make change context, auth hints, Report questions, and evidence requirements prominent because those are the inputs that make the run dogfood-ready.

## Does this require pull request automation?

No. PR automation is not required for v0.0.2.
The manual dogfood setup path is valuable first because it proves the core loop before trigger automation and environment discovery are reliable.

## What change context should the client support?

The UI should not assume one pull request is the unit under test.
A dogfood run may refer to a PR, multiple PRs, a branch, a release candidate, or a manual system check.

## Why add a pre-run dogfood preview?

The preview lets the QA lead confirm the release-confidence contract before spending runtime.
It should translate setup fields into plain language: "Change C will be checked against environment E. The agent will execute flow F. The Report should answer Q. Evidence expected: Z."

## Does this replace the review command center?

No. The setup redesign feeds the existing review flow. After the run starts, the QA lead returns to the command center or the selected run detail page.

## Where is the source of truth for details?

- product.md for the client behavior delta
- architecture.md for the client architecture delta
- engineering.md for the implementation delta
- wireframes/ for ASCII UI targets
- `docs/dogfooding-gaps.md` for the system-level dogfooding goal and gaps
