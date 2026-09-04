import dynamic from "next/dynamic";

const SystemReportsRoute = dynamic(
  async () => import("../../../src/next/SystemReportsRoute"),
  {
    ssr: false,
  },
);

export default function SystemReportsPageRoute() {
  return <SystemReportsRoute />;
}
