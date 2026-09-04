import dynamic from "next/dynamic";

const SystemRunHistoryRoute = dynamic(
  async () => import("../../../../../../src/next/SystemRunHistoryRoute"),
  {
    ssr: false,
  },
);

export default function WorkspaceSystemRunHistoryPageRoute() {
  return <SystemRunHistoryRoute />;
}
