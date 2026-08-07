import {
  environmentsForSystem,
  selectedSystemName,
  systemNames,
} from "./runEnvironment";
import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";
import "./system-environment-picker.css";
import { useTranslation } from "../../i18n";

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function IntegratedEnvironmentSetup({ state, onChange }: Props) {
  const { t } = useTranslation();
  const systems = systemNames(state);
  const selectedSystem = selectedSystemName(state);

  const chooseSystem = (system: string) => {
    const firstEnvironment = environmentsForSystem(state, system)[0];
    onChange({
      selectedSystemName: system,
      selectedEnvironment: firstEnvironment?.id ?? "",
    });
  };

  return (
    <section className="setup-card">
      <p className="eyebrow">2. {t("wf.setup.system")}</p>
      <h2><HelpLabel help="A Flow belongs to a System. The run resolves that System's managed default environment internally, so Flow authors never choose an environment.">{t("wf.setup.chooseSystem")}</HelpLabel></h2>
      <div className="system-choice-list" aria-label={t("wf.setup.chooseSystem")}>
        {[selectedSystem, ...systems.filter((system) => system !== selectedSystem)].filter(Boolean).map((system) => {
          const isSelected = system === selectedSystem;
          return (
            <button
              aria-current={isSelected ? "true" : undefined}
              className={isSelected ? "selected-system-summary" : "system-choice"}
              key={system}
              type="button"
              onClick={() => chooseSystem(system)}
            >
              <span>{isSelected ? t("wf.setup.system") : t("wf.setup.chooseSystem")}</span>
              <strong>{system}</strong>
            </button>
          );
        })}
      </div>
    </section>
  );
}
