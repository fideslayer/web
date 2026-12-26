import { useArtifactSource } from "../../artifact-access/artifact-access";
import { ArtifactLink } from "../ArtifactLink/ArtifactLink";
import type { ArtifactRow } from "./artifact-rows";
import { useRunArtifactsText } from "./run-artifacts.translation";
import "./run-artifacts.css";

// shortcut: each shown image and video loads its whole file, the registry has no Range support; load on demand when reports hold many large videos.
function Media({
  url,
  type,
  title,
}: {
  url: string;
  type: string;
  title: string;
}) {
  const source = useArtifactSource(url) ?? undefined;
  return type.startsWith("video/") ? (
    <video aria-label={title} controls playsInline src={source} />
  ) : (
    <img alt={title} src={source} />
  );
}

/**
 * The files of a Run or flow, each with its title and step: images inline, video in a player,
 * every file openable, and planned files that are not there marked as missing.
 * @param props the rows
 * @returns the list
 */
export function RunArtifacts({ rows }: { rows: readonly ArtifactRow[] }) {
  const t = useRunArtifactsText();
  if (rows.length === 0) return null;
  return (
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
            {url && /^(image|video)\//.test(type) ? (
              <Media url={url} type={type} title={title} />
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
  );
}
