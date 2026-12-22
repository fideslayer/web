import Link from "next/link";
import type { ReactNode } from "react";
import { useParams } from "next/navigation";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { userFacingAgentEnabled } from "../../agent/agentRuntime";
import { selectSystem } from "../../features/system-navigation/system-navigation-slice";
import { useTranslation } from "../../i18n";
import { useAppDispatch } from "../hooks";
import { NavbarControls } from "../navbar-controls/NavbarControls";
import { APP_PATHS } from "../paths";
import { useAppState } from "../state";
import { CopyPromptGroup, type CopyState } from "./CopyPromptGroup";

import "./AppHeader.css";
import "./AppHeader-layout.css";
import "./AppHeader-controls.css";
import "./AppHeader-copy-preview.css";

export type { CopyState } from "./CopyPromptGroup";

type AppHeaderProperties = {
  activeSystemId?: string | null;
  copyState?: CopyState;
  onCopy?: () => void;
  promptPreview?: ReactNode;
};

// Figma "Header Type=App" (31:1065): the one header of every signed-in page.
// Only the PR gate pages pass onCopy, which adds the Copy agent prompt button.
// promptPreview (Figma A5, 95:1129) shows under the header while the button is hovered or focused.
export function AppHeader({
  activeSystemId,
  copyState = "idle",
  onCopy,
  promptPreview,
}: AppHeaderProperties) {
  const { t } = useTranslation();
  const { decideWorkspaceImport, exportWorkspace, planWorkspaceImport } =
    useAppState();
  const dispatch = useAppDispatch();
  const { isLoading, selectedWorkspaceId, setSelectedWorkspaceId, workspaces } =
    useWorkspaceContext();
  const { systemId } = useParams<Record<string, string>>() ?? {};

  return (
    <header className="app-header">
      <Link
        aria-label={t("ui.enforcementOff.brand")}
        className="app-header-brand"
        href={APP_PATHS.home}
        onClick={() => dispatch(selectSystem(null))}
      >
        <span
          aria-hidden="true"
          className="enforcement-off-icon enforcement-off-icon-logo"
        />
        <span className="enforcement-off-label">
          {t("ui.enforcementOff.brand")}
        </span>
      </Link>
      <span aria-hidden="true" className="app-header-divider" />
      <NavbarControls
        activeSystemId={
          activeSystemId !== undefined
            ? activeSystemId
            : systemId
              ? decodeURIComponent(systemId)
              : null
        }
        decideWorkspaceImport={decideWorkspaceImport}
        exportWorkspace={exportWorkspace}
        planWorkspaceImport={planWorkspaceImport}
        isLoading={isLoading}
        selectedWorkspaceId={selectedWorkspaceId}
        setSelectedSystemId={(id) => dispatch(selectSystem(id))}
        setSelectedWorkspaceId={setSelectedWorkspaceId}
        workspaces={workspaces}
      />
      {onCopy ? (
        <CopyPromptGroup
          copyState={copyState}
          onCopy={onCopy}
          promptPreview={promptPreview}
        />
      ) : null}
      {userFacingAgentEnabled ? (
        <Link
          aria-label={t("ui.enforcementOff.assistant")}
          className="app-header-assistant"
          href={APP_PATHS.assistant}
        >
          <span
            aria-hidden="true"
            className="enforcement-off-icon enforcement-off-icon-wand"
          />
        </Link>
      ) : null}
    </header>
  );
}
