import dynamic from "next/dynamic";

const ReportDetailRoute = dynamic(
  async () => import("../../src/next/ReportDetailRoute"),
  {
    ssr: false,
  },
);

export default function ReportDetailPageRoute() {
  return <ReportDetailRoute />;
}
