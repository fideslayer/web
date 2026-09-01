import { List } from "@mantine/core";
import { Check, Circle } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../i18n";
import type { SystemNextStep } from "./systemNextStep";
import { systemNextStepDetails } from "./systemNextStepDetails";
import { systemSetupChecklist } from "./systemSetupChecklist";

type SystemSetupChecklistViewProperties = {
  environmentsPath: string;
  flowsPath: string;
  nextStep: SystemNextStep;
  reportsPath: string;
  runHistoryPath: string;
  runSetupPath: string;
  runsPath: string;
};

export function SystemSetupChecklistView({
  environmentsPath,
  flowsPath,
  nextStep,
  reportsPath,
  runHistoryPath,
  runSetupPath,
  runsPath,
}: SystemSetupChecklistViewProperties) {
  const { t } = useTranslation();
  const setupChecklist = systemSetupChecklist(nextStep);
  const paths = {
    environmentsPath,
    flowsPath,
    reportsPath,
    runHistoryPath,
    runSetupPath,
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
            <Link
              aria-current={item.isCurrent ? "step" : undefined}
              className="use-in-run-link"
              to={details.path}
            >
              {t(details.labelKey)}
              {item.isComplete
                ? ` — ${t("ui.system.setupChecklistComplete")}`
                : null}
            </Link>
          </List.Item>
        );
      })}
    </List>
  );
}
