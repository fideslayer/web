import { useState } from "react";
import type { AnchorHTMLAttributes, KeyboardEvent, MouseEvent } from "react";
import {
  isRegistryArtifact,
  openArtifact,
  type ArtifactFailure,
} from "../../artifact-access/artifact-access";
import { ArtifactFailureNote } from "../ArtifactMedia/ArtifactFailureNote";

type Props = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "onClick"
> & {
  url: string;
};

// Recorded artifacts never get an href: the registry needs the scoped token, which a plain link
// cannot send. They open through openArtifact, and a failed open shows its cause here.
// Other URLs stay ordinary links.
export function ArtifactLink({ url, ...rest }: Props) {
  const [failed, setFailed] = useState<ArtifactFailure | null>(null);
  if (!isRegistryArtifact(url)) {
    return <a href={url} {...rest} />;
  }
  const open = (
    event: MouseEvent<HTMLAnchorElement> | KeyboardEvent<HTMLAnchorElement>,
  ) => {
    event.preventDefault();
    setFailed(null);
    openArtifact(url).then(setFailed);
  };
  return (
    <>
      <a
        role="button"
        tabIndex={0}
        {...rest}
        onClick={open}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") open(event);
        }}
      />
      {failed && <ArtifactFailureNote failure={failed} />}
    </>
  );
}
