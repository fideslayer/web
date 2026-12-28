// Owner labels of the coverage panel, kept apart from the locale file for its line limit.
export const OWNER_LOCALES: Record<string, Record<string, string>> = {
  es: {
    "ui.coverage.reviewerAgent": "Agente de {owner}",
    "ui.coverage.reviewerAgentUnknownOwner":
      "Agente de un propietario desconocido",
    "ui.coverage.reviewerAgentOtherMember": "Agente de otro miembro",
    "ui.coverage.reviewerAgentYou": "Tu agente",
    "ui.coverage.selfApprovedYou": "Tu agente revisó su propio run.",
  },
  he: {
    "ui.coverage.reviewerAgent": "הסוכן של {owner}",
    "ui.coverage.reviewerAgentUnknownOwner": "סוכן של בעלים לא ידוע",
    "ui.coverage.reviewerAgentOtherMember": "הסוכן של חבר אחר",
    "ui.coverage.reviewerAgentYou": "הסוכן שלך",
    "ui.coverage.selfApprovedYou": "הסוכן שלך סקר את הריצה של עצמו.",
  },
  hi: {
    "ui.coverage.reviewerAgent": "{owner} का एजेंट",
    "ui.coverage.reviewerAgentUnknownOwner": "अज्ञात स्वामी का एजेंट",
    "ui.coverage.reviewerAgentOtherMember": "किसी अन्य सदस्य का एजेंट",
    "ui.coverage.reviewerAgentYou": "आपका एजेंट",
    "ui.coverage.selfApprovedYou": "आपके एजेंट ने अपने ही रन की समीक्षा की।",
  },
};
