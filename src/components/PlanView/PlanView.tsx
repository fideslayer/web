import type { PlanArea, RunPlan } from "../../coverage/plan-types";
import { usePlanText, type PlanTextKey } from "./plan.translation";
import "./plan-view.css";

function decisionText(
  area: PlanArea,
  t: ReturnType<typeof usePlanText>,
): { label: PlanTextKey; detail: string } {
  if (area.decision === "covered")
    return { label: "ui.plan.covered", detail: area.flow_name ?? "" };
  if (area.decision === "not_applicable")
    return {
      label: "ui.plan.notApplicable",
      detail: area.not_applicable_reason ?? "",
    };
  const proposal = area.proposed_flow;
  return {
    label: "ui.plan.noFlow",
    detail: proposal
      ? t(
          proposal.state === "draft"
            ? "ui.plan.proposedDraft"
            : "ui.plan.proposedAccepted",
          { flow: proposal.name },
        )
      : t("ui.plan.noProposal"),
  };
}

/** The saved plan of a run: each changed area and the flow that covers it. Null means PLANNING. */
export function PlanView({ plan }: { plan: RunPlan | null }) {
  const t = usePlanText();
  const approved = plan?.status === "approved";
  const state = !plan
    ? t("ui.plan.statePlanning")
    : approved
      ? t(
          plan.approved_by_kind === "human"
            ? "ui.plan.approvedHuman"
            : "ui.plan.approvedAgent",
        )
      : t("ui.plan.stateDraft");
  return (
    <section className="plan-view" aria-labelledby="plan-title">
      <p className="plan-kicker">{t("ui.plan.label")}</p>
      <h2 className="plan-title" id="plan-title">
        {state}
      </h2>
      {plan && plan.areas.length > 0 ? (
        <table className="plan-table" aria-label={t("ui.plan.tableLabel")}>
          <thead>
            <tr>
              <th scope="col">{t("ui.plan.area")}</th>
              <th scope="col">{t("ui.plan.decision")}</th>
            </tr>
          </thead>
          <tbody>
            {plan.areas.map((area) => {
              const { label, detail } = decisionText(area, t);
              return (
                <tr key={area.id}>
                  <td>
                    {area.title}
                    <small>{area.files.join(", ")}</small>
                    {area.artifacts?.map((planned) => (
                      <small key={JSON.stringify(planned)}>
                        {t("ui.plan.artifact", {
                          kind: t(`ui.plan.artifact.${planned.kind}`),
                          title: planned.title,
                          step: planned.step_key,
                        })}
                      </small>
                    ))}
                  </td>
                  <td>
                    <b
                      className={`plan-decision plan-decision-${area.decision}`}
                    >
                      {t(label)}
                    </b>
                    <small>{detail}</small>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p className="plan-empty">{t("ui.plan.waiting")}</p>
      )}
      <p className="plan-future">{t("ui.plan.humanSoon")}</p>
    </section>
  );
}
