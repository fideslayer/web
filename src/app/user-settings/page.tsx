import { UserSettingsPage } from "../../components/SettingsPage/user-settings/UserSettingsPage";
import { useAppState } from "../state";

export function UserSettingsPageRoute() {
  const { theme, setTheme } = useAppState();
  return <UserSettingsPage theme={theme} onThemeChange={setTheme} />;
}
