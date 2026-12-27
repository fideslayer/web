import { useState } from "react";
import {
  logArtifactFailure,
  useArtifactLoad,
  type ArtifactFailure,
} from "../../artifact-access/artifact-access";
import { newTraceCode } from "../../registry/trace-code";
import { ArtifactFailureNote } from "../RunArtifacts/ArtifactFailureNote";
import { useRunArtifactsText } from "../RunArtifacts/run-artifacts.translation";

type Props = {
  url: string;
  video: boolean;
  label: string;
  className?: string;
};

/**
 * An inline image or video player of an artifact. It says so while the file loads and when it
 * does not load, so no player is ever left empty.
 * @param props the file
 * @returns the media, or the state text
 */
export function ArtifactMedia({ url, video, label, className }: Props) {
  const t = useRunArtifactsText();
  const { source, failed } = useArtifactLoad(url);
  // The bytes can arrive and still not decode.
  const [broken, setBroken] = useState<{
    url: string;
    failure: ArtifactFailure;
  } | null>(null);
  const failure = failed ?? (broken?.url === url ? broken.failure : null);
  if (failure) {
    return (
      <>
        <p className={className} role="alert">
          {`${label}: ${t("ui.runArtifacts.loadFailed")}`}
        </p>
        <ArtifactFailureNote failure={failure} />
      </>
    );
  }
  if (!source) {
    return (
      <p className={className} role="status">
        {`${label}: ${t("ui.runArtifacts.loading")}`}
      </p>
    );
  }
  const media = {
    className,
    src: source,
    onError: () => {
      const failure = { reason: "broken" as const, traceCode: newTraceCode() };
      logArtifactFailure(failure);
      setBroken({ url, failure });
    },
  };
  return video ? (
    <video aria-label={label} controls playsInline {...media} />
  ) : (
    <img alt={label} {...media} />
  );
}
