import { expect, waitFor } from "storybook/test";
import type { ArtifactRow } from "../../components/RunArtifacts/artifact-rows";
import { CLIP, SHOT } from "./mediaFixtures";

function row(
  title: string,
  stepKey: string,
  contentType: string,
  url: string | null,
): ArtifactRow {
  return {
    key: title,
    title,
    stepKey,
    artifact: url
      ? {
          artifact_id: title,
          cited_by: [],
          content_type: contentType,
          kind: "screenshot",
          label: title,
          object_key: null,
          purpose: "review",
          reason: null,
          requirement: "optional",
          retention_status: "retained",
          status: "ready",
          url,
        }
      : null,
  };
}

export const demoRows: ArtifactRow[] = [
  row("Build log", "build", "text/plain", null),
  row("Checkout recording", "pay", "video/webm", CLIP),
  row("Payment form", "pay", "image/png", SHOT),
  row("Test summary", "pay", "application/json", "data:application/json,{}"),
];

/** Plays the clip for a moment, so a capture shows a frame of a running video. */
export async function playClip({
  canvasElement,
}: {
  canvasElement: HTMLElement;
}) {
  const video = await waitFor(() => {
    const found =
      canvasElement.ownerDocument.querySelector<HTMLVideoElement>("video[src]");
    expect(found).not.toBeNull();
    return found!;
  });
  video.muted = true;
  await video.play();
  await waitFor(() => expect(video.currentTime).toBeGreaterThan(1.1), {
    timeout: 5000,
  });
  video.pause();
}
