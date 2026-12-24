import type { ComponentProps } from "react";
import { ChangeCoverageBoard } from "../../../components/ChangeCoverageBoard";
import { useTranslation } from "../../../i18n";
import { HomeSectionGate } from "../HomeResourceState";
import type { HomeQueryState } from "../home-resource-state";

// The selected System's Flows and Runs. The board waits for both and shows their failures.
export function HomeSelectedSystemView({
  board,
  flowsQuery,
  runsQuery,
  systemName,
}: {
  board: ComponentProps<typeof ChangeCoverageBoard>;
  flowsQuery: HomeQueryState;
  runsQuery: HomeQueryState;
  systemName: string | undefined;
}) {
  const { t } = useTranslation();
  return (
    <section className="system-home" aria-labelledby="system-home-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.home.selectedSystem")}</p>
        <h2 id="system-home-title">
          {systemName ?? t("ui.home.selectedSystem")}
        </h2>
        <p className="muted">{t("ui.home.selectedSystemDescription")}</p>
      </div>
      <HomeSectionGate
        sections={[
          ["flows", flowsQuery],
          ["runs", runsQuery],
        ]}
      >
        <ChangeCoverageBoard {...board} />
      </HomeSectionGate>
    </section>
  );
}
