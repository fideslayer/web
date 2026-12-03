import { Group, Loader, Radio, Stack } from "@mantine/core";
import { useTranslation } from "../../i18n";
import { isLocale, loadMessages, type Locale } from "../../i18n/locales";
import { LanguageOptionLabel } from "./LanguageOptionLabel";
import { useLanguageOptions } from "./use-language-options";
import "./language-toggle.css";

export function LanguageToggle({
  locale,
  onLocaleChange,
}: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  const { t, pendingLocale } = useTranslation();
  const options = useLanguageOptions(locale);

  return (
    <Stack
      component="section"
      gap="xs"
      aria-label={t("app.settings.language.switcherAria")}
    >
      <Radio.Group
        label={t("app.settings.language.title")}
        value={locale}
        onChange={(value) => {
          if (isLocale(value)) onLocaleChange(value);
        }}
      >
        <div
          className="language-options"
          role="group"
          aria-label={t("app.settings.language.groupAria")}
          aria-busy={pendingLocale !== null}
        >
          {options.map((option) => (
            <Radio.Card
              key={option.code}
              className="language-option"
              value={option.code}
              onMouseEnter={() => void loadMessages(option.code)}
              onFocus={() => void loadMessages(option.code)}
            >
              <Group gap="sm" wrap="nowrap">
                <Radio.Indicator />
                <LanguageOptionLabel option={option} />
                {pendingLocale === option.code ? <Loader size="xs" /> : null}
              </Group>
            </Radio.Card>
          ))}
        </div>
      </Radio.Group>
    </Stack>
  );
}
