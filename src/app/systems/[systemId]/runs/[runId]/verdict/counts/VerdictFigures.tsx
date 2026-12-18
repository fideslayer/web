import type { BigFigureTone } from "../../../../../../../components/BigFigure/BigFigure";
import {
  FigureStrip,
  type SquareResult,
} from "../../../../../../../components/FigureStrip/FigureStrip";
import { useRunVerdictText } from "../run-verdict-state";
import { countFailed, type VerdictCounts } from "./verdict-counts";
import "./verdict-figures.css";

function figureTone(results: readonly SquareResult[]): BigFigureTone {
  return countFailed(results) > 0 ? "nogo" : "neutral";
}

/** The flows and steps figures on the NO-GO verdict page. Null reserves their height. */
export function VerdictFigures({ counts }: { counts: VerdictCounts | null }) {
  const t = useRunVerdictText();
  if (!counts) {
    return (
      <div
        aria-hidden="true"
        className="verdict-figures verdict-figures-pending"
      />
    );
  }
  return (
    <div className="verdict-figures">
      <FigureStrip
        caption={t("ui.runVerdict.flowsFailed")}
        results={counts.flows}
        size="large"
        tone={figureTone(counts.flows)}
        value={`${countFailed(counts.flows)}/${counts.flows.length}`}
      />
      <FigureStrip
        caption={t("ui.runVerdict.stepsFailed")}
        results={counts.steps}
        size="small"
        tone={figureTone(counts.steps)}
        value={`${countFailed(counts.steps)}/${counts.steps.length}`}
      />
    </div>
  );
}
