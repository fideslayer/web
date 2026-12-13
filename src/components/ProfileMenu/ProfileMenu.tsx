import { Menu } from "@mantine/core";
import { Check, Globe2, LogOut, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthSession } from "../../auth/auth-session-context";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { workspaceUrlSegment } from "../../auth/workspace-url";
import { useAppSelector } from "../../app/hooks";
import { selectAgentRuntimeAvailable } from "../../features/agent/agent-selectors";
import { APP_PATHS } from "../../app/paths";
import { type Locale, type TranslationKey, useTranslation } from "../../i18n";

const languageOptions: Array<{ label: TranslationKey; value: Locale }> = [
  { label: "app.settings.language.english", value: "en" },
  { label: "app.settings.language.spanish", value: "es" },
  { label: "app.settings.language.hebrew", value: "he" },
  { label: "app.settings.language.hindi", value: "hi" },
];

export interface ProfileMenuProperties {
  defaultOpened?: boolean;
}

export function ProfileMenu({ defaultOpened = false }: ProfileMenuProperties) {
  const { locale, setLocale, t } = useTranslation();
  const authSession = useAuthSession();
  const agentRuntimeAvailable = useAppSelector(selectAgentRuntimeAvailable);
  const pathname = usePathname();
  // screenshot-policy: nonvisual-navigation-rewire
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const workspace = workspaces.find(({ id }) => id === selectedWorkspaceId);
  // An empty slug would build "//settings", an off-site link, so hide the item.
  const slug = workspace ? workspaceUrlSegment(workspace.name) : "";
  const settingsPath = slug ? APP_PATHS.settings(slug) : null;
  const isSettingsPage = settingsPath !== null && pathname === settingsPath;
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
          {settingsPath ? (
            <Menu.Item
              component={Link}
              leftSection={<Settings aria-hidden="true" size={16} />}
              href={settingsPath}
              className={isSettingsPage ? "active" : undefined}
            >
              {t("app.layout.workspaceSettings")}
            </Menu.Item>
          ) : null}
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
              >
                {t("app.settings.language.title")}
              </Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>
              {languageOptions.map(({ label, value }) => {
                const selected = locale === value;
                return (
                  <Menu.Sub.Item
                    key={value}
                    rightSection={
                      selected ? <Check aria-hidden="true" size={16} /> : null
                    }
                    onClick={() => setLocale(value)}
                  >
                    {t(label)}
                  </Menu.Sub.Item>
                );
              })}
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
