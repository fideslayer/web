import { PLUGIN_TRANSLATIONS_LOCALES } from "../app/dynamic-dashboard/plugins/plugin-translations.locales";
import { AUTH_CALLBACK_TRANSLATIONS_LOCALES } from "../auth/callback/auth-callback.translation.locales";
import { ADDITIONAL_TRANSLATIONS_LOCALES } from "./additional.translation.locales";
import { WORKFLOW_TRANSLATIONS_LOCALES } from "./workflow.translation.locales";
import { SETUP_DESCRIPTION_TRANSLATIONS_LOCALES } from "./setup-description.translation.locales";
import { ONBOARDING_TRANSLATIONS_LOCALES } from "./onboarding.translation.locales";
import { WORKSPACE_REPORT_TRANSLATIONS_LOCALES } from "./workspace-report/workspace-report.translation.locales";
import { AGENT_TRANSLATIONS_LOCALES } from "./agent.translation.locales";

export const TRANSLATIONS_LOCALES_HE = {
  ...PLUGIN_TRANSLATIONS_LOCALES.he,
  ...AUTH_CALLBACK_TRANSLATIONS_LOCALES.he,
  ...ADDITIONAL_TRANSLATIONS_LOCALES.he,
  ...WORKFLOW_TRANSLATIONS_LOCALES.he,
  ...SETUP_DESCRIPTION_TRANSLATIONS_LOCALES.he,
  ...ONBOARDING_TRANSLATIONS_LOCALES.he,
  ...WORKSPACE_REPORT_TRANSLATIONS_LOCALES.he,
  ...AGENT_TRANSLATIONS_LOCALES.he,
  "app.auth.checkingSession.detail": "מכין גישה מאובטחת ל־FidesLayer.",
  "app.auth.checkingSession.title": "בודק את ההפעלה שלך",
  "app.auth.config.detail":
    "יש להגדיר את {missing} לפני הצגת ממשק המוצר המוגן.",
  "app.auth.config.missingSettings": "הגדרות חסרות",
  "app.auth.config.missingStatus": "חסר",
  "app.auth.config.section": "תצורה",
  "app.auth.config.title": "נדרשת הגדרת Auth0",
  "app.auth.error.title": "האימות נכשל",
  "app.auth.signIn.oidcAction": "היכנס עם ספק הזהות שלך",
  "app.auth.signIn.action": "המשך עם Auth0",
  "app.auth.signIn.detail":
    "השתמש/י בחשבון Auth0 שלך כדי לגשת לזרימות, הרצות, ראיות והגדרות workspace מוגנות.",
  "app.auth.signIn.title": "כניסה ל־FidesLayer",
  "app.auth.passwordless.codeHint":
    "הקוד עשוי להגיע תוך כמה שניות. יש לבדוק גם בתיקיית הספאם.",
  "app.auth.passwordless.codeSentTo": "הקוד נשלח אל",
  "app.auth.passwordless.codeLabel": "קוד אימות",
  "app.auth.passwordless.differentEmail": "שימוש בכתובת אימייל אחרת",
  "app.auth.passwordless.emailHint":
    "יש להשתמש באימייל המקושר לחשבון FidesLayer.",
  "app.auth.passwordless.emailLabel": "כתובת אימייל",
  "app.auth.passwordless.progress": "התקדמות הכניסה",
  "app.auth.passwordless.resend": "שליחת קוד מחדש",
  "app.auth.passwordless.sendCode": "שליחת קוד אימות",
  "app.auth.passwordless.verify": "אימות",
  "app.auth.passwordless.verifyAndContinue": "אימות והמשך",
  "app.auth.passwordless.verifyDetail":
    "יש להזין את הקוד בן שש הספרות שנשלח כדי להמשיך.",
  "app.auth.passwordless.verifyTitle": "יש לבדוק את האימייל",
  "app.auth.signedIn": "מחובר",
  "app.auth.signOut": "התנתקות",
  "app.auth.surface": "גישה מאובטחת",
  "app.layout.activeSystem": "מערכת פעילה",
  "app.layout.confidenceSpeedometer": "מד מהירות ביטחון",
  "app.layout.newFlow": "+ זרימה חדשה",
  "app.layout.create": "יצירה",
  "app.layout.createMenuAria": "תפריט יצירה",
  "app.layout.createIn": "יצירה ב־{name}",
  "app.layout.accountSettings": "הגדרות חשבון",
  "app.layout.createSystem": "יצירת מערכת",
  "app.layout.createFlow": "יצירת זרימה",
  "app.layout.createReport": "יצירת דוח",
  "app.layout.createRun": "יצירת הרצה",
  "app.layout.workspaceTransfer": "העברת סביבת עבודה",
  "app.layout.exportWorkspace": "ייצוא סביבת עבודה",
  "app.layout.importWorkspace": "ייבוא סביבת עבודה",
  "app.layout.importingWorkspace": "מייבא סביבת עבודה…",
  "app.layout.profile": "פרופיל",
  "app.layout.profileAria": "פתיחת תפריט הפרופיל",
  "app.layout.selectSystem": "בחר/י מערכת",
  "app.layout.systemFlows": "זרימות מערכת",
  "app.layout.systemRequired":
    "יש לבחור מערכת בדף הבית של סביבת העבודה לפני יצירת זרימות או סקירת הרצות.",
  "app.layout.systemRuns": "הרצות מערכת",
  "app.layout.systems": "מערכות",
  "app.layout.tag": "סביבת עבודה ← מערכת ← זרימות + סביבות ← הרצות",
  "app.layout.validationReview": "סקירת ולידציה",
  "app.layout.workspace": "סביבת עבודה",
  "app.layout.workspaceSettings": "הגדרות workspace",
  "app.settings.language.description": "בחר/י את שפת הממשק המשמשת בדפדפן הזה.",
  "app.settings.language.title": "שפה",
  "app.settings.language.english": "אנגלית",
  "app.settings.language.hebrew": "עברית",
  "app.settings.language.hindi": "הינדי",
  "app.settings.language.spanish": "ספרדית",
  "app.settings.language.groupAria": "בחירת שפת הממשק",
  "app.settings.language.switcherAria": "שפת הממשק",
  "app.settings.user.description":
    "ניהול העדפות סקירה הספציפיות למכשיר שלך בלבד.",
  "app.settings.user.eyebrow": "הגדרות משתמש",
  "app.settings.user.title": "העדפות אישיות",
  "app.settings.user.appearance.description":
    "בחירת ערכת הצבעים המשמשת ב־FidesLayer במכשיר הזה.",
  "app.settings.user.appearance.title": "מראה",
  "app.settings.user.debugging.description":
    "נראות פנימית של סביבת הריצה למפתחים בלבד.",
  "app.settings.user.debugging.title": "ניפוי שגיאות",
  "app.settings.userSettings": "הגדרות משתמש",
  "app.settings.account.deleteTitle": "מחיקת חשבון",
  "app.settings.account.deleteDescription":
    "מחיקה לצמיתות של נתוני FidesLayer ושל חשבון Auth0 שלך. אי אפשר לבטל פעולה זו.",
  "app.settings.account.deleteAction": "מחיקת החשבון שלי",
  "app.settings.account.deleteConfirmTitle": "למחוק את החשבון שלך?",
  "app.settings.account.deleteConfirmDescription":
    "כל הגישה לחשבון ונתוני סביבת העבודה השמורים יימחקו לצמיתות.",
  "app.settings.account.confirmDelete": "מחיקת החשבון לצמיתות",
  "app.settings.account.cancel": "ביטול",
  "app.settings.account.deleting": "החשבון נמחק…",
  "app.settings.account.deleteError":
    "לא הצלחנו למחוק את החשבון. יש לנסות שוב.",
  "app.theme.dark": "כהה",
  "app.theme.groupAria": "בחירת ערכת צבעים",
  "app.theme.label": "ערכת נושא",
  "app.theme.light": "בהיר",
  "app.theme.switcherAria": "מצב ערכת נושא",
};
