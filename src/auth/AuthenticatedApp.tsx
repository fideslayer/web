import { RouterProvider } from "react-router-dom";
import { router } from "../app/router";
import { AuthenticatedRoute } from "./AuthenticatedRoute";

export { AuthenticatedRoute } from "./AuthenticatedRoute";

export function AuthenticatedApp() {
  return (
    <AuthenticatedRoute>
      <RouterProvider router={router} />
    </AuthenticatedRoute>
  );
}
