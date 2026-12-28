import { useState } from "react";
import { LOCAL_STORAGE_KEYS } from "../../../local-storage/localStorageKeys";
import { useTranslation } from "../../../i18n";
import { HelpLabel } from "../../HelpTooltip/HelpTooltip";

function readDevModePreference(fallback = false) {
  if (typeof window === "undefined") return fallback;
  const stored = window.localStorage.getItem(
    LOCAL_STORAGE_KEYS.runDetailDevMode,
  );
  return stored == null ? fallback : stored === "true";
}

function writeDevModePreference(devMode: boolean) {
  if (typeof window !== "undefined")
    window.localStorage.setItem(
      LOCAL_STORAGE_KEYS.runDetailDevMode,
      String(devMode),
    );
}

export function DevModePreference({
  initialDevMode,
}: {
  initialDevMode?: boolean;
}) {
  const [devMode, setDevMode] = useState(() =>
    readDevModePreference(initialDevMode),
  );
  const { t } = useTranslation();
  const updateDevMode = (nextDevMode: boolean) => {
    setDevMode(nextDevMode);
    writeDevModePreference(nextDevMode);
  };

  return (
    <label className="settings-toggle-card">
      <span>
        <strong>
          <HelpLabel help={t("app.settings.user.debugging.description")}>
            {t("app.settings.user.debugging.title")}
          </HelpLabel>
        </strong>
        <small>{t("app.settings.user.debugging.description")}</small>
      </span>
      <input
        checked={devMode}
        type="checkbox"
        onChange={(event) => updateDevMode(event.target.checked)}
      />
    </label>
  );
}
