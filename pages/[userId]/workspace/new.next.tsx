import dynamic from "next/dynamic";

const NewWorkspaceRoute = dynamic(
  async () => import("../../../src/next/NewWorkspaceRoute"),
  {
    ssr: false,
  },
);

export default function NewWorkspacePageRoute() {
  return <NewWorkspaceRoute />;
}
