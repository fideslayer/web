import { Menu, Text } from "@mantine/core";
import { Check, Globe2, LogOut, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthSession } from "../../auth/auth-session-context";
import { useAppSelector } from "../../app/hooks";
import { selectAgentRuntimeAvailable } from "../../features/agent/agent-selectors";
import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import { loadMessages } from "../../i18n/locales";
import { LanguageOptionLabel } from "../LanguageToggle/LanguageOptionLabel";
import { useLanguageOptions } from "../LanguageToggle/use-language-options";

export interface ProfileMenuProperties {
  defaultOpened?: boolean;
}

export function ProfileMenu({ defaultOpened = false }: ProfileMenuProperties) {
  const { locale, setLocale, t } = useTranslation();
  const languageOptions = useLanguageOptions(locale);
  const currentLanguage = languageOptions.find(
    (option) => option.code === locale,
  );
  const authSession = useAuthSession();
  const agentRuntimeAvailable = useAppSelector(selectAgentRuntimeAvailable);
  const pathname = usePathname();
  const isSettingsPage = pathname === APP_PATHS.settings;
  const isUserSettingsPage = pathname === APP_PATHS.userSettings;

  return (
    <div className="profile-menu">
      <Menu
        defaultOpened={defaultOpened}
        position="bottom-end"
        shadow="md"
        width={220}
      >
        <Menu.Target>
          <button
            className="profile-trigger"
            type="button"
            aria-label={t("app.layout.profileAria")}
          >
            <span className="profile-avatar" aria-hidden="true">
              O
            </span>
            <span>{t("app.layout.profile")}</span>
          </button>
        </Menu.Target>
        <Menu.Dropdown aria-label={t("app.layout.profileAria")}>
          {authSession ? <Menu.Label>{authSession.email}</Menu.Label> : null}
          <Menu.Item
            component={Link}
            leftSection={<Settings aria-hidden="true" size={16} />}
            href={APP_PATHS.settings}
            className={isSettingsPage ? "active" : undefined}
          >
            {t("app.layout.workspaceSettings")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            leftSection={<UserRound aria-hidden="true" size={16} />}
            href={APP_PATHS.userSettings}
            className={isUserSettingsPage ? "active" : undefined}
          >
            {t("app.settings.userSettings")}
          </Menu.Item>
          {agentRuntimeAvailable ? (
            <Menu.Item component={Link} href={APP_PATHS.dynamicDashboard}>
              {t("app.layout.dynamicDashboard")}
            </Menu.Item>
          ) : null}
          <Menu.Sub position="left-start">
            <Menu.Sub.Target>
              <Menu.Sub.Item
                leftSection={<Globe2 aria-hidden="true" size={16} />}
                rightSection={
                  currentLanguage ? (
                    <Text
                      component="span"
                      c="dimmed"
                      lang={currentLanguage.code}
                      dir={currentLanguage.dir}
                      size="sm"
                    >
                      {currentLanguage.nativeName}
                    </Text>
                  ) : null
                }
              >
                {t("app.settings.language.title")}
              </Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>
              {languageOptions.map((option) => (
                <Menu.Sub.Item
                  key={option.code}
                  rightSection={
                    option.code === locale ? (
                      <Check aria-hidden="true" size={16} />
                    ) : null
                  }
                  onClick={() => setLocale(option.code)}
                  onMouseEnter={() => void loadMessages(option.code)}
                  onFocus={() => void loadMessages(option.code)}
                >
                  <LanguageOptionLabel option={option} />
                </Menu.Sub.Item>
              ))}
            </Menu.Sub.Dropdown>
          </Menu.Sub>
          {authSession ? (
            <>
              <Menu.Divider />
              <Menu.Item
                color="red"
                leftSection={<LogOut aria-hidden="true" size={16} />}
                onClick={authSession.onSignOut}
              >
                {t("app.auth.signOut")}
              </Menu.Item>
            </>
          ) : null}
        </Menu.Dropdown>
      </Menu>
    </div>
  );
}
