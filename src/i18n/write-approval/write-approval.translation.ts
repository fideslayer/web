// cspell:disable

export const WRITE_APPROVAL_TRANSLATIONS = {
  en: {
    "agent.approval.batchCompatibility":
      "This saved batch cannot mix approval and cancellation. Nothing has been submitted. Change your choices, approve all actions, or cancel the whole batch. Existing Always approve choices are kept when approving all.",
    "agent.approval.approveAll": "Approve all actions",
    "agent.approval.cancelAll": "Cancel whole batch",
    "agent.approval.title": "Review proposed changes",
    "agent.approval.scope":
      "Always approve allows this same command type in this conversation only. You can revoke it from conversation permissions.",
    "agent.approval.once": "Approve",
    "agent.approval.always": "Always approve",
    "agent.approval.cancel": "Cancel",
    "agent.approval.pending": "Submitting decisions…",
    "agent.approval.reviewAll":
      "Choose for every action. Changes are submitted only after all actions are reviewed.",
    "agent.approval.error":
      "The response could not be confirmed. Restore the conversation to check server state before deciding again.",
    "agent.approval.restore": "Restore conversation",
    "agent.approval.loadingGrants": "Loading conversation permissions…",
    "agent.approval.grantsError":
      "Could not confirm conversation permissions. Try again.",
    "agent.approval.retry": "Retry",
    "agent.approval.grants": "Always-approved commands in this conversation",
    "agent.approval.noGrants": "None",
    "agent.approval.revoke": "Revoke all approvals",
  },
} as const;
