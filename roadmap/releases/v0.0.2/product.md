# v0.0.2 Product

## What this release adds

- a dogfood run setup surface for starting a release-confidence run from the client
- required integrated environment URL so the agent runs against a real preview, staging, or production-like target
- required natural-language dogfood goal that describes the user journey to check
- optional change context for manual checks, pull requests, branches, or release candidates
- optional private-environment/auth hints with redacted preview behavior
- optional Report questions that tell the agent what the reviewer needs answered
- optional Evidence Bundle requirements for screenshots, timeline, final Report, and other expected artifacts
- a pre-run preview that summarizes the run before it starts

## Dogfooding workflow

After v0.0.1, the QA lead can see and triage runs.
v0.0.2 lets the team create the kind of run dogfooding needs:

- what changed?
- where can the integrated system be exercised?
- what journey should the agent attempt?
- does the journey need auth or environment access hints?
- what questions must the Report answer?
- what evidence should exist before a human trusts the result?

The setup should keep the happy path short while making missing required context fail before runtime starts.

## Required vs optional inputs

Required:

- integrated environment URL
- dogfood flow goal

Optional:

- change source and reference
- change summary
- private-environment flag
- auth/environment hints
- Report questions
- Evidence Bundle requirements
- agent count when the current runtime supports bounded multi-agent runs

## What this release still avoids

- automatic change detection
- GitHub-only setup
- durable release coverage tracking
- organization approval policy
- complex flow libraries
- hiding missing environment or auth context until after runtime starts
