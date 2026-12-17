// cspell:disable
// Missing keys fall back to English in usePlanText.
export const PLAN_LOCALES: Record<string, Record<string, string>> = {
  es: {
    "ui.plan.label": "Plan",
    "ui.plan.tableLabel": "Áreas cambiadas y el flow que cubre cada una",
    "ui.plan.area": "Área cambiada",
    "ui.plan.decision": "Decisión",
    "ui.plan.statePlanning": "Planificando",
    "ui.plan.stateDraft": "Plan guardado, esperando aprobación",
    "ui.plan.approvedAgent": "Plan aprobado por el agente",
    "ui.plan.approvedHuman": "Plan aprobado por una persona",
    "ui.plan.waiting":
      "El agente lee el pull request y lista cada área cambiada. El run empieza cuando aprueba el plan.",
    "ui.plan.covered": "Cubierta",
    "ui.plan.noFlow": "Sin flow aún",
    "ui.plan.notApplicable": "No aplica",
    "ui.plan.proposedDraft": "Flow propuesto: {flow} (borrador)",
    "ui.plan.proposedAccepted": "Flow propuesto: {flow} (aceptado)",
    "ui.plan.noProposal": "No hay flow propuesto.",
    "ui.plan.humanSoon":
      "Próximamente: una persona aprueba el plan antes de que empiece el run.",
  },
  he: {
    "ui.plan.label": "תוכנית",
    "ui.plan.tableLabel": "אזורים ששונו וה-Flow שמכסה כל אחד",
    "ui.plan.area": "אזור ששונה",
    "ui.plan.decision": "החלטה",
    "ui.plan.statePlanning": "בתכנון",
    "ui.plan.stateDraft": "התוכנית נשמרה וממתינה לאישור",
    "ui.plan.approvedAgent": "התוכנית אושרה על ידי הסוכן",
    "ui.plan.approvedHuman": "התוכנית אושרה על ידי אדם",
    "ui.plan.waiting":
      "הסוכן קורא את ה-Pull Request ורושם כל אזור ששונה. הריצה מתחילה אחרי שהוא מאשר את התוכנית.",
    "ui.plan.covered": "מכוסה",
    "ui.plan.noFlow": "עדיין אין Flow",
    "ui.plan.notApplicable": "לא רלוונטי",
    "ui.plan.proposedDraft": "Flow מוצע: {flow} (טיוטה)",
    "ui.plan.proposedAccepted": "Flow מוצע: {flow} (התקבל)",
    "ui.plan.noProposal": "לא הוצע Flow.",
    "ui.plan.humanSoon": "בקרוב: אדם מאשר את התוכנית לפני שהריצה מתחילה.",
  },
  hi: {
    "ui.plan.label": "योजना",
    "ui.plan.tableLabel": "बदले गए क्षेत्र और हर एक को कवर करने वाला Flow",
    "ui.plan.area": "बदला गया क्षेत्र",
    "ui.plan.decision": "निर्णय",
    "ui.plan.statePlanning": "योजना बन रही है",
    "ui.plan.stateDraft": "योजना सहेजी गई, मंजूरी की प्रतीक्षा",
    "ui.plan.approvedAgent": "योजना एजेंट ने मंजूर की",
    "ui.plan.approvedHuman": "योजना एक व्यक्ति ने मंजूर की",
    "ui.plan.waiting":
      "एजेंट pull request पढ़ता है और हर बदला क्षेत्र सूचीबद्ध करता है। योजना मंजूर होने पर रन शुरू होता है।",
    "ui.plan.covered": "कवर",
    "ui.plan.noFlow": "अभी कोई Flow नहीं",
    "ui.plan.notApplicable": "लागू नहीं",
    "ui.plan.proposedDraft": "प्रस्तावित Flow: {flow} (ड्राफ्ट)",
    "ui.plan.proposedAccepted": "प्रस्तावित Flow: {flow} (स्वीकृत)",
    "ui.plan.noProposal": "कोई Flow प्रस्तावित नहीं है।",
    "ui.plan.humanSoon":
      "जल्द आ रहा है: रन शुरू होने से पहले एक व्यक्ति योजना मंजूर करता है।",
  },
};
