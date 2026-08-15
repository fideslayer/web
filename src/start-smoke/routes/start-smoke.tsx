import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/start-smoke")({
  component: StartSmokePage,
});

const smokeMessage = "TanStack Start smoke route";

function StartSmokePage() {
  return <main>{smokeMessage}</main>;
}
