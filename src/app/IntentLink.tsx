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
  return (
    <Link
      {...linkProps}
      data-navigation-intent={intent}
      to={Reflect.apply(NAVIGATION[intent].href, undefined, parameters)}
    />
  );
}
