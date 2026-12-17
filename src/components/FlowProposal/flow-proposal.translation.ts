// cspell:disable
import { useTranslation } from "../../i18n";
import { FLOW_PROPOSAL_LOCALES } from "./flow-proposal.translation.locales";

const EN = {
  "ui.flowProposal.uncovered": "Not checked: no flow covers this area",
  "ui.flowProposal.proposedFlow": "Proposed flow",
  "ui.flowProposal.evidence": "Evidence required",
  "ui.flowProposal.accept": "Add flow",
  "ui.flowProposal.markNotApplicable": "Mark not applicable",
  "ui.flowProposal.stateProposed": "Proposed",
  "ui.flowProposal.stateAccepting": "Adding flow",
  "ui.flowProposal.stateAccepted": "Flow added",
  "ui.flowProposal.stateNotApplicable": "Not applicable",
  "ui.flowProposal.error": "The flow could not be saved. Try again.",
  "ui.flowProposal.reasonLabel": "Why does no check apply to this area?",
  "ui.flowProposal.reasonRequired": "A reason is required.",
  "ui.flowProposal.saveNotApplicable": "Save not applicable",
  "ui.flowProposal.cancel": "Cancel",
  "ui.flowProposal.kind.screenshot": "Screenshot",
  "ui.flowProposal.kind.build_log": "Build log",
  "ui.flowProposal.kind.test_summary": "Test summary",
  "ui.flowProposal.kind.text": "Text note",
};

export type FlowProposalTextKey = keyof typeof EN;

const DICTIONARIES: Record<string, Record<string, string>> = {
  en: EN,
  ...FLOW_PROPOSAL_LOCALES,
};

export function useFlowProposalText() {
  const { locale } = useTranslation();
  const dictionary = DICTIONARIES[locale] ?? EN;
  return (key: FlowProposalTextKey): string => dictionary[key] ?? EN[key];
}
