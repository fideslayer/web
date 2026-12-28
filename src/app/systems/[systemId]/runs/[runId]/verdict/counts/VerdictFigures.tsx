import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { BigFigureTone } from "../../../../../../../components/BigFigure/BigFigure";
import {
  type ActiveSquare,
  FigureStrip,
  type FigureSquare,
} from "../../../../../../../components/FigureStrip/FigureStrip";
import { APP_PATHS } from "../../../../../../paths";
import { withSearch } from "../../report/flows/report-links";
import {
  type FlowPageTranslationKey,
  useFlowPageText,
} from "../../report/flows/text/flow-page.translation";
import { useRunVerdictText } from "../run-verdict-state";
import {
  countFailed,
  type VerdictCounts,
  type VerdictItem,
} from "./verdict-counts";
import "./verdict-figures.css";

const RESULT_WORD = {
  pass: "ui.flowPage.stepPassed",
  fail: "ui.flowPage.stepFailed",
  skipped: "ui.flowPage.stepSkipped",
} as const satisfies Record<VerdictItem["result"], FlowPageTranslationKey>;

function figureTone(items: readonly VerdictItem[]): BigFigureTone {
  return countFailed(items) > 0 ? "nogo" : "neutral";
}

/** The flows and steps figures on the NO-GO verdict page. Null reserves their height. */
export function VerdictFigures({ counts }: { counts: VerdictCounts | null }) {
  const parameters = useParams<Record<string, string>>() ?? {};
  const systemId = decodeURIComponent(parameters.systemId ?? "");
  const runId = decodeURIComponent(parameters.runId ?? "");
  const t = useRunVerdictText();
  const flowText = useFlowPageText();
  const search = useSearchParams()?.toString() ?? "";
  const [active, setActive] = useState<ActiveSquare | null>(null);
  if (!counts) {
    return (
      <div
        aria-hidden="true"
        className="verdict-figures verdict-figures-pending"
      />
    );
  }
  const total = counts.flows.length;
  function toSquare(item: VerdictItem): FigureSquare {
    const result = flowText(RESULT_WORD[item.result]);
    const flowLabel = flowText("ui.flowPage.crumb", {
      flow: item.flowName,
      index: String(item.flowNumber),
      total: String(total),
    });
    const flowHref = APP_PATHS.systemRunFlow(systemId, runId, item.group);
    const isStep = item.kind === "step";
    return {
      result: item.result,
      id: item.id,
      group: item.group,
      kind: item.kind,
      label: isStep
        ? `${String(item.stepNumber).padStart(2, "0")} ${item.stepKey} · ${result} · ${flowLabel}`
        : `${flowLabel} · ${result}`,
      // The query string goes before the hash: after a "#" it would be part of the hash.
      href: `${withSearch(flowHref, search)}${isStep ? `#step-${item.stepNumber}` : ""}`,
    };
  }
  return (
    <div className="verdict-figures">
      <FigureStrip
        active={active}
        caption={t("ui.runVerdict.flowsFailed")}
        onActive={setActive}
        results={counts.flows.map(toSquare)}
        size="large"
        tone={figureTone(counts.flows)}
        value={`${countFailed(counts.flows)}/${counts.flows.length}`}
      />
      <FigureStrip
        active={active}
        caption={t("ui.runVerdict.stepsFailed")}
        onActive={setActive}
        results={counts.steps.map(toSquare)}
        size="small"
        tone={figureTone(counts.steps)}
        value={`${countFailed(counts.steps)}/${counts.steps.length}`}
      />
    </div>
  );
}
