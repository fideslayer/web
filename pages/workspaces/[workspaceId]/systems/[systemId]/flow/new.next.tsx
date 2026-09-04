import dynamic from "next/dynamic";

const NewSystemFlowRoute = dynamic(
  async () => import("../../../../../../src/next/NewSystemFlowRoute"),
  {
    ssr: false,
  },
);

export default function NewSystemFlowPageRoute() {
  return <NewSystemFlowRoute />;
}
