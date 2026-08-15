import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/start-migration")({
  component: StartMigrationPage,
});

const migrationMessage = "TanStack Start migration route";

function StartMigrationPage() {
  return <main>{migrationMessage}</main>;
}
