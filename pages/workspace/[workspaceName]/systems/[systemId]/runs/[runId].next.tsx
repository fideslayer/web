import dynamic from "next/dynamic";

const SystemRunDetailRoute = dynamic(
  async () => import("../../../../../../src/next/SystemRunDetailRoute"),
  {
    ssr: false,
  },
);

export default function WorkspaceSystemRunDetailPageRoute() {
  return <SystemRunDetailRoute />;
}
