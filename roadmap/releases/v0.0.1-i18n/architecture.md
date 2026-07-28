# v0.0.1 Architecture Delta: i18n foundation

## Client rendering flow

```mermaid
flowchart LR
  User[Release owner<br/>selected language]
  Switcher[Language switcher<br/>client chrome]
  Store[Browser storage<br/>locale preference]
  Provider[I18n provider<br/>typed translation lookup]
  Surface[Dogfood setup + result surfaces<br/>localized static copy]
  Run[Run payload<br/>unchanged flow/run data]
  Report[Report + Evidence Bundle<br/>same evidence identity]

  User --> Switcher --> Store --> Provider --> Surface
  Run --> Surface
  Report --> Surface
```

The i18n provider wraps the existing React app. It translates static client copy at render time and reads dynamic run data unchanged from the existing APIs.

## Boundary map

```text
Current
  React component JSX owns English strings
  Run data + Report answers render beside hard-coded labels

Wanted
  React component JSX asks translation layer for static labels
  Run data + Report answers remain source data
  Missing translation keys fall back to English and fail checks before release
```

## Owned by the web client

- available locale list
- source English dictionary
- additional locale dictionary
- translation key typing and lookup helper
- language switcher UI state
- browser-persisted locale choice
- Storybook locale decorators for component review

## Not owned by the web client

- translating agent-generated Report answers
- modifying runtime-agent-manager, bridge, or harness contracts
- changing flow, run, artifact, Evidence Bundle, or baseline comparison identity
- choosing organization-level localization policy

## Surface coverage

The first pass should cover the dogfood-critical path:

1. persistent app chrome and navigation labels
2. dogfood run setup headings, field labels, helper copy, validation messages, preview labels, and submit states
3. result surface headings, context labels, Evidence Bundle readiness copy, blocked/no-Report guidance, retry guidance, and release decision actions
4. shared run list and schedule labels only when needed to complete the setup/review journey
