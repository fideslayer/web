import { environmentsForSystem } from "../runEnvironment";
import type { RunSetupState } from "../runSetup";
import { HelpLabel } from "./SetupHelp";
import { NavLink, Paper, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../../i18n";
import type { SystemRecord } from "../../../system-records/systems";

interface Props {
  state: RunSetupState;
  systems: SystemRecord[];
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function IntegratedEnvironmentSetup({
  state,
  systems,
  onChange,
}: Props) {
  const { t } = useTranslation();
  const selectedSystem = systems.find(
    (system) => system.id === state.selectedSystemId,
  );

  // The run uses the System's own list when it has one, else the shared list.
  const chooseSystem = (systemId: string) => {
    const firstEnvironment = environmentsForSystem(
      state.environments,
      systemId,
    )[0];
    onChange({
      selectedSystemId: systemId,
      selectedEnvironment: firstEnvironment?.id ?? "",
    });
  };

  return (
    <section className="setup-card">
      <p className="eyebrow">2. {t("wf.setup.system")}</p>
      <h2>
        <HelpLabel help="A Flow belongs to a System. The run resolves that System's managed default environment internally, so Flow authors never choose an environment.">
          {t("wf.setup.chooseSystem")}
        </HelpLabel>
      </h2>
      <Stack className="system-choice-list" gap="xs">
        <Text c="dimmed" fw={700} size="xs" tt="uppercase">
          {t("wf.setup.selectedSystem")}
        </Text>
        <Paper className="selected-system-summary" p="xs" radius={0} withBorder>
          <NavLink
            active
            aria-current="true"
            label={selectedSystem?.name ?? ""}
            rightSection={
              <Text component="span" fw={700} size="xs">
                Selected
              </Text>
            }
            variant="subtle"
          />
        </Paper>
        {systems.some((system) => system.id !== state.selectedSystemId) && (
          <Text c="dimmed" fw={700} mt="xs" size="xs" tt="uppercase">
            {t("wf.setup.otherSystems")}
          </Text>
        )}
        {systems
          .filter((system) => system.id !== state.selectedSystemId)
          .map((system) => (
            <Paper key={system.id} p="xs" radius={0} withBorder>
              <NavLink
                className="system-choice"
                label={system.name}
                onClick={() => chooseSystem(system.id)}
                variant="subtle"
              />
            </Paper>
          ))}
      </Stack>
    </section>
  );
}
