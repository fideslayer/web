# v0.0.1 Engineering Delta: i18n foundation

## Implementation shape

Add a small client-owned i18n layer before introducing any backend localization contract.

Expected first-pass pieces:

- locale module with supported locale metadata
- source English dictionary and one additional locale dictionary
- typed translation key helper used by React components
- React provider or hook for current locale and translation lookup
- language switcher in the persistent app chrome
- browser storage persistence for the selected locale
- fallback to English for missing keys
- Storybook decorator or story args to render key dogfood surfaces in each supported locale

## Candidate file layout

```text
apps/web/src/i18n/
  index.ts
  locales.ts
  dictionaries/
    en.ts
    <locale>.ts
  I18nProvider.tsx
  useI18n.ts
```

Keep dictionaries in TypeScript so key coverage can be checked by the compiler. Avoid untyped ad-hoc lookup calls inside components when a typed key union can be inferred from the English source dictionary.

## Migration plan

1. Introduce the i18n provider with English only and keep rendered copy identical.
2. Move static copy from app chrome, dogfood setup, and dogfood result surfaces into the English dictionary.
3. Add the second locale dictionary and language switcher.
4. Add Storybook coverage for both locales on the critical dogfood surfaces.
5. Add lint/build checks that fail when dictionary keys drift.

## Runtime/API impact

No API, runtime-agent-manager, bridge, artifact, Report, Evidence Bundle, or storage schema changes are required. Existing flow/run payloads remain the dynamic data source and should not be translated or rewritten by the client.

## Verification

- `pnpm --dir apps/web build` passes with typed dictionaries.
- `pnpm --dir apps/web lint` passes after strings move behind the i18n helper.
- Storybook renders dogfood setup and result surfaces in English and the additional locale.
- Switching language updates static labels without starting or mutating a run.
- Reloading the page keeps the selected locale.
- Missing translation keys fall back to English in runtime UI and fail development checks before release.
- Existing Report answers, artifact names, traces, and run IDs render unchanged across locales.
