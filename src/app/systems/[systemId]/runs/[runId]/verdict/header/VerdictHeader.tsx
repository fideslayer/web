import { useState } from "react";
import { PromptPreview } from "../../../../../../../components/PromptPreview/PromptPreview";
import {
  AppHeader,
  type CopyState,
} from "../../../../../../AppHeader/AppHeader";
import { useRunVerdictText } from "../run-verdict-state";

// The verdict page header: Copy agent prompt button, and its hover preview (Figma A5, 95:1129).
export function VerdictHeader({
  runHref,
  runId,
  target,
}: {
  runHref: string;
  runId: string;
  target: string;
}) {
  const t = useRunVerdictText();
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const prompt = t("ui.runVerdict.promptText", {
    runId,
    runUrl: `${globalThis.location.origin}${runHref}`,
  });

  async function copyAgentPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <AppHeader
      copyState={copyState}
      onCopy={() => void copyAgentPrompt()}
      promptPreview={
        <PromptPreview
          goal={t("ui.runVerdict.previewGoal", { runId })}
          hint={t("ui.runVerdict.previewHint")}
          prompt={prompt}
          promptLabel={t("ui.runVerdict.previewPrompt")}
          target={target}
        />
      }
    />
  );
}
