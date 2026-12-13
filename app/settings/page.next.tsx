import { notFound } from "next/navigation";

// Keeps bare /settings a 404; without this route it matches app/[workspaceName] with slug "settings".
export default function SettingsWithoutWorkspacePage() {
  notFound();
}
