import dynamic from "next/dynamic";

const SystemFlowsRoute = dynamic(
  async () => import("../../../src/next/SystemFlowsRoute"),
  {
    ssr: false,
  },
);

export default function SystemFlowsPageRoute() {
  return <SystemFlowsRoute />;
}
