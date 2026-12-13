import { useTranslation } from "../../i18n";
import { type ActorVia, formatActorName } from "./formatActorName";

interface ActorNameProps {
  name: string | null | undefined;
  via: ActorVia | null | undefined;
}

/** Shows who started or reviewed something. Renders nothing when no name is known. */
export function ActorName({ name, via }: ActorNameProps) {
  const { t } = useTranslation();
  const text = formatActorName(name, via, t("ui.review.viaAgent"));
  return text ? <span className="actor-name">{text}</span> : null;
}
