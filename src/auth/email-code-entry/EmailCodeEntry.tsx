import type { AuthLoginOptions } from "../session/auth-session-types";
import { useEffect, useState } from "react";
import {
  EMAIL_CODE_COOLDOWN_SECONDS,
  EMAIL_CODE_LENGTH,
  EmailCodeError,
  sendEmailCode,
  verifyEmailCode,
} from "../email-code";
import { reportSignInFailure } from "../diagnostics/sign-in-failure/report-sign-in-failure";
import type { EmailCodeStatus } from "./EmailCodeStatusLine";
import { EmailCodeEntryView } from "./EmailCodeEntryView";

type LoginWithRedirect = (options?: AuthLoginOptions) => Promise<void>;

// A plain wrong or expired code is the user's mistake, not a failed sign-in.
function isUserCodeMistake(error: unknown) {
  if (!(error instanceof EmailCodeError)) return false;
  return (
    error.state === "expired" ||
    (error.state === "wrong" &&
      (error.statusCode === 401 || error.statusCode === 403))
  );
}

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
      const state = error instanceof EmailCodeError ? error.state : "error";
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
      setStatus(error instanceof EmailCodeError ? error.state : "error");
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
