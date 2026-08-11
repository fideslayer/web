import { Menu } from "@mantine/core";
import { LogOut, Settings, UserRound } from "lucide-react";
import { Link, useMatch } from "react-router-dom";
import { useAuthSession } from "../../auth/auth-session-context";
import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";

export interface ProfileMenuProperties {
  defaultOpened?: boolean;
}

export function ProfileMenu({ defaultOpened = false }: ProfileMenuProperties) {
  const { t } = useTranslation();
  const authSession = useAuthSession();
  const isSettingsPage = Boolean(useMatch(APP_PATHS.settings));
  const isUserSettingsPage = Boolean(useMatch(APP_PATHS.userSettings));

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
            to={APP_PATHS.settings}
            className={isSettingsPage ? "active" : undefined}
          >
            {t("app.layout.workspaceSettings")}
          </Menu.Item>
          <Menu.Item
            component={Link}
            leftSection={<UserRound aria-hidden="true" size={16} />}
            to={APP_PATHS.userSettings}
            className={isUserSettingsPage ? "active" : undefined}
          >
            {t("app.settings.userSettings")}
          </Menu.Item>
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
