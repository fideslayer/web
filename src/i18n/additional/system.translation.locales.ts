// cspell:disable

import { SYSTEM_SETTINGS_TRANSLATIONS_LOCALES } from "./settings/system-settings.translation.locales";
import { SYSTEM_ENFORCEMENT_TRANSLATIONS_LOCALES } from "./system-enforcement/system-enforcement.translation.locales";
import { SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS_LOCALES } from "./system-enforcement/system-enforcement-off.translation.locales";
import { SYSTEM_NAVIGATION_TRANSLATIONS_LOCALES } from "./system-navigation.translation.locales";
import { SYSTEM_NEXT_STEP_TRANSLATIONS_LOCALES } from "./system-flow/system-next-step.translation.locales";
import { SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS_LOCALES } from "./flow-environment-readiness/system-environment-readiness.translation.locales";
import { SYSTEM_RESOURCE_STATE_TRANSLATIONS_LOCALES } from "./resource-state/system-resource-state.translation.locales";
import { SYSTEM_REPORTS_TRANSLATIONS_LOCALES } from "./reports/system-reports.translation.locales";
import { SYSTEM_REPORT_READINESS_TRANSLATIONS_LOCALES } from "./readiness/system-report-readiness.translation.locales";
import { SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS_LOCALES } from "./system-run-history-readiness.translation.locales";
import { SYSTEM_RUN_READINESS_TRANSLATIONS_LOCALES } from "./readiness/system-run-readiness.translation.locales";
import { SYSTEM_FLOW_READINESS_TRANSLATIONS_LOCALES } from "./flow-environment-readiness/system-flow-readiness.translation.locales";
import { SYSTEM_FLOW_TRANSLATIONS_LOCALES } from "./system-flow/system-flow.translation.locales";

export const SYSTEM_TRANSLATIONS_LOCALES = {
  hi: {
    "ui.system.pageEyebrow": "प्रणाली",
    "ui.system.pageDescription":
      "इस सिस्टम के प्रवाह और वातावरण को एक सिस्टम पेज से प्रबंधित करें।",
    ...SYSTEM_SETTINGS_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_ENFORCEMENT_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS_LOCALES.hi,
    "ui.system.configuration": "प्रणाली विन्यास",
    "ui.system.configurationDescription": "सिस्टम और उसके परिवेश को अपडेट करें।",
    "ui.system.edit": "सिस्टम और परिवेश संपादित करें",
    ...SYSTEM_NAVIGATION_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_NEXT_STEP_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_RESOURCE_STATE_TRANSLATIONS_LOCALES.hi,
    "ui.system.created": "सिस्टम बनाया गया",
    "ui.system.alreadyExists": "सिस्टम पहले से मौजूद है",
    "ui.system.alreadyExistsTitle": "आपका सिस्टम तैयार है",
    "ui.system.alreadyExistsDescription":
      "जिस सिस्टम को आप बनाना चाहते थे वह पहले से उपलब्ध है। आप उसका उपयोग जारी रख सकते हैं।",
    "ui.system.nextSteps": "अब आप क्या करना चाहेंगे?",
    "ui.system.nextStepsDescription":
      "इस सिस्टम के लिए एक परिवेश बनाएं या एक प्रवाह कॉन्फ़िगर करें।",
    "ui.system.createEnvironment": "परिवेश बनाएं",
    "ui.system.configureFlow": "प्रवाह कॉन्फ़िगर करें",
    "ui.system.view": "सिस्टम देखें",
    ...SYSTEM_REPORTS_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_REPORT_READINESS_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_RUN_READINESS_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_FLOW_READINESS_TRANSLATIONS_LOCALES.hi,
    ...SYSTEM_FLOW_TRANSLATIONS_LOCALES.hi,
  },
  es: {
    "ui.system.pageEyebrow": "Sistema",
    "ui.system.pageDescription":
      "Gestiona los flujos y entornos de este sistema desde una sola página.",
    ...SYSTEM_SETTINGS_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_ENFORCEMENT_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS_LOCALES.es,
    "ui.system.configuration": "Configuración del sistema",
    "ui.system.configurationDescription":
      "Actualiza el sistema y sus entornos.",
    "ui.system.edit": "Editar sistemas y entornos",
    ...SYSTEM_NAVIGATION_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_NEXT_STEP_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_RESOURCE_STATE_TRANSLATIONS_LOCALES.es,
    "ui.system.created": "Sistema creado",
    "ui.system.alreadyExists": "El sistema ya existe",
    "ui.system.alreadyExistsTitle": "Tu sistema está listo",
    "ui.system.alreadyExistsDescription":
      "El sistema que querías crear ya está disponible. Puedes seguir utilizándolo.",
    "ui.system.nextSteps": "¿Qué te gustaría hacer ahora?",
    "ui.system.nextStepsDescription":
      "Crea un entorno o configura un flujo para este sistema.",
    "ui.system.createEnvironment": "Crear un entorno",
    "ui.system.configureFlow": "Configurar un flujo",
    "ui.system.view": "Ver sistema",
    ...SYSTEM_REPORTS_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_REPORT_READINESS_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_RUN_READINESS_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_FLOW_READINESS_TRANSLATIONS_LOCALES.es,
    ...SYSTEM_FLOW_TRANSLATIONS_LOCALES.es,
  },
  he: {
    "ui.system.pageEyebrow": "מערכת",
    "ui.system.pageDescription": "ניהול הזרימות והסביבות של מערכת זו מדף אחד.",
    ...SYSTEM_SETTINGS_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_ENFORCEMENT_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS_LOCALES.he,
    "ui.system.configuration": "הגדרות מערכת",
    "ui.system.configurationDescription": "עדכון המערכת והסביבות שלה.",
    "ui.system.edit": "עריכת מערכות וסביבות",
    ...SYSTEM_NAVIGATION_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_NEXT_STEP_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_RESOURCE_STATE_TRANSLATIONS_LOCALES.he,
    "ui.system.created": "המערכת נוצרה",
    "ui.system.alreadyExists": "המערכת כבר קיימת",
    "ui.system.alreadyExistsTitle": "המערכת שלך מוכנה",
    "ui.system.alreadyExistsDescription":
      "המערכת שהתכוונת ליצור כבר זמינה. אפשר להמשיך להשתמש בה.",
    "ui.system.nextSteps": "מה תרצה/י לעשות עכשיו?",
    "ui.system.nextStepsDescription":
      "אפשר ליצור סביבה או להגדיר זרימה עבור מערכת זו.",
    "ui.system.createEnvironment": "יצירת סביבה",
    "ui.system.configureFlow": "הגדרת זרימה",
    "ui.system.view": "הצגת מערכת",
    ...SYSTEM_REPORTS_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_REPORT_READINESS_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_RUN_READINESS_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_FLOW_READINESS_TRANSLATIONS_LOCALES.he,
    ...SYSTEM_FLOW_TRANSLATIONS_LOCALES.he,
  },
};
