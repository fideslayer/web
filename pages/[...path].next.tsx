import dynamic from "next/dynamic";

const LegacyApp = dynamic(async () => import("../src/next/LegacyApp"), {
  ssr: false,
});

export default function LegacyAppRoute() {
  return <LegacyApp />;
}
