import type { AuthLoginOptions } from "../session/auth-session-types";
import { useEffect, useState } from "react";
import {
  EMAIL_CODE_COOLDOWN_SECONDS,
  EMAIL_CODE_LENGTH,
  sendEmailCode,
  verifyEmailCode,
} from "../email-code";
import { SignInError, isUserCodeMistake } from "../sign-in-error/sign-in-error";
import { reportSignInFailure } from "../diagnostics/auth0-token-diagnostics";
import type { EmailCodeStatus } from "./EmailCodeStatusLine";
import { EmailCodeEntryView } from "./EmailCodeEntryView";

type LoginWithRedirect = (options?: AuthLoginOptions) => Promise<void>;

// The sign-in page renders this after it sends the code.
export function EmailCodeEntry({
  email,
  onUseDifferentEmail,
  loginWithRedirect,
  returnTo,
}: {
  email: string;
  onUseDifferentEmail: () => void;
  loginWithRedirect: LoginWithRedirect;
  returnTo: string;
}) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<EmailCodeStatus>("idle");
  const [cooldownSeconds, setCooldownSeconds] = useState(
    EMAIL_CODE_COOLDOWN_SECONDS,
  );

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setTimeout(() => {
      setCooldownSeconds((seconds) => seconds - 1);
    }, 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [cooldownSeconds]);

  const verify = async (value: string) => {
    setStatus("verifying");
    try {
      // On success the browser leaves this page, so no state is set here.
      await verifyEmailCode({
        email,
        code: value,
        returnTo,
        loginWithRedirect,
      });
    } catch (error) {
      if (!isUserCodeMistake(error)) void reportSignInFailure(error);
      const state = error instanceof SignInError ? error.state : "error";
      // A wrong code stays visible so the user can fix it. Expired and too-many states clear it.
      if (state !== "wrong" && state !== "error") setCode("");
      setStatus(state);
    }
  };

  const resend = async () => {
    setStatus("idle");
    try {
      await sendEmailCode(email);
      setCode("");
      setCooldownSeconds(EMAIL_CODE_COOLDOWN_SECONDS);
      setStatus("sent");
    } catch (error) {
      void reportSignInFailure(error);
      setStatus(error instanceof SignInError ? error.state : "error");
    }
  };

  const handleCodeChange = (next: string) => {
    setCode(next);
    if (next.length === EMAIL_CODE_LENGTH && status !== "verifying") {
      void verify(next);
    }
  };

  return (
    <EmailCodeEntryView
      code={code}
      cooldownSeconds={cooldownSeconds}
      email={email}
      onCodeChange={handleCodeChange}
      onResend={() => {
        void resend();
      }}
      onUseDifferentEmail={onUseDifferentEmail}
      status={status}
    />
  );
}
