import dynamic from "next/dynamic";

const SettingsRoute = dynamic(async () => import("../src/next/SettingsRoute"), {
  ssr: false,
});

export default function SettingsPageRoute() {
  return <SettingsRoute />;
}
