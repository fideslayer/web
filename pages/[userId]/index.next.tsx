import dynamic from "next/dynamic";

const HomeRoute = dynamic(async () => import("../../src/next/HomeRoute"), {
  ssr: false,
});

export default function WorkspaceHomePageRoute() {
  return <HomeRoute />;
}
