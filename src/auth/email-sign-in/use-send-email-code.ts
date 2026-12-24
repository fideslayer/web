import { useState, type RefObject } from "react";
import type { RedirectLoginOptions } from "@auth0/auth0-react";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
  isDefaultAuth0Domain,
} from "../config/authConfig";
import { captureSignInEvent } from "../sign-in-state/sign-in-events";
import { reportSignInFailure } from "../diagnostics/sign-in-failure/report-sign-in-failure";

type LoginWithRedirect = (options?: RedirectLoginOptions) => Promise<void>;

// "Email me a code". Sends the code, or starts the hosted email login on the default Auth0 domain.
export function useSendEmailCode({
  address,
  codeErrorText,
  formRef,
  loginWithRedirect,
  onCodeSent,
  returnTo,
}: {
  address: string;
  codeErrorText: string;
  formRef: RefObject<HTMLFormElement>;
  loginWithRedirect: LoginWithRedirect;
  onCodeSent: (email: string) => void;
  returnTo: string;
}) {
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);

  const sendCode = async () => {
    if (!formRef.current?.reportValidity()) return;
    captureSignInEvent("sign_in_started");
    setCodeBusy(true);
    setCodeError(null);
    try {
      if (auth0Config && isDefaultAuth0Domain(auth0Config.domain)) {
        await loginWithRedirect({
          appState: { returnTo },
          authorizationParams: {
            audience: auth0Config.audience,
            connection: "email",
            login_hint: address,
            redirect_uri: auth0RedirectUri,
            scope: auth0AuthorizationScope,
          },
        });
        return;
      }
      const { sendEmailCode } = await import("../email-code");
      await sendEmailCode(address);
      onCodeSent(address);
    } catch (error) {
      void reportSignInFailure(error);
      setCodeError(codeErrorText);
    } finally {
      setCodeBusy(false);
    }
  };

  return { codeBusy, codeError, sendCode };
}
