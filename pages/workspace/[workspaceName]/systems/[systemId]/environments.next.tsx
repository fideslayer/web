import dynamic from "next/dynamic";

const SystemEnvironmentsRoute = dynamic(
  async () => import("../../../../../src/next/SystemEnvironmentsRoute"),
  {
    ssr: false,
  },
);

export default function WorkspaceSystemEnvironmentsPageRoute() {
  return <SystemEnvironmentsRoute />;
}
