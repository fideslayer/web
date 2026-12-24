import { List } from "@mantine/core";
import { Check, Circle } from "lucide-react";
import { useTranslation } from "../../../i18n";
import type { SystemNextStep } from "./next-step/systemNextStep";
import { systemNextStepDetails } from "./next-step/systemNextStepDetails";
import { systemSetupChecklist } from "./setup-checklist-and-progress/systemSetupChecklist";
import { ButtonLink } from "../../../components/ButtonLink/ButtonLink";

type SystemSetupChecklistViewProperties = {
  environmentsPath: string;
  flowsPath: string;
  nextStep: SystemNextStep;
  reportsPath: string;
  runHistoryPath: string;
  runsPath: string;
};

export function SystemSetupChecklistView({
  environmentsPath,
  flowsPath,
  nextStep,
  reportsPath,
  runHistoryPath,
  runsPath,
}: SystemSetupChecklistViewProperties) {
  const { t } = useTranslation();
  const setupChecklist = systemSetupChecklist(nextStep);
  const paths = {
    environmentsPath,
    flowsPath,
    reportsPath,
    runHistoryPath,
    runsPath,
  };

  return (
    <List
      aria-label={t("ui.system.setupChecklist")}
      mt="xs"
      size="sm"
      spacing={4}
    >
      {setupChecklist.map((item) => {
        const details = systemNextStepDetails(item.step, paths);

        return (
          <List.Item
            icon={
              item.isComplete ? (
                <Check aria-hidden="true" size={16} />
              ) : (
                <Circle aria-hidden="true" size={16} />
              )
            }
            key={item.step}
          >
            <ButtonLink
              aria-current={item.isCurrent ? "step" : undefined}
              href={details.path}
            >
              {t(details.labelKey)}
              {item.isComplete
                ? ` — ${t("ui.system.setupChecklistComplete")}`
                : null}
            </ButtonLink>
          </List.Item>
        );
      })}
    </List>
  );
}
