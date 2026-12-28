import { ArtifactMedia } from "../../../../../../components/ArtifactMedia/ArtifactMedia";
import { useRunVerdictText } from "./run-verdict-state";

// The bug video of a no-go run, with its caption. The artifact loads through ArtifactMedia.
export function BugVideoFigure({ url }: { url: string }) {
  const t = useRunVerdictText();
  return (
    <figure className="run-verdict-video">
      <ArtifactMedia
        url={url}
        video
        label={t("ui.runVerdict.bugVideoCaption")}
      />
      <figcaption className="run-verdict-muted">
        {t("ui.runVerdict.bugVideoCaption")}
      </figcaption>
    </figure>
  );
}
