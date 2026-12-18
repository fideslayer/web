import { Drawer, Modal } from "@mantine/core";
import type {
  AgentSummarySpan,
  ArtifactReference,
} from "../../../../../../../../apiTypes";
import { useRunReportText } from "../../i18n/run-report.translation";
import { dialogTitle } from "../segments/evidence-describe";
import { EvidenceBody } from "./EvidenceBody";
import { useNarrowScreen } from "./use-narrow-screen";
import "./evidence-dialog.css";
import "./evidence-sheet.css";

export type EvidenceDialogProps = {
  opened: boolean;
  onClose: () => void;
  span: AgentSummarySpan;
  /** True when the span belongs to a failed flow. */
  failed: boolean;
  flowName: string | null;
  systemId: string;
  runId: string;
  manifest: readonly ArtifactReference[];
  logs: readonly string[];
};

/**
 * Shows the evidence behind one summary phrase: a dialog on wide screens, a bottom sheet on narrow ones.
 * Both are Mantine dialogs: they trap focus, close on Escape and return focus to the phrase.
 * @param props the phrase, its flow and the Run evidence
 * @returns the evidence dialog or sheet
 */
export function EvidenceDialog(props: EvidenceDialogProps) {
  const { opened, onClose, failed, flowName } = props;
  const t = useRunReportText();
  const narrow = useNarrowScreen();
  const frame = {
    opened,
    onClose,
    radius: 0,
    classNames: { title: "evidence-dialog-kicker", content: "evidence-frame" },
    title: dialogTitle(t, flowName, failed),
    withCloseButton: false,
  };
  return narrow ? (
    <Drawer
      {...frame}
      classNames={{
        ...frame.classNames,
        content: "evidence-frame evidence-sheet",
        inner: "evidence-sheet-inner",
      }}
      position="bottom"
      size="auto"
    >
      <EvidenceBody {...props} />
    </Drawer>
  ) : (
    <Modal {...frame} centered size={880}>
      <EvidenceBody {...props} />
    </Modal>
  );
}
