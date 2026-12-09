import type { FormEvent } from "react";
import { useRef, useState } from "react";
import type { RedirectLoginOptions } from "@auth0/auth0-react";
import { SpanStatusCode, trace } from "@opentelemetry/api";
import { bestEffort } from "../agent/browser-telemetry";
import { useTranslation } from "../i18n";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
} from "./authConfig";
import { AuthScreen } from "./AuthScreen";
import { SignInFormFields } from "./SignInFormFields";
import { sendMagicLink } from "./magic-link";

type LoginWithRedirect = (options?: RedirectLoginOptions) => Promise<void>;

export function UniversalEmailSignIn({
  loginWithRedirect,
  returnTo = "/",
  initialLinkSent = false,
}: {
  loginWithRedirect: LoginWithRedirect;
  returnTo?: string;
  initialLinkSent?: boolean;
}) {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [linkSent, setLinkSent] = useState(initialLinkSent);
  const formRef = useRef<HTMLFormElement>(null);

  const handleMagicLink = async () => {
    if (!formRef.current?.reportValidity()) return;
    setIsSubmitting(true);
    setStatus(null);
    setLinkSent(false);
    try {
      await sendMagicLink(email.trim(), returnTo, loginWithRedirect);
      setStatus(t("app.auth.magicLink.sent"));
      setLinkSent(true);
    } catch (error) {
      console.error("Magic link send failed", error);
      bestEffort(() => {
        const span = trace
          .getTracer("fideslayer-web")
          .startSpan("auth.magic_link.failed");
        span.recordException(error instanceof Error ? error : String(error));
        span.setStatus({ code: SpanStatusCode.ERROR });
        span.end();
      });
      setStatus(
        error instanceof Error ? error.message : t("app.auth.error.title"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus(null);
    setLinkSent(false);
    try {
      await loginWithRedirect({
        appState: { returnTo },
        authorizationParams: {
          audience: auth0Config?.audience,
          connection: "email",
          login_hint: email.trim(),
          redirect_uri: auth0RedirectUri,
          scope: auth0AuthorizationScope,
        },
      });
    } catch (error) {
      console.error("Auth0 login redirect failed", error);
      bestEffort(() => {
        const span = trace
          .getTracer("fideslayer-web")
          .startSpan("auth.login.failed");
        span.recordException(error instanceof Error ? error : String(error));
        span.setStatus({ code: SpanStatusCode.ERROR });
        span.end();
      });
      setStatus(
        error instanceof Error ? error.message : t("app.auth.error.title"),
      );
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreen
      title={t("app.auth.signIn.title")}
      detail={t("app.auth.signIn.detail")}
    >
      <SignInFormFields
        t={t}
        email={email}
        onEmailChange={setEmail}
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
        onMagicLink={() => {
          void handleMagicLink();
        }}
        isSubmitting={isSubmitting}
        status={status}
        linkSent={linkSent}
        formRef={formRef}
      />
    </AuthScreen>
  );
}
