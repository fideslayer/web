// cspell:disable

import { SYSTEM_ACCESS_TRANSLATIONS } from "./system-access.translation";

export const SYSTEM_SETTINGS_TRANSLATIONS = {
  en: {
    "ui.system.settingsEyebrow": "System settings",
    "ui.system.settingsTitle": "Manage this System",
    "ui.system.settingsDescription":
      "Manage this System's environments and lifecycle.",
    "ui.system.identityTitle": "System identity",
    "ui.system.identityDescription":
      "Use a clear name so teammates can recognize this System across its Flows, Runs, and Reports.",
    "ui.system.nameLabel": "System name",
    "ui.system.saveName": "Save name",
    "ui.system.renameSaved": "System name saved.",
    "ui.system.renameError": "The System name could not be saved. Try again.",
    "ui.system.deleteTitle": "Delete System",
    "ui.system.deleteDescription":
      "Permanently delete this System and its associated data.",
    "ui.system.deleteAction": "Delete System",
    "ui.system.deleteModalTitle": "Delete this System?",
    "ui.system.deleteModalDescription":
      "To confirm, enter the exact System name shown below.",
    "ui.system.deleteConfirmationLabel": "System name",
    "ui.system.deleteError": "The System could not be deleted. Try again.",
    "ui.system.approvalTitle": "Pull request approval",
    "ui.system.approvalDescription":
      "Choose what one approved run covers. You can change this setting at any time.",
    "ui.system.approvalScopeLabel": "Approval scope",
    "ui.system.approvalHeadCommitOption":
      "Each new commit needs its own approved run",
    "ui.system.approvalPullRequestOption":
      "One approved run covers the whole pull request",
    "ui.system.saveApprovalScope": "Save approval setting",
    "ui.system.approvalScopeSaved": "Pull request approval setting saved.",
    "ui.system.approvalScopeError":
      "The approval setting could not be saved. Try again.",
    ...SYSTEM_ACCESS_TRANSLATIONS.en,
  },
  hi: {
    "ui.system.settingsEyebrow": "सिस्टम सेटिंग्स",
    "ui.system.settingsTitle": "इस सिस्टम को प्रबंधित करें",
    "ui.system.settingsDescription":
      "इस सिस्टम के वातावरण और जीवनचक्र को प्रबंधित करें।",
    "ui.system.identityTitle": "सिस्टम की पहचान",
    "ui.system.identityDescription":
      "स्पष्ट नाम का उपयोग करें ताकि टीम के साथी इस सिस्टम को इसके प्रवाह, रन और रिपोर्ट में पहचान सकें।",
    "ui.system.nameLabel": "सिस्टम का नाम",
    "ui.system.saveName": "नाम सहेजें",
    "ui.system.renameSaved": "सिस्टम का नाम सहेजा गया।",
    "ui.system.renameError": "सिस्टम का नाम सहेजा नहीं जा सका। फिर कोशिश करें।",
    "ui.system.deleteTitle": "सिस्टम हटाएं",
    "ui.system.deleteDescription":
      "इस सिस्टम और इसके संबद्ध डेटा को स्थायी रूप से हटाएं।",
    "ui.system.deleteAction": "सिस्टम हटाएं",
    "ui.system.deleteModalTitle": "इस सिस्टम को हटाएं?",
    "ui.system.deleteModalDescription":
      "पुष्टि करने के लिए, नीचे दिखाया गया सटीक सिस्टम नाम दर्ज करें।",
    "ui.system.deleteConfirmationLabel": "सिस्टम का नाम",
    "ui.system.deleteError": "सिस्टम हटाया नहीं जा सका। फिर कोशिश करें।",
    "ui.system.approvalTitle": "Pull request की स्वीकृति",
    "ui.system.approvalDescription":
      "चुनें कि एक स्वीकृत रन किस पर लागू होता है। यह सेटिंग कभी भी बदलें।",
    "ui.system.approvalScopeLabel": "स्वीकृति का दायरा",
    "ui.system.approvalHeadCommitOption":
      "हर नए commit को अपना स्वीकृत रन चाहिए",
    "ui.system.approvalPullRequestOption":
      "एक स्वीकृत रन पूरे pull request को कवर करता है",
    "ui.system.saveApprovalScope": "स्वीकृति सेटिंग सहेजें",
    "ui.system.approvalScopeSaved": "Pull request की स्वीकृति सेटिंग सहेजी गई।",
    "ui.system.approvalScopeError":
      "स्वीकृति सेटिंग सहेजी नहीं जा सकी। फिर कोशिश करें।",
    ...SYSTEM_ACCESS_TRANSLATIONS.hi,
  },
  es: {
    "ui.system.settingsEyebrow": "Configuración del sistema",
    "ui.system.settingsTitle": "Gestiona este sistema",
    "ui.system.settingsDescription":
      "Gestiona los entornos y el ciclo de vida de este sistema.",
    "ui.system.identityTitle": "Identidad del sistema",
    "ui.system.identityDescription":
      "Usa un nombre claro para que el equipo reconozca este sistema en sus flujos, ejecuciones e informes.",
    "ui.system.nameLabel": "Nombre del sistema",
    "ui.system.saveName": "Guardar nombre",
    "ui.system.renameSaved": "Nombre del sistema guardado.",
    "ui.system.renameError":
      "No se pudo guardar el nombre del sistema. Inténtalo de nuevo.",
    "ui.system.deleteTitle": "Eliminar sistema",
    "ui.system.deleteDescription":
      "Elimina permanentemente este sistema y sus datos asociados.",
    "ui.system.deleteAction": "Eliminar sistema",
    "ui.system.deleteModalTitle": "¿Eliminar este sistema?",
    "ui.system.deleteModalDescription":
      "Para confirmar, escribe el nombre exacto del sistema mostrado a continuación.",
    "ui.system.deleteConfirmationLabel": "Nombre del sistema",
    "ui.system.deleteError":
      "No se pudo eliminar el sistema. Inténtalo de nuevo.",
    "ui.system.approvalTitle": "Aprobación de pull requests",
    "ui.system.approvalDescription":
      "Elige qué cubre una ejecución aprobada. Puedes cambiar este ajuste en cualquier momento.",
    "ui.system.approvalScopeLabel": "Alcance de la aprobación",
    "ui.system.approvalHeadCommitOption":
      "Cada commit nuevo necesita su propia ejecución aprobada",
    "ui.system.approvalPullRequestOption":
      "Una ejecución aprobada cubre todo el pull request",
    "ui.system.saveApprovalScope": "Guardar ajuste de aprobación",
    "ui.system.approvalScopeSaved":
      "Ajuste de aprobación de pull request guardado.",
    "ui.system.approvalScopeError":
      "No se pudo guardar el ajuste de aprobación. Inténtalo de nuevo.",
    ...SYSTEM_ACCESS_TRANSLATIONS.es,
  },
  he: {
    "ui.system.settingsEyebrow": "הגדרות מערכת",
    "ui.system.settingsTitle": "ניהול מערכת זו",
    "ui.system.settingsDescription": "ניהול סביבות ומחזור החיים של מערכת זו.",
    "ui.system.identityTitle": "זהות המערכת",
    "ui.system.identityDescription":
      "השתמשו בשם ברור כדי שחברי הצוות יוכלו לזהות מערכת זו בזרימות, בהרצות ובדוחות שלה.",
    "ui.system.nameLabel": "שם המערכת",
    "ui.system.saveName": "שמירת השם",
    "ui.system.renameSaved": "שם המערכת נשמר.",
    "ui.system.renameError": "לא ניתן היה לשמור את שם המערכת. נסו שוב.",
    "ui.system.deleteTitle": "מחיקת מערכת",
    "ui.system.deleteDescription":
      "מחיקה לצמיתות של מערכת זו והנתונים הקשורים אליה.",
    "ui.system.deleteAction": "מחיקת מערכת",
    "ui.system.deleteModalTitle": "למחוק את המערכת הזו?",
    "ui.system.deleteModalDescription":
      "לאישור, יש להזין את שם המערכת המדויק שמופיע למטה.",
    "ui.system.deleteConfirmationLabel": "שם המערכת",
    "ui.system.deleteError": "לא ניתן היה למחוק את המערכת. נסו שוב.",
    "ui.system.approvalTitle": "אישור Pull request",
    "ui.system.approvalDescription":
      "בחרו מה הרצה מאושרת אחת מכסה. אפשר לשנות הגדרה זו בכל עת.",
    "ui.system.approvalScopeLabel": "היקף האישור",
    "ui.system.approvalHeadCommitOption": "כל commit חדש צריך הרצה מאושרת משלו",
    "ui.system.approvalPullRequestOption":
      "הרצה מאושרת אחת מכסה את כל ה-Pull request",
    "ui.system.saveApprovalScope": "שמירת הגדרת האישור",
    "ui.system.approvalScopeSaved": "הגדרת אישור ה-Pull request נשמרה.",
    "ui.system.approvalScopeError":
      "לא ניתן היה לשמור את הגדרת האישור. נסו שוב.",
    ...SYSTEM_ACCESS_TRANSLATIONS.he,
  },
} as const;
