import dynamic from "next/dynamic";

const FlowRoute = dynamic(async () => import("../../../src/next/FlowRoute"), {
  ssr: false,
});

export default function WorkspaceFlowPageRoute() {
  return <FlowRoute />;
}
