import dynamic from "next/dynamic";

const NewReportRoute = dynamic(
  async () => import("../../src/next/NewReportRoute"),
  {
    ssr: false,
  },
);

export default function NewReportPageRoute() {
  return <NewReportRoute />;
}
