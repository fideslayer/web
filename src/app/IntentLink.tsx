import { Link, type LinkProps } from "react-router-dom";
import {
  NAVIGATION,
  type NavigationIntent,
  type NavigationParameters,
} from "./navigation";

type IntentLinkProps<Intent extends NavigationIntent> = Omit<
  LinkProps,
  "to"
> & {
  intent: Intent;
  parameters: NavigationParameters[Intent];
};

export function IntentLink<Intent extends NavigationIntent>({
  intent,
  parameters,
  ...linkProps
}: IntentLinkProps<Intent>) {
  const definition = NAVIGATION[intent] as {
    href: (...arguments_: NavigationParameters[Intent]) => string;
  };

  return (
    <Link
      {...linkProps}
      data-navigation-intent={intent}
      to={definition.href(...parameters)}
    />
  );
}
