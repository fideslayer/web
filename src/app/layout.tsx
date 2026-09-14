import { Outlet } from "react-router-dom";
import { AuthenticatedLayout } from "./AuthenticatedLayout";

export function AppLayout() {
  return (
    <AuthenticatedLayout>
      <Outlet />
    </AuthenticatedLayout>
  );
}
