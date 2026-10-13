import type { Locale } from "../../i18n/translation";
import type { SystemRecord } from "../../systems";

export function normalizeSystemsPickerQuery(query: string, locale: Locale) {
  return query.trim().toLocaleLowerCase(locale);
}

export function filterSystemsPicker(
  systems: readonly SystemRecord[],
  query: string,
  locale: Locale,
) {
  const normalizedQuery = normalizeSystemsPickerQuery(query, locale);
  return normalizedQuery
    ? systems.filter((system) =>
        system.name.toLocaleLowerCase(locale).includes(normalizedQuery),
      )
    : systems;
}
