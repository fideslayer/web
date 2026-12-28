import type { AnchorHTMLAttributes, KeyboardEvent, MouseEvent } from "react";
import {
  isRegistryArtifact,
  openArtifact,
} from "../../artifact-access/artifact-access";

type Props = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "onClick"
> & {
  url: string;
};

// Recorded artifacts never get an href: the registry needs the scoped token, which a plain link
// cannot send. They open through openArtifact. Other URLs stay ordinary links.
export function ArtifactLink({ url, ...rest }: Props) {
  if (!isRegistryArtifact(url)) {
    return <a href={url} {...rest} />;
  }
  const open = (
    event: MouseEvent<HTMLAnchorElement> | KeyboardEvent<HTMLAnchorElement>,
  ) => {
    event.preventDefault();
    openArtifact(url);
  };
  return (
    <a
      role="button"
      tabIndex={0}
      {...rest}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") open(event);
      }}
    />
  );
}
