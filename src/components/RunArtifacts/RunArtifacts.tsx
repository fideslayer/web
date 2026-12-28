import { ArtifactLink } from "../ArtifactLink/ArtifactLink";
import { ArtifactMedia } from "../ArtifactMedia/ArtifactMedia";
import { ArtifactFailureNote } from "../ArtifactMedia/ArtifactFailureNote";
import type { ArtifactList } from "./artifact-rows";
import { useRunArtifactsText } from "./run-artifacts.translation";
import "./run-artifacts.css";

/**
 * The files of a Run or flow, each with its title and step: images inline, video in a player,
 * every file openable, and planned files that are not there marked as missing.
 * @param props the rows, and whether more are loading or did not load
 * @returns the list
 */
export function RunArtifacts({ rows, pending, failed }: ArtifactList) {
  const t = useRunArtifactsText();
  return (
    <>
      {pending ? <p role="status">{t("ui.runArtifacts.listLoading")}</p> : null}
      {failed ? (
        <>
          <p role="alert">{t("ui.runArtifacts.listFailed")}</p>
          <ArtifactFailureNote failure={failed} />
        </>
      ) : null}
      {rows.length > 0 ? (
        <ul className="run-artifacts">
          {rows.map(({ key, title, stepKey, artifact }) => {
            const url = artifact?.url;
            const type = artifact?.content_type ?? "";
            return (
              <li key={key}>
                <p>
                  <b>{title}</b>
                  {stepKey ? (
                    <small>{t("ui.runArtifacts.step", stepKey)}</small>
                  ) : null}
                </p>
                {/* shortcut: each shown image and video loads its whole file, the registry has no Range support; load on demand when reports hold many large videos. */}
                {url && /^(image|video)\//.test(type) ? (
                  <ArtifactMedia
                    url={url}
                    video={type.startsWith("video/")}
                    label={title}
                  />
                ) : null}
                {url ? (
                  <ArtifactLink url={url} target="_blank" rel="noreferrer">
                    {t("ui.runArtifacts.open")}
                    <span className="run-artifacts-sr-only">
                      {` ${title} (${t("ui.runArtifacts.newTab")})`}
                    </span>
                  </ArtifactLink>
                ) : (
                  <strong className="run-artifacts-missing">
                    {t("ui.runArtifacts.missing")}
                  </strong>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </>
  );
}
