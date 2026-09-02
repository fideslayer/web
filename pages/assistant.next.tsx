import dynamic from "next/dynamic";

const AssistantRoute = dynamic(
  async () => import("../src/next/AssistantRoute"),
  {
    ssr: false,
  },
);

export default function AssistantPage() {
  return <AssistantRoute />;
}
