import { Button, NavLink, Paper, Stack, Text } from "@mantine/core";
import { useTranslation } from "../../i18n";
import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function IntegratedEnvironmentSetup({ state, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <section className="setup-card">
      <p className="eyebrow">2. {t("wf.setup.chooseEnvironment")}</p>
      <h2>
        <HelpLabel help="Choose the saved prompt key to send with this run.">
          {t("wf.setup.chooseEnvironment")}
        </HelpLabel>
      </h2>
      <Stack className="system-choice-list" gap="xs">
        {state.environments.map((environment) => {
          const selected = environment.id === state.selectedEnvironment;
          return (
            <Paper key={environment.id} p="xs" radius="md" withBorder>
              <NavLink
                active={selected}
                aria-current={selected ? "true" : undefined}
                color="fidesBlue"
                description={environment.prompt}
                label={environment.name}
                onClick={() =>
                  onChange({ selectedEnvironment: environment.id })
                }
                rightSection={
                  selected ? <Text size="xs">Selected</Text> : undefined
                }
                variant={selected ? "light" : "subtle"}
              />
            </Paper>
          );
        })}
      </Stack>
      <Button component="a" href="/environments" mt="md" variant="default">
        {t("wf.setup.manageSystems")}
      </Button>
    </section>
  );
}
