/* eslint-disable i18next/no-literal-string */
import type { ClipboardEvent, KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { logAuth0Error } from "./passwordlessUi";
import { PasswordlessSignInForm } from "./PasswordlessSignInForm";
import { usePasswordlessAuth } from "./usePasswordlessAuth";
import { clearPendingPasswordlessState, readPendingPasswordlessState, savePendingPasswordlessState } from "./passwordlessState";
import { savePasswordlessSession, type PasswordlessSession } from "./passwordlessSession";

const EMAIL_PATH = "/auth/email";
const VERIFY_PATH = "/auth/verify";

function navigateAuth(path: string) {
  window.history.pushState({}, document.title, path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function PasswordlessSignIn({ onAuthenticated }: { onAuthenticated: (session: PasswordlessSession) => void }) {
  const pendingState = readPendingPasswordlessState();
  const [email, setEmail] = useState(() => pendingState?.email ?? "");
  const [codeSent, setCodeSent] = useState(() => pendingState?.codeSent ?? false);
  const [isVerifyPage, setIsVerifyPage] = useState(() => window.location.pathname === VERIFY_PATH);
  const [code, setCode] = useState("");
  const codeInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const { setStatus, status, webAuth } = usePasswordlessAuth(onAuthenticated);

  useEffect(() => {
    if (window.location.hash.includes("access_token")) return;
    if (window.location.pathname !== EMAIL_PATH && window.location.pathname !== VERIFY_PATH) {
      window.history.replaceState({}, document.title, EMAIL_PATH);
      setIsVerifyPage(false);
      return;
    }
    if (isVerifyPage && !codeSent) {
      window.history.replaceState({}, document.title, EMAIL_PATH);
      setIsVerifyPage(false);
      return;
    }
    if (!isVerifyPage && codeSent) {
      window.history.replaceState({}, document.title, VERIFY_PATH);
      setIsVerifyPage(true);
    }
  }, [codeSent, isVerifyPage]);

  useEffect(() => {
    if (!email || !codeSent) return;
    savePendingPasswordlessState({ email, codeSent });
  }, [codeSent, email]);

  useEffect(() => {
    if (isVerifyPage) codeInputRefs.current[0]?.focus();
  }, [isVerifyPage]);

  useEffect(() => {
    const handlePopState = () => setIsVerifyPage(window.location.pathname === VERIFY_PATH);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const completeAuthentication = (session: PasswordlessSession) => {
    savePasswordlessSession(session);
    clearPendingPasswordlessState();
    onAuthenticated(session);
    window.location.replace("/");
  };

  const sendCode = () => {
    if (!webAuth) {
      setStatus("The sign-in form is still loading. Please try again in a moment.");
      return;
    }
    setStatus(null);
    webAuth.passwordlessStart(
      { connection: "email", email, send: "code" },
      (error) => {
        if (error) {
          logAuth0Error("start failed", error);
          setStatus(error.description ?? "We couldn’t send the code. Please try again.");
          return;
        }
        savePendingPasswordlessState({ email, codeSent: true });
        setCodeSent(true);
        navigateAuth(VERIFY_PATH);
        setStatus("A new code is on its way.");
      },
    );
  };

  const verifyCode = () => {
    if (!webAuth) {
      setStatus("The sign-in form is still loading. Please try again in a moment.");
      return;
    }
    if (code.length !== 6) {
      setStatus("Enter the six-digit code from your email.");
      codeInputRefs.current[code.length]?.focus();
      return;
    }
    setStatus(null);
    webAuth.passwordlessLogin(
      { connection: "email", email, verificationCode: code },
      (error, result) => {
        if (error) {
          logAuth0Error("verify failed", error);
          setStatus(error.description ?? "The code was rejected. Please request a new one.");
          return;
        }
        if (!result?.accessToken) {
          setStatus("Auth0 returned no access token. Please request a new code.");
          return;
        }
        completeAuthentication({
          accessToken: result.accessToken,
          email: result.idTokenPayload?.email,
          name: result.idTokenPayload?.name,
          expiresAt: typeof result.expiresIn === "number" ? Date.now() + result.expiresIn * 1000 : undefined,
        });
      },
    );
  };

  const useDifferentEmail = () => {
    clearPendingPasswordlessState();
    setEmail("");
    setCode("");
    setCodeSent(false);
    setStatus(null);
    navigateAuth(EMAIL_PATH);
  };

  const updateCodeAt = (index: number, value: string) => {
    const digits = value.replace(/\D/g, "");
    if (!digits) {
      setCode((current) => current.slice(0, index) + current.slice(index + 1));
      return;
    }
    const nextCode = code.split("");
    digits.slice(0, 6 - index).split("").forEach((digit, offset) => {
      nextCode[index + offset] = digit;
    });
    setCode(nextCode.join("").slice(0, 6));
    codeInputRefs.current[Math.min(index + digits.length, 5)]?.focus();
  };

  const handleCodePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pastedCode = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedCode) return;
    setCode(pastedCode);
    codeInputRefs.current[Math.min(pastedCode.length, 5)]?.focus();
  };

  const handleCodeKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      event.preventDefault();
      setCode((current) => current.slice(0, index - 1) + current.slice(index));
      codeInputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      codeInputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5) {
      event.preventDefault();
      codeInputRefs.current[index + 1]?.focus();
    }
  };

  return (
    <PasswordlessSignInForm
      code={code}
      codeInputRefs={codeInputRefs}
      email={email}
      isVerifyPage={isVerifyPage}
      onCodeChange={updateCodeAt}
      onCodePaste={handleCodePaste}
      onCodeKeyDown={handleCodeKeyDown}
      onDifferentEmail={useDifferentEmail}
      onEmailChange={setEmail}
      onResend={sendCode}
      onSubmit={(event) => {
        event.preventDefault();
        if (isVerifyPage) verifyCode();
        else sendCode();
      }}
      status={status}
    />
  );
}
