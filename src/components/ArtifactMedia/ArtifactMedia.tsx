import { useState } from "react";
import { useArtifactLoad } from "../../artifact-access/artifact-access";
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
  const [broken, setBroken] = useState<string | null>(null);
  const error = failed || broken === url;
  if (error || !source) {
    const state = error
      ? t("ui.runArtifacts.loadFailed")
      : t("ui.runArtifacts.loading");
    return (
      <p className={className} role={error ? "alert" : "status"}>
        {`${label}: ${state}`}
      </p>
    );
  }
  const media = { className, src: source, onError: () => setBroken(url) };
  return video ? (
    <video aria-label={label} controls playsInline {...media} />
  ) : (
    <img alt={label} {...media} />
  );
}
