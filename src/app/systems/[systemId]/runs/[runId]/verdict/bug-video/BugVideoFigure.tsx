import { useArtifactSource } from "../../../../../../../artifact-access/artifact-access";
import { useRunVerdictText } from "../run-verdict-state";

// Videos cannot send the scoped token, so the registry artifact loads as a blob.
export function BugVideoFigure({ src }: { src: string }) {
  const t = useRunVerdictText();
  return (
    <figure className="run-verdict-video">
      <BugVideo src={src} />
      <figcaption className="run-verdict-muted">
        {t("ui.runVerdict.bugVideoCaption")}
      </figcaption>
    </figure>
  );
}

function BugVideo({ src }: { src: string }) {
  const source = useArtifactSource(src);
  return source ? <video controls preload="metadata" src={source} /> : null;
}
