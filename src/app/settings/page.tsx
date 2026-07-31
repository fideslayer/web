import { SettingsPage } from "../../components/SettingsPage";
import { useAppState } from "../state";

export function SettingsPageRoute() {
  const { theme, setTheme } = useAppState();
  return <SettingsPage theme={theme} onThemeChange={setTheme} />;
}
