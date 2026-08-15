import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./layout";
import { HomePage } from "./page";
import { userRoutes } from "./[userId]/router";
import { workspaceNameRoutes } from "./[workspaceName]/router";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "*", element: <HomePage /> },
    ],
  },
  ...userRoutes,
  ...workspaceNameRoutes,
]);
