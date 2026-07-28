# v0.0.1 Open Questions: i18n foundation

## Product

1. Which second locale should ship with the first i18n release?
2. Should locale names appear in their native language, English, or both in the switcher?
3. Should untranslated agent Report content get an explicit “shown as generated” label when the UI language is not English?

## Engineering

1. Should the first implementation use a small project-owned typed dictionary helper or a library such as react-i18next?
2. Should locale persistence use the existing storage helper or a dedicated i18n storage key?
3. Should Storybook locale selection be global toolbar state or per-story args for the first pass?
