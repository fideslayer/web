// screenshot-policy: nonvisual-query-rewire — EnvironmentRef preserves the existing selection UI.
import {
  environmentsForSystem,
  selectedSystemName,
  systemNames,
} from "./runEnvironment";
import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";
import { Badge, NavLink, Paper, Stack, Text } from "@mantine/core";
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
      selectedEnvironment: firstEnvironment?.reference ?? null,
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
        <Paper
          className="selected-system-summary"
          p="xs"
          radius="md"
          withBorder
        >
          <NavLink
            active
            aria-current="true"
            color="fidesBlue"
            label={selectedSystem}
            rightSection={
              <Badge color="fidesBlue" size="sm" variant="light">
                Selected
              </Badge>
            }
            variant="light"
          />
        </Paper>
        {systems.some((system) => system !== selectedSystem) && (
          <Text c="dimmed" fw={700} mt="xs" size="xs" tt="uppercase">
            {t("wf.setup.otherSystems")}
          </Text>
        )}
        {systems
          .filter((system) => system !== selectedSystem)
          .map((system) => (
            <Paper key={system} p="xs" radius="md" withBorder>
              <NavLink
                className="system-choice"
                label={system}
                onClick={() => chooseSystem(system)}
                variant="subtle"
              />
            </Paper>
          ))}
      </Stack>
    </section>
  );
}
