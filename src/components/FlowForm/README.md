# Flow instruction budget

A Flow describes one behavior and one observable outcome. Reuse existing System
Flows with literal `/FlowName` references rather than copying their instructions.

## Canonical small-screen source layout

The limit is **20 visibly wrapped source lines, including blank lines**. It is not
a character cap or a count of newline characters. The Flow-only production editor
and its preview use a fixed **252 CSS pixel content width**, leaving room for the
application's nested panels at the **360px reference viewport**, with **16px,
normal-weight bundled fonts and 24px line height**. This same source layout stays
fixed on larger screens; Markdown syntax and references count literally. Trailing
blank lines count. CRLF and CR are displayed as LF without rewriting saved text.

Registry independently renders the submitted source in isolated Chromium using
the same font bytes and layout. API and MCP creation, changed instructions during
editing, direct imports, import planning and approved import application all go
through this check. No client count is accepted. Existing oversized instructions
remain readable; metadata-only updates with unchanged instructions are allowed.
There is no destructive migration, clipping, paste truncation or automatic split.

The client preview is advisory: different browser engines or unsupported-script
font fallbacks can differ from canonical Chromium. Registry is authoritative.
Server rejection preserves the editable draft and provides localized guidance.
Operational font/browser failures fail closed without presenting a draft as too
long. Registry's renderer has a separate resource ceiling, not a product character
limit; extremely large inputs are rejected before browser startup.

## Proof

`instructions-budget/flow-instructions-budget.browser.test.ts` finds adjacent 20/21 wrapped-line
boundaries with actual layout for paragraphs, long unbroken words, emoji, Hebrew,
Devanagari and references. The create/edit submission browser tests use a 360px
viewport and the production components, compare textarea and preview font family,
assert 16px text and 252px content width, and verify oversized pasted text remains
editable without a mutation. Registry's real-browser tests independently exercise
20/21 boundaries, trailing blanks and concurrent validation. These are browser
layout tests, not Unicode-width tables or mocked measurements.
