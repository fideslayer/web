import { Button, Group, Stack, Text } from "@mantine/core";
import type { Locale } from "../../i18n";
import { useTranslation } from "../../i18n";
import "./language-toggle.css";

export function LanguageToggle({
  locale,
  onLocaleChange,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  const { t } = useTranslation();
  const options: Array<{ label: string; value: Locale }> = [
    { label: t("app.settings.language.english"), value: "en" },
    { label: t("app.settings.language.spanish"), value: "es" },
    { label: t("app.settings.language.hebrew"), value: "he" },
    { label: t("app.settings.language.hindi"), value: "hi" },
  ];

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
        {options.map((option) => {
          const selected = locale === option.value;
          return (
            <Button
              aria-pressed={selected}
              className="language-option"
              key={option.value}
              type="button"
              variant={selected ? "filled" : "default"}
              onClick={() => onLocaleChange(option.value)}
            >
              {option.label}
            </Button>
          );
        })}
      </Group>
    </Stack>
  );
}
