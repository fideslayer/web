import { lazy, Suspense } from "react";
import { RouterProvider } from "react-router-dom";
import { setAccessTokenProvider } from "./api";
import { router } from "./app/router";
import "./auth/authConfig";
import { AuthScreen } from "./auth/AuthScreen";

const AuthenticatedAppShell = lazy(() => import("./auth/AuthenticatedAppShell"));

export default function App() {
  if (import.meta.env.VITE_DEV_AUTH_BYPASS === "true") {
    setAccessTokenProvider(null);
    return <RouterProvider router={router} />;
  }

  return (
    <Suspense fallback={<AuthScreen title="Checking your session" detail="Preparing secure access to FidesLayer." />}>
      <AuthenticatedAppShell />
    </Suspense>
  );
}
