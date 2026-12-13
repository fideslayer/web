import { useTranslation } from "../../i18n";
import "./prompt-preview.css";

// "Prompt preview" (Figma 86:24, owner pick: thin border): what the copied agent prompt says.
// Prompt label and hint come from the caller: the first-load JS budget has no room for new strings.
export function PromptPreview({
  goal,
  hint,
  prompt,
  promptLabel,
  target,
}: {
  goal: string;
  hint: string;
  prompt: string;
  promptLabel: string;
  target: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="prompt-preview">
      <span className="prompt-preview-label">{t("ui.report.goal")}</span>
      <p className="prompt-preview-goal">{goal}</p>
      <hr className="prompt-preview-divider" />
      <span className="prompt-preview-label">{promptLabel}</span>
      <p className="prompt-preview-prompt">{prompt}</p>
      <p className="prompt-preview-caption">{target}</p>
      <p className="prompt-preview-caption prompt-preview-hint">{hint}</p>
    </div>
  );
}
