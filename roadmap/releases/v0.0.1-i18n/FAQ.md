# v0.0.1 FAQ: i18n foundation

## Does this translate the agent Report?

No. Agent-generated Report content, Report answers, evidence references, artifact names, Playwright traces, and raw logs stay as produced. This release localizes client-owned static UI copy around those artifacts.

## Why start with the client instead of backend locale negotiation?

The first dogfooding need is review comprehension on the browser surfaces. A client-owned layer avoids changing runtime or API contracts before there is a proven need for organization-level locale policy.

## What happens when a key is missing?

Runtime UI should fall back to English. Development checks should still fail when dictionaries drift so missing translations are caught before release.

## Where does the language choice live?

In browser storage for the first version. It is a per-browser preference, not an account or organization policy.

## Does i18n change Go/No-Go semantics?

No. The release owner still reviews the same Report and Evidence Bundle and records the same human decision. Localization only changes UI presentation.

## Should RTL support be included now?

Only if the first additional locale requires it. Otherwise this release should keep layout work minimal and leave RTL hardening as a later client release.
