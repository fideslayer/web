import { useMemo } from "react";
import { LOCALES, type Locale } from "../../i18n/locales";

export type LanguageOption = {
  code: Locale;
  nativeName: string;
  dir: "ltr" | "rtl";
  localizedName: string | undefined;
};

// Names each language in the current UI locale. Omits the name when it repeats the endonym.
export function useLanguageOptions(locale: Locale): LanguageOption[] {
  return useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: "language" });
    return LOCALES.map(({ code, nativeName, dir }) => {
      const localized = names.of(code);
      const repeated = localized?.toLowerCase() === nativeName.toLowerCase();
      return {
        code,
        nativeName,
        dir,
        localizedName: repeated ? undefined : localized,
      };
    });
  }, [locale]);
}
