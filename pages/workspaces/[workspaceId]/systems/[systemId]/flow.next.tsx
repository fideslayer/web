import dynamic from "next/dynamic";

const SystemFlowRoute = dynamic(
  async () => import("../../../../../src/next/SystemFlowRoute"),
  {
    ssr: false,
  },
);

export default function SystemFlowPageRoute() {
  return <SystemFlowRoute />;
}
