import dynamic from "next/dynamic";

const SystemSettingsRoute = dynamic(
  async () => import("../../../src/next/SystemSettingsRoute"),
  {
    ssr: false,
  },
);

export default function SystemSettingsPageRoute() {
  return <SystemSettingsRoute />;
}
