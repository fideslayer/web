import Link from "next/link";
import { useParams } from "next/navigation";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { selectSystem } from "../../../../features/system-navigation/system-navigation-slice";
import { useTranslation } from "../../../../i18n";
import { useAppDispatch } from "../../../hooks";
import { NavbarControls } from "../../../NavbarControls";
import { APP_PATHS } from "../../../paths";
import { useAppState } from "../../../state";

import "./enforcement-off-masthead.css";
import "./enforcement-off-masthead-controls.css";

export type CopyState = "idle" | "copied" | "failed";

type EnforcementOffMastheadProperties = {
  copyState: CopyState;
  onCopy: () => void;
};

// Figma "Header Type=App" (31:1065): the one header of the PR gate pages, which render without the app shell.
export function EnforcementOffMasthead({
  copyState,
  onCopy,
}: EnforcementOffMastheadProperties) {
  const { t } = useTranslation();
  const { decideWorkspaceImport, exportWorkspace, planWorkspaceImport } =
    useAppState();
  const dispatch = useAppDispatch();
  const { isLoading, selectedWorkspaceId, setSelectedWorkspaceId, workspaces } =
    useWorkspaceContext();
  const { systemId } = useParams<Record<string, string>>() ?? {};

  return (
    <header className="enforcement-off-masthead">
      <Link
        aria-label={t("ui.enforcementOff.brand")}
        className="enforcement-off-brand"
        href={APP_PATHS.home}
      >
        <span
          aria-hidden="true"
          className="enforcement-off-icon enforcement-off-icon-logo"
        />
        <span className="enforcement-off-label">
          {t("ui.enforcementOff.brand")}
        </span>
      </Link>
      <span aria-hidden="true" className="enforcement-off-divider" />
      <NavbarControls
        activeSystemId={systemId ? decodeURIComponent(systemId) : null}
        decideWorkspaceImport={decideWorkspaceImport}
        exportWorkspace={exportWorkspace}
        planWorkspaceImport={planWorkspaceImport}
        isLoading={isLoading}
        selectedWorkspaceId={selectedWorkspaceId}
        setSelectedSystemId={(id) => dispatch(selectSystem(id))}
        setSelectedWorkspaceId={setSelectedWorkspaceId}
        workspaces={workspaces}
      />
      <div className="enforcement-off-copy-group">
        <span aria-live="polite" className="enforcement-off-copy-status">
          {copyState === "copied"
            ? t("ui.enforcementOff.copied")
            : copyState === "failed"
              ? t("ui.enforcementOff.copyFailed")
              : ""}
        </span>
        <button
          aria-label={t("ui.enforcementOff.copyPrompt")}
          className="enforcement-off-copy"
          onClick={onCopy}
          type="button"
        >
          <span
            aria-hidden="true"
            className="enforcement-off-icon enforcement-off-icon-copy"
          />
          <span className="enforcement-off-label">
            {t("ui.enforcementOff.copyPrompt")}
          </span>
        </button>
      </div>
      <Link
        aria-label={t("ui.enforcementOff.assistant")}
        className="enforcement-off-assistant"
        href={APP_PATHS.assistant}
      >
        <span
          aria-hidden="true"
          className="enforcement-off-icon enforcement-off-icon-wand"
        />
      </Link>
    </header>
  );
}
