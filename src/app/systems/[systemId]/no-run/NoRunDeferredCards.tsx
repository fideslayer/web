import Link from "next/link";
import { useRunVerdictText } from "../runs/[runId]/verdict/run-verdict-state";

// Hidden until the new design covers these cards (fideslayer/web#975).
// Set to true to show Run manually and FidesLayer setup again.
// eslint-disable-next-line @typescript-eslint/no-inferrable-types -- boolean keeps the hidden branch type-checked
const NO_RUN_DEFERRED_CARDS_ENABLED: boolean = false;

type NoRunDeferredCardsProperties = { flowsPath: string; settingsPath: string };

/**
 * The Run manually and FidesLayer setup cards of the NO RUN page, hidden for now.
 * @param props the card links
 * @param props.flowsPath the System flows page, for Run manually
 * @param props.settingsPath the System settings page, for FidesLayer setup
 * @returns the two cards, or nothing while they are hidden
 */
export function NoRunDeferredCards({
  flowsPath,
  settingsPath,
}: NoRunDeferredCardsProperties) {
  const t = useRunVerdictText();
  if (!NO_RUN_DEFERRED_CARDS_ENABLED) return null;
  return (
    <>
      <Link className="no-run-card" href={flowsPath}>
        <h2 className="no-run-card-title">
          {t("ui.runVerdict.noRunManualTitle")}
        </h2>
        <p className="no-run-card-body">{t("ui.runVerdict.noRunManualBody")}</p>
      </Link>
      <Link className="no-run-card" href={settingsPath}>
        <h2 className="no-run-card-title">
          {t("ui.runVerdict.noRunSetupTitle")}
        </h2>
        <p className="no-run-card-body">{t("ui.runVerdict.noRunSetupBody")}</p>
      </Link>
    </>
  );
}
