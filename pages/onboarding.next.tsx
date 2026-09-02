import dynamic from "next/dynamic";

const OnboardingRoute = dynamic(
  async () => import("../src/next/OnboardingRoute"),
  {
    ssr: false,
  },
);

export default function OnboardingPageRoute() {
  return <OnboardingRoute />;
}
