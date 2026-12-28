// cspell:disable
import { WRITE_APPROVAL_TRANSLATIONS } from "../write-approval/write-approval.translation";

export const AGENT_TRANSLATIONS = {
  en: {
    ...WRITE_APPROVAL_TRANSLATIONS.en,
    "agent.composer.send": "Send message",
    "agent.composer.stop": "Stop response",
    "agent.newThread.label": "New thread",
    "agent.newThread.hint":
      "Start a separate conversation after the current response finishes.",
    "agent.productResults.aria": "Agent action results",
    "agent.productResults.heading": "Open in workspace",
    "agent.productResults.system": "System",
    "agent.productResults.run": "Run",
    "agent.productResults.evidence": "Evidence",
    "agent.recovery.connecting.action": "Reconnecting assistant…",
    "agent.recovery.connecting.detail":
      "FidesLayer is checking the assistant connection. Your workspace remains available.",
    "agent.recovery.connecting.title": "Reconnecting assistant",
    "agent.recovery.consent.detail":
      "The assistant needs permission before it can help. Reconnect to continue.",
    "agent.recovery.consent.title": "Assistant permission needed",
    "agent.recovery.network.detail":
      "FidesLayer could not reach the assistant. Check your connection, then try again.",
    "agent.recovery.network.title": "Assistant connection interrupted",
    "agent.recovery.reconnect": "Reconnect assistant",
    "agent.recovery.session.detail":
      "Your assistant session needs to be refreshed. Reconnect to continue.",
    "agent.recovery.session.title": "Assistant session expired",
    "agent.recovery.unavailable.detail":
      "The assistant is temporarily unavailable. Your workspace remains available.",
    "agent.recovery.unavailable.title": "Assistant unavailable",
    "agent.sessionExpired.action": "Sign in again",
    "agent.sessionExpired.detail":
      "Your session has expired. Sign in again to continue using the assistant.",
    "agent.sessionExpired.title": "Your session expired",
    "agent.suggestions.aria": "Suggested agent questions",
    "agent.suggestions.prompt": "Try asking",
  },
} as const;
export type AgentTranslationKey = keyof typeof AGENT_TRANSLATIONS.en;
