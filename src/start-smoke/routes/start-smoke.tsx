import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/start-smoke")({
  component: StartSmokePage,
});

function StartSmokePage() {
  return <main />;
}
