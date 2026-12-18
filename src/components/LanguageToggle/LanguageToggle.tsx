import { Button, Group, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";
import { LOCALE_ENDONYMS } from "../../i18n/locale-endonyms";
import type { Locale } from "../../i18n";
import "./language-toggle.css";

const LOCALE_OPTIONS = Object.entries(LOCALE_ENDONYMS) as Array<
  [Locale, string]
>;

export function LanguageToggle({
  locale,
  onLocaleChange,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  const { t } = useTranslation();

  return (
    <Stack
      component="section"
      gap="xs"
      aria-label={t("app.settings.language.switcherAria")}
    >
      <Text component="span" fw={600} size="sm">
        {t("app.settings.language.title")}
      </Text>
      <Group
        className="language-options"
        gap="xs"
        role="group"
        wrap="wrap"
        aria-label={t("app.settings.language.groupAria")}
      >
        {LOCALE_OPTIONS.map(([code, name]) => {
          const selected = locale === code;
          return (
            <Button
              aria-pressed={selected}
              className="language-option"
              dir={code === "he" ? "rtl" : "ltr"}
              key={code}
              lang={code}
              type="button"
              variant={selected ? "filled" : "default"}
              onClick={() => onLocaleChange(code)}
            >
              {name}
            </Button>
          );
        })}
      </Group>
    </Stack>
  );
}
