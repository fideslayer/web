# v0.0.1 FAQ

## Why is this v0.0.1 instead of matching the system roadmap version?

The client roadmap is decoupled from the system roadmap.
This is the first browser-client roadmap release, so it starts at v0.0.1 even if the broader product/system roadmap is already further along.

## What is the point of this release?

Make the browser client useful as the QA lead's first stop: show what needs attention, why it needs attention, and where to go for evidence.

## Does this change backend behavior?

No. This release should compose existing flows, runs, evidence, and review APIs into a better client workflow before adding backend queue state.

## Does this replace the run detail page?

No. The command center is the triage entry point. The run detail page remains the evidence drill-down surface.

## Should the browser client call MCP tools directly?

No. The browser should keep using product-owned HTTP APIs. MCP is an agent and automation interface, not the primary human review UI.

## Where is the source of truth for details?

- product.md for the client behavior delta
- architecture.md for the client architecture delta
- engineering.md for the implementation delta
