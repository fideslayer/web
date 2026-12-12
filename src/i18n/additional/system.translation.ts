// cspell:disable

import { SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS } from "./system-environment-readiness.translation";
import { SYSTEM_ENFORCEMENT_TRANSLATIONS } from "./system-enforcement.translation";
import { SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS } from "./system-enforcement-off.translation";
import { SYSTEM_REPORTS_TRANSLATIONS } from "./system-reports.translation";
import { SYSTEM_FLOW_READINESS_TRANSLATIONS } from "./system-flow-readiness.translation";
import { SYSTEM_REPORT_READINESS_TRANSLATIONS } from "./system-report-readiness.translation";
import { SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS } from "./system-run-history-readiness.translation";
import { SYSTEM_RUN_READINESS_TRANSLATIONS } from "./system-run-readiness.translation";
import { SYSTEM_FLOW_TRANSLATIONS } from "./system-flow.translation";
import { SYSTEM_NAVIGATION_TRANSLATIONS } from "./system-navigation.translation";
import { SYSTEM_NEXT_STEP_TRANSLATIONS } from "./system-next-step.translation";
import { SYSTEM_RESOURCE_STATE_TRANSLATIONS } from "./system-resource-state.translation";
import { SYSTEM_SETTINGS_TRANSLATIONS } from "./system-settings.translation";

export const SYSTEM_TRANSLATIONS = {
  en: {
    "ui.system.pageEyebrow": "System",
    "ui.system.pageDescription":
      "Manage this System's Flows and Environments from one System page.",
    ...SYSTEM_SETTINGS_TRANSLATIONS.en,
    ...SYSTEM_ENFORCEMENT_TRANSLATIONS.en,
    ...SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS.en,
    "ui.system.configuration": "System configuration",
    "ui.system.configurationDescription":
      "Update the System and its Environments.",
    "ui.system.edit": "Edit systems and environments",
    ...SYSTEM_NAVIGATION_TRANSLATIONS.en,
    ...SYSTEM_NEXT_STEP_TRANSLATIONS.en,
    ...SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS.en,
    ...SYSTEM_RESOURCE_STATE_TRANSLATIONS.en,
    "ui.system.created": "System created",
    "ui.system.alreadyExists": "System already exists",
    "ui.system.alreadyExistsTitle": "Your System is ready",
    "ui.system.alreadyExistsDescription":
      "The System you intended to create is already available. You can continue using it.",
    "ui.system.nextSteps": "What would you like to do next?",
    "ui.system.nextStepsDescription":
      "Create an environment or configure a Flow for this System.",
    "ui.system.createEnvironment": "Create an environment",
    "ui.system.configureFlow": "Configure a Flow",
    "ui.system.view": "View System",
    ...SYSTEM_REPORTS_TRANSLATIONS.en,
    ...SYSTEM_REPORT_READINESS_TRANSLATIONS.en,
    ...SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS.en,
    ...SYSTEM_RUN_READINESS_TRANSLATIONS.en,
    ...SYSTEM_FLOW_READINESS_TRANSLATIONS.en,
    ...SYSTEM_FLOW_TRANSLATIONS.en,
  },
  hi: {
    "ui.system.pageEyebrow": "प्रणाली",
    "ui.system.pageDescription":
      "इस सिस्टम के प्रवाह और वातावरण को एक सिस्टम पेज से प्रबंधित करें।",
    ...SYSTEM_SETTINGS_TRANSLATIONS.hi,
    ...SYSTEM_ENFORCEMENT_TRANSLATIONS.hi,
    ...SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS.hi,
    "ui.system.configuration": "प्रणाली विन्यास",
    "ui.system.configurationDescription":
      "सिस्टम और उसके परिवेश को अपडेट करें।",
    "ui.system.edit": "सिस्टम और परिवेश संपादित करें",
    ...SYSTEM_NAVIGATION_TRANSLATIONS.hi,
    ...SYSTEM_NEXT_STEP_TRANSLATIONS.hi,
    ...SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS.hi,
    ...SYSTEM_RESOURCE_STATE_TRANSLATIONS.hi,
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
    ...SYSTEM_REPORTS_TRANSLATIONS.hi,
    ...SYSTEM_REPORT_READINESS_TRANSLATIONS.hi,
    ...SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS.hi,
    ...SYSTEM_RUN_READINESS_TRANSLATIONS.hi,
    ...SYSTEM_FLOW_READINESS_TRANSLATIONS.hi,
    ...SYSTEM_FLOW_TRANSLATIONS.hi,
  },
  es: {
    "ui.system.pageEyebrow": "Sistema",
    "ui.system.pageDescription":
      "Gestiona los flujos y entornos de este sistema desde una sola página.",
    ...SYSTEM_SETTINGS_TRANSLATIONS.es,
    ...SYSTEM_ENFORCEMENT_TRANSLATIONS.es,
    ...SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS.es,
    "ui.system.configuration": "Configuración del sistema",
    "ui.system.configurationDescription":
      "Actualiza el sistema y sus entornos.",
    "ui.system.edit": "Editar sistemas y entornos",
    ...SYSTEM_NAVIGATION_TRANSLATIONS.es,
    ...SYSTEM_NEXT_STEP_TRANSLATIONS.es,
    ...SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS.es,
    ...SYSTEM_RESOURCE_STATE_TRANSLATIONS.es,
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
    ...SYSTEM_REPORTS_TRANSLATIONS.es,
    ...SYSTEM_REPORT_READINESS_TRANSLATIONS.es,
    ...SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS.es,
    ...SYSTEM_RUN_READINESS_TRANSLATIONS.es,
    ...SYSTEM_FLOW_READINESS_TRANSLATIONS.es,
    ...SYSTEM_FLOW_TRANSLATIONS.es,
  },
  he: {
    "ui.system.pageEyebrow": "מערכת",
    "ui.system.pageDescription": "ניהול הזרימות והסביבות של מערכת זו מדף אחד.",
    ...SYSTEM_SETTINGS_TRANSLATIONS.he,
    ...SYSTEM_ENFORCEMENT_TRANSLATIONS.he,
    ...SYSTEM_ENFORCEMENT_OFF_TRANSLATIONS.he,
    "ui.system.configuration": "הגדרות מערכת",
    "ui.system.configurationDescription": "עדכון המערכת והסביבות שלה.",
    "ui.system.edit": "עריכת מערכות וסביבות",
    ...SYSTEM_NAVIGATION_TRANSLATIONS.he,
    ...SYSTEM_NEXT_STEP_TRANSLATIONS.he,
    ...SYSTEM_ENVIRONMENT_READINESS_TRANSLATIONS.he,
    ...SYSTEM_RESOURCE_STATE_TRANSLATIONS.he,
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
    ...SYSTEM_REPORTS_TRANSLATIONS.he,
    ...SYSTEM_REPORT_READINESS_TRANSLATIONS.he,
    ...SYSTEM_RUN_HISTORY_READINESS_TRANSLATIONS.he,
    ...SYSTEM_RUN_READINESS_TRANSLATIONS.he,
    ...SYSTEM_FLOW_READINESS_TRANSLATIONS.he,
    ...SYSTEM_FLOW_TRANSLATIONS.he,
  },
} as const;

export type SystemTranslationKey = keyof typeof SYSTEM_TRANSLATIONS.en;
