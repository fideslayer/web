import { lazy, Suspense } from "react";
import type { Locale } from "../../i18n";
import { useTranslation } from "../../i18n";
import "../ThemeToggle/theme-toggle.css";

const MantineSegmentedControl = lazy(async () => {
  const { SegmentedControl } = await import("@mantine/core");
  return { default: SegmentedControl };
});

export function LanguageToggle({
  locale,
  onLocaleChange,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  const { t } = useTranslation();
  const options = [
    { label: t("app.settings.language.english"), value: "en" },
    { label: t("app.settings.language.spanish"), value: "es" },
    { label: t("app.settings.language.hebrew"), value: "he" },
  ];
  const localeHandlers: Record<Locale, () => void> = {
    en: () => {
      onLocaleChange("en");
    },
    es: () => {
      onLocaleChange("es");
    },
    he: () => {
      onLocaleChange("he");
    },
  };
  const handleLocaleChange = (value: string) => {
    const handler = localeHandlers[value as Locale];
    if (handler) handler();
  };
  const fallback = (
    <div
      className="theme-options language-options"
      role="group"
      aria-label={t("app.settings.language.groupAria")}
    >
      {options.map((option) => (
        <button
          aria-pressed={locale === option.value}
          className={locale === option.value ? "active" : ""}
          key={option.value}
          type="button"
          onClick={() => {
            handleLocaleChange(option.value);
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );

  return (
    <section
      className="theme-switcher"
      aria-label={t("app.settings.language.switcherAria")}
    >
      <span className="theme-switcher-label">
        {t("app.settings.language.title")}
      </span>
      <Suspense fallback={fallback}>
        <MantineSegmentedControl
          aria-label={t("app.settings.language.groupAria")}
          classNames={{
            root: "theme-options language-options language-options-control",
          }}
          data={options}
          fullWidth
          radius="xl"
          size="sm"
          value={locale}
          onChange={handleLocaleChange}
        />
      </Suspense>
    </section>
  );
}
