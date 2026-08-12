import { literal } from "../type-assertions";
// cspell:disable
import {
  ADDITIONAL_TRANSLATIONS,
  type AdditionalTranslationKey,
} from "./additional.translation";
import {
  WORKFLOW_TRANSLATIONS,
  type WorkflowTranslationKey,
} from "./workflow.translation";
import {
  SETUP_DESCRIPTION_TRANSLATIONS,
  type SetupDescriptionTranslationKey,
} from "./setup-description.translation";
import {
  ONBOARDING_TRANSLATIONS,
  type OnboardingTranslationKey,
} from "./onboarding.translation";
import {
  WORKSPACE_REPORT_TRANSLATIONS,
  type WorkspaceReportTranslationKey,
} from "./workspace-report.translation";
import {
  AGENT_TRANSLATIONS,
  type AgentTranslationKey,
} from "./agent.translation";
import {
  AUTH_CALLBACK_TRANSLATIONS,
  type AuthCallbackTranslationKey,
} from "../auth/callback/auth-callback.translation";
export type Locale = "en" | "es" | "he" | "hi";

const ENGLISH_TRANSLATIONS = literal({
  "app.auth.checkingSession.detail": "Preparing secure access to FidesLayer.",
  "app.auth.checkingSession.title": "Checking your session",
  "app.auth.config.detail":
    "Set {missing} before serving the protected product UI.",
  "app.auth.config.title": "Auth0 configuration required",
  "app.auth.error.title": "Authentication failed",
  "app.auth.passwordless.codeHint":
    "It may take a few seconds to arrive. Check your spam folder too.",
  "app.auth.passwordless.codeSentTo": "Code sent to",
  "app.auth.passwordless.codeLabel": "Verification code",
  "app.auth.passwordless.differentEmail": "Use a different email",
  "app.auth.passwordless.emailHint":
    "Use the email linked to your FidesLayer account.",
  "app.auth.passwordless.emailLabel": "Email address",
  "app.auth.passwordless.progress": "Sign-in progress",
  "app.auth.passwordless.resend": "Resend code",
  "app.auth.passwordless.sendCode": "Send verification code",
  "app.auth.passwordless.verify": "Verify",
  "app.auth.passwordless.verifyAndContinue": "Verify and continue",
  "app.auth.passwordless.verifyDetail":
    "Enter the six-digit code we sent to continue.",
  "app.auth.passwordless.verifyTitle": "Check your email",
  "app.auth.signIn.action": "Continue with Auth0",
  "app.auth.signIn.detail":
    "Use your Auth0 account to access protected flows, runs, evidence, and workspace settings.",
  "app.auth.signIn.title": "Sign in to FidesLayer",
  "app.auth.signedIn": "Signed in",
  "app.auth.signOut": "Sign out",
  "app.auth.surface": "Secure access",
  "app.layout.activeSystem": "Active System",
  "app.layout.confidenceSpeedometer": "Confidence speedometer",
  "app.layout.newFlow": "+ New flow",
  "app.layout.create": "Create",
  "app.layout.createMenuAria": "Create menu",
  "app.layout.createSystem": "Create system",
  "app.layout.createFlow": "Create flow",
  "app.layout.createReport": "Create report",
  "app.layout.createRun": "Create run",
  "app.layout.workspaceTransfer": "Workspace transfer",
  "app.layout.exportWorkspace": "Export workspace",
  "app.layout.importWorkspace": "Import workspace",
  "app.layout.importingWorkspace": "Importing workspace…",
  "app.layout.profile": "Profile",
  "app.layout.profileAria": "Open Profile menu",
  "app.layout.selectSystem": "Select a System",
  "app.layout.systemFlows": "System Flows",
  "app.layout.systemRequired":
    "Select a System on the workspace home before creating Flows or reviewing Runs.",
  "app.layout.systemRuns": "System Runs",
  "app.layout.systemScheduling": "System Scheduling",
  "app.layout.systems": "Systems",
  "app.layout.tag": "Workspace → System → Flows + Environments → Runs",
  "app.layout.validationReview": "Validation review",
  "app.layout.workspace": "Workspace",
  "app.layout.workspaceSettings": "Workspace settings",
  "app.settings.language.description":
    "Choose the interface language used across this browser.",
  "app.settings.language.title": "Language",
  "app.settings.language.english": "English",
  "app.settings.language.hebrew": "Hebrew",
  "app.settings.language.hindi": "Hindi",
  "app.settings.language.spanish": "Spanish",
  "app.settings.language.groupAria": "Choose interface language",
  "app.settings.language.switcherAria": "Interface language",
  "app.settings.user.description":
    "Control device-specific review preferences for your account only.",
  "app.settings.user.eyebrow": "User settings",
  "app.settings.user.title": "Personal preferences",
  "app.settings.user.appearance.description":
    "Choose the color theme used across FidesLayer on this device.",
  "app.settings.user.appearance.title": "Appearance",
  "app.settings.user.debugging.description":
    "Developer-only visibility for runtime internals.",
  "app.settings.user.debugging.title": "Debugging",
  "app.settings.userSettings": "User settings",
  "app.settings.account.deleteTitle": "Delete account",
  "app.settings.account.deleteDescription":
    "Permanently delete your FidesLayer data and Auth0 account. This cannot be undone.",
  "app.settings.account.deleteAction": "Delete my account",
  "app.settings.account.deleteConfirmTitle":
    "Are you sure you want to delete your account?",
  "app.settings.account.deleteConfirmDescription":
    "All account access and saved workspace data will be permanently deleted.",
  "app.settings.account.confirmDelete": "Permanently delete account",
  "app.settings.account.cancel": "Cancel",
  "app.settings.account.deleting": "Deleting account…",
  "app.settings.account.deleteError":
    "We could not delete your account. Please try again.",
  "app.theme.dark": "Dark",
  "app.theme.groupAria": "Choose color theme",
  "app.theme.label": "Theme",
  "app.theme.light": "Light",
  "app.theme.switcherAria": "Theme mode",
});

export type TranslationKey =
  | keyof typeof ENGLISH_TRANSLATIONS
  | AuthCallbackTranslationKey
  | AdditionalTranslationKey
  | WorkflowTranslationKey
  | SetupDescriptionTranslationKey
  | OnboardingTranslationKey
  | WorkspaceReportTranslationKey
  | AgentTranslationKey;
type TranslationCatalog = Record<TranslationKey, string>;

// prettier-ignore
export const TRANSLATIONS: Record<Locale, TranslationCatalog> = {
  en: { ...ENGLISH_TRANSLATIONS, ...AUTH_CALLBACK_TRANSLATIONS.en, ...ADDITIONAL_TRANSLATIONS.en, ...WORKFLOW_TRANSLATIONS.en, ...SETUP_DESCRIPTION_TRANSLATIONS.en, ...ONBOARDING_TRANSLATIONS.en, ...WORKSPACE_REPORT_TRANSLATIONS.en, ...AGENT_TRANSLATIONS.en },
  es: {
    ...AUTH_CALLBACK_TRANSLATIONS.es, ...ADDITIONAL_TRANSLATIONS.es, ...WORKFLOW_TRANSLATIONS.es, ...SETUP_DESCRIPTION_TRANSLATIONS.es, ...ONBOARDING_TRANSLATIONS.es, ...WORKSPACE_REPORT_TRANSLATIONS.es, ...AGENT_TRANSLATIONS.es, "app.auth.checkingSession.detail": "Preparando acceso seguro a FidesLayer.", "app.auth.checkingSession.title": "Verificando tu sesión", "app.auth.config.detail": "Configura {missing} antes de servir la interfaz protegida del producto.", "app.auth.config.title": "Se requiere configuración de Auth0", "app.auth.error.title": "Falló la autenticación", "app.auth.signIn.action": "Continuar con Auth0", "app.auth.signIn.detail": "Usa tu cuenta de Auth0 para acceder a flujos, ejecuciones, evidencia y ajustes del workspace.", "app.auth.signIn.title": "Inicia sesión en FidesLayer", "app.auth.passwordless.codeHint": "El código puede tardar unos segundos. Revisa también la carpeta de spam.", "app.auth.passwordless.codeSentTo": "Código enviado a", "app.auth.passwordless.codeLabel": "Código de verificación", "app.auth.passwordless.differentEmail": "Usar otro correo electrónico", "app.auth.passwordless.emailHint": "Usa el correo vinculado a tu cuenta de FidesLayer.", "app.auth.passwordless.emailLabel": "Dirección de correo electrónico", "app.auth.passwordless.progress": "Progreso de inicio de sesión", "app.auth.passwordless.resend": "Reenviar código", "app.auth.passwordless.sendCode": "Enviar código de verificación", "app.auth.passwordless.verify": "Verificar", "app.auth.passwordless.verifyAndContinue": "Verificar y continuar", "app.auth.passwordless.verifyDetail": "Introduce el código de seis dígitos que enviamos para continuar.", "app.auth.passwordless.verifyTitle": "Revisa tu correo", "app.auth.signedIn": "Sesión iniciada", "app.auth.signOut": "Cerrar sesión", "app.auth.surface": "Acceso seguro", "app.layout.activeSystem": "Sistema activo", "app.layout.confidenceSpeedometer": "Velocímetro de confianza", "app.layout.newFlow": "+ Nuevo flujo", "app.layout.create": "Crear", "app.layout.createMenuAria": "Menú de creación", "app.layout.createSystem": "Crear sistema", "app.layout.createFlow": "Crear flujo", "app.layout.createReport": "Crear informe", "app.layout.createRun": "Crear ejecución", "app.layout.workspaceTransfer": "Transferencia del espacio de trabajo", "app.layout.exportWorkspace": "Exportar espacio de trabajo", "app.layout.importWorkspace": "Importar espacio de trabajo", "app.layout.importingWorkspace": "Importando espacio de trabajo…", "app.layout.profile": "Perfil", "app.layout.profileAria": "Abrir menú de perfil", "app.layout.selectSystem": "Selecciona un sistema", "app.layout.systemFlows": "Flujos del sistema", "app.layout.systemRequired": "Selecciona un sistema en el inicio del workspace antes de crear flujos o revisar ejecuciones.", "app.layout.systemRuns": "Ejecuciones del sistema", "app.layout.systemScheduling": "Programación del sistema", "app.layout.systems": "Sistemas", "app.layout.tag": "Workspace → Sistema → Flujos + Entornos → Ejecuciones", "app.layout.validationReview": "Revisión de validación", "app.layout.workspace": "Workspace", "app.layout.workspaceSettings": "Ajustes del workspace", "app.settings.language.description": "Elige el idioma de la interfaz usado en este navegador.", "app.settings.language.title": "Idioma", "app.settings.language.english": "Inglés", "app.settings.language.hebrew": "Hebreo", "app.settings.language.hindi": "Hindi", "app.settings.language.spanish": "Español", "app.settings.language.groupAria": "Elegir idioma de la interfaz", "app.settings.language.switcherAria": "Idioma de la interfaz", "app.settings.user.description": "Controla preferencias de revisión específicas de este dispositivo solo para tu cuenta.", "app.settings.user.eyebrow": "Ajustes de usuario", "app.settings.user.title": "Preferencias personales", "app.settings.user.appearance.description": "Elige el tema de color usado en FidesLayer en este dispositivo.", "app.settings.user.appearance.title": "Apariencia", "app.settings.user.debugging.description": "Visibilidad de detalles internos de runtime solo para desarrolladores.", "app.settings.user.debugging.title": "Depuración", "app.settings.userSettings": "Ajustes de usuario", "app.settings.account.deleteTitle": "Eliminar cuenta", "app.settings.account.deleteDescription": "Elimina permanentemente tus datos de FidesLayer y tu cuenta de Auth0. Esta acción no se puede deshacer.", "app.settings.account.deleteAction": "Eliminar mi cuenta", "app.settings.account.deleteConfirmTitle": "¿Seguro que quieres eliminar tu cuenta?", "app.settings.account.deleteConfirmDescription": "Se eliminarán permanentemente todo el acceso a la cuenta y los datos guardados del workspace.", "app.settings.account.confirmDelete": "Eliminar cuenta permanentemente", "app.settings.account.cancel": "Cancelar", "app.settings.account.deleting": "Eliminando cuenta…", "app.settings.account.deleteError": "No pudimos eliminar tu cuenta. Inténtalo de nuevo.", "app.theme.dark": "Oscuro", "app.theme.groupAria": "Elegir tema de color", "app.theme.label": "Tema", "app.theme.light": "Claro", "app.theme.switcherAria": "Modo de tema",
  },
  hi: { ...AUTH_CALLBACK_TRANSLATIONS.hi, ...ADDITIONAL_TRANSLATIONS.hi, ...WORKFLOW_TRANSLATIONS.hi, ...SETUP_DESCRIPTION_TRANSLATIONS.hi, ...ONBOARDING_TRANSLATIONS.hi, ...WORKSPACE_REPORT_TRANSLATIONS.hi, ...AGENT_TRANSLATIONS.hi, "app.auth.checkingSession.detail": "FidesLayer तक सुरक्षित पहुंच तैयार की जा रही है।", "app.auth.checkingSession.title": "आपके सत्र की जाँच हो रही है", "app.auth.config.detail": "संरक्षित उत्पाद यूआई परोसने से पहले {missing} सेट करें।", "app.auth.config.title": "Auth0 कॉन्फ़िगरेशन आवश्यक है", "app.auth.error.title": "प्रमाणीकरण विफल होना", "app.auth.passwordless.codeHint": "इसे आने में कुछ सेकंड लग सकते हैं. अपना स्पैम फ़ोल्डर भी जांचें.", "app.auth.passwordless.codeSentTo": "कोड भेजा गया", "app.auth.passwordless.codeLabel": "सत्यापन कोड", "app.auth.passwordless.differentEmail": "किसी भिन्न ईमेल का उपयोग करें", "app.auth.passwordless.emailHint": "अपने FidesLayer खाते से जुड़े ईमेल का उपयोग करें।", "app.auth.passwordless.emailLabel": "मेल पता", "app.auth.passwordless.progress": "साइन-इन प्रगति पर है", "app.auth.passwordless.resend": "पुन: कोड भेजे", "app.auth.passwordless.sendCode": "सत्यापन कोड भेजें", "app.auth.passwordless.verify": "सत्यापित करें", "app.auth.passwordless.verifyAndContinue": "सत्यापित करें और जारी रखें", "app.auth.passwordless.verifyDetail": "जारी रखने के लिए हमारे द्वारा भेजा गया छह अंकों का कोड दर्ज करें।", "app.auth.passwordless.verifyTitle": "अपने ईमेल की जाँच करें", "app.auth.signIn.action": "Auth0 के साथ जारी रखें", "app.auth.signIn.detail": "संरक्षित प्रवाह, रन, साक्ष्य और कार्यक्षेत्र सेटिंग्स तक पहुंचने के लिए अपने Auth0 खाते का उपयोग करें।", "app.auth.signIn.title": "फ़ाइड्सलेयर में साइन इन करें", "app.auth.signedIn": "साइन इन किया गया", "app.auth.signOut": "साइन आउट", "app.auth.surface": "सुरक्षित पहुंच", "app.layout.activeSystem": "सक्रिय प्रणाली", "app.layout.confidenceSpeedometer": "आत्मविश्वास स्पीडोमीटर", "app.layout.newFlow": "+ नया प्रवाह", "app.layout.create": "बनाएं", "app.layout.createMenuAria": "मेनू बनाएं", "app.layout.createSystem": "सिस्टम बनाएं", "app.layout.createFlow": "प्रवाह बनाएँ", "app.layout.createReport": "रिपोर्ट बनाएं", "app.layout.createRun": "रन बनाएं", "app.layout.workspaceTransfer": "कार्यस्थल स्थानांतरण", "app.layout.exportWorkspace": "कार्यक्षेत्र निर्यात करें", "app.layout.importWorkspace": "कार्यक्षेत्र आयात करें", "app.layout.importingWorkspace": "कार्यस्थान आयात किया जा रहा है...", "app.layout.profile": "प्रोफ़ाइल", "app.layout.profileAria": "प्रोफ़ाइल मेनू खोलें", "app.layout.selectSystem": "एक सिस्टम चुनें", "app.layout.systemFlows": "सिस्टम प्रवाह", "app.layout.systemRequired": "फ़्लो बनाने या रन की समीक्षा करने से पहले कार्यस्थान होम पर एक सिस्टम का चयन करें।", "app.layout.systemRuns": "सिस्टम चलता है", "app.layout.systemScheduling": "सिस्टम शेड्यूलिंग", "app.layout.systems": "प्रणाली", "app.layout.tag": "कार्यक्षेत्र → सिस्टम → प्रवाह + वातावरण → रन", "app.layout.validationReview": "सत्यापन समीक्षा", "app.layout.workspace": "कार्यस्थान", "app.layout.workspaceSettings": "कार्यस्थल सेटिंग्स", "app.settings.language.description": "इस ब्राउज़र में उपयोग की जाने वाली इंटरफ़ेस भाषा चुनें।", "app.settings.language.title": "भाषा", "app.settings.language.english": "अंग्रेज़ी", "app.settings.language.hebrew": "यहूदी", "app.settings.language.hindi": "हिन्दी", "app.settings.language.spanish": "स्पैनिश", "app.settings.language.groupAria": "इंटरफ़ेस भाषा चुनें", "app.settings.language.switcherAria": "इंटरफ़ेस भाषा", "app.settings.user.description": "केवल अपने खाते के लिए डिवाइस-विशिष्ट समीक्षा प्राथमिकताओं को नियंत्रित करें।", "app.settings.user.eyebrow": "उपयोगकर्ता सेटिंग्स", "app.settings.user.title": "व्यक्तिगत प्राथमिकताएँ", "app.settings.user.appearance.description": "इस डिवाइस पर FidesLayer में उपयोग की जाने वाली रंग थीम चुनें।", "app.settings.user.appearance.title": "उपस्थिति", "app.settings.user.debugging.description": "रनटाइम आंतरिक के लिए केवल डेवलपर दृश्यता।", "app.settings.user.debugging.title": "डिबगिंग", "app.settings.userSettings": "उपयोगकर्ता सेटिंग्स", "app.settings.account.deleteTitle": "खाता हटा दो", "app.settings.account.deleteDescription": "अपने FidesLayer डेटा और Auth0 खाते को स्थायी रूप से हटा दें। इसे असंपादित नहीं किया जा सकता है।", "app.settings.account.deleteAction": "मेरा एकाउंट हटा दो", "app.settings.account.deleteConfirmTitle": "क्या आप इस खाते को हटाने के लिए सुनिश्चित हैं?", "app.settings.account.deleteConfirmDescription": "सभी खाता पहुंच और सहेजे गए कार्यस्थान डेटा को स्थायी रूप से हटा दिया जाएगा।", "app.settings.account.confirmDelete": "खाता स्थायी रूप से हटाएँ", "app.settings.account.cancel": "रद्द करना", "app.settings.account.deleting": "खाता हटाया जा रहा है...", "app.settings.account.deleteError": "हम आपका खाता नहीं हटा सके. कृपया पुन: प्रयास करें।", "app.theme.dark": "अँधेरा", "app.theme.groupAria": "रंग थीम चुनें", "app.theme.label": "विषय", "app.theme.light": "रोशनी", "app.theme.switcherAria": "थीम मोड"
  },
  he: {
    ...AUTH_CALLBACK_TRANSLATIONS.he, ...ADDITIONAL_TRANSLATIONS.he, ...WORKFLOW_TRANSLATIONS.he, ...SETUP_DESCRIPTION_TRANSLATIONS.he, ...ONBOARDING_TRANSLATIONS.he, ...WORKSPACE_REPORT_TRANSLATIONS.he, ...AGENT_TRANSLATIONS.he, "app.auth.checkingSession.detail": "מכין גישה מאובטחת ל־FidesLayer.", "app.auth.checkingSession.title": "בודק את ההפעלה שלך", "app.auth.config.detail": "יש להגדיר את {missing} לפני הצגת ממשק המוצר המוגן.", "app.auth.config.title": "נדרשת הגדרת Auth0", "app.auth.error.title": "האימות נכשל", "app.auth.signIn.action": "המשך עם Auth0", "app.auth.signIn.detail": "השתמש/י בחשבון Auth0 שלך כדי לגשת לזרימות, הרצות, ראיות והגדרות workspace מוגנות.", "app.auth.signIn.title": "כניסה ל־FidesLayer", "app.auth.passwordless.codeHint": "הקוד עשוי להגיע תוך כמה שניות. יש לבדוק גם בתיקיית הספאם.", "app.auth.passwordless.codeSentTo": "הקוד נשלח אל", "app.auth.passwordless.codeLabel": "קוד אימות", "app.auth.passwordless.differentEmail": "שימוש בכתובת אימייל אחרת", "app.auth.passwordless.emailHint": "יש להשתמש באימייל המקושר לחשבון FidesLayer.", "app.auth.passwordless.emailLabel": "כתובת אימייל", "app.auth.passwordless.progress": "התקדמות הכניסה", "app.auth.passwordless.resend": "שליחת קוד מחדש", "app.auth.passwordless.sendCode": "שליחת קוד אימות", "app.auth.passwordless.verify": "אימות", "app.auth.passwordless.verifyAndContinue": "אימות והמשך", "app.auth.passwordless.verifyDetail": "יש להזין את הקוד בן שש הספרות שנשלח כדי להמשיך.", "app.auth.passwordless.verifyTitle": "יש לבדוק את האימייל", "app.auth.signedIn": "מחובר", "app.auth.signOut": "התנתקות", "app.auth.surface": "גישה מאובטחת", "app.layout.activeSystem": "מערכת פעילה", "app.layout.confidenceSpeedometer": "מד מהירות ביטחון", "app.layout.newFlow": "+ זרימה חדשה", "app.layout.create": "יצירה", "app.layout.createMenuAria": "תפריט יצירה", "app.layout.createSystem": "יצירת מערכת", "app.layout.createFlow": "יצירת זרימה", "app.layout.createReport": "יצירת דוח", "app.layout.createRun": "יצירת הרצה", "app.layout.workspaceTransfer": "העברת סביבת עבודה", "app.layout.exportWorkspace": "ייצוא סביבת עבודה", "app.layout.importWorkspace": "ייבוא סביבת עבודה", "app.layout.importingWorkspace": "מייבא סביבת עבודה…", "app.layout.profile": "פרופיל", "app.layout.profileAria": "פתיחת תפריט הפרופיל", "app.layout.selectSystem": "בחר/י מערכת", "app.layout.systemFlows": "זרימות מערכת", "app.layout.systemRequired": "יש לבחור מערכת בדף הבית של סביבת העבודה לפני יצירת זרימות או סקירת הרצות.", "app.layout.systemRuns": "הרצות מערכת", "app.layout.systemScheduling": "תזמון מערכת", "app.layout.systems": "מערכות", "app.layout.tag": "סביבת עבודה ← מערכת ← זרימות + סביבות ← הרצות", "app.layout.validationReview": "סקירת ולידציה", "app.layout.workspace": "סביבת עבודה", "app.layout.workspaceSettings": "הגדרות workspace", "app.settings.language.description": "בחר/י את שפת הממשק המשמשת בדפדפן הזה.", "app.settings.language.title": "שפה", "app.settings.language.english": "אנגלית", "app.settings.language.hebrew": "עברית", "app.settings.language.hindi": "הינדי", "app.settings.language.spanish": "ספרדית", "app.settings.language.groupAria": "בחירת שפת הממשק", "app.settings.language.switcherAria": "שפת הממשק", "app.settings.user.description": "ניהול העדפות סקירה הספציפיות למכשיר שלך בלבד.", "app.settings.user.eyebrow": "הגדרות משתמש", "app.settings.user.title": "העדפות אישיות", "app.settings.user.appearance.description": "בחירת ערכת הצבעים המשמשת ב־FidesLayer במכשיר הזה.", "app.settings.user.appearance.title": "מראה", "app.settings.user.debugging.description": "נראות פנימית של סביבת הריצה למפתחים בלבד.", "app.settings.user.debugging.title": "ניפוי שגיאות", "app.settings.userSettings": "הגדרות משתמש", "app.settings.account.deleteTitle": "מחיקת חשבון", "app.settings.account.deleteDescription": "מחיקה לצמיתות של נתוני FidesLayer ושל חשבון Auth0 שלך. אי אפשר לבטל פעולה זו.", "app.settings.account.deleteAction": "מחיקת החשבון שלי", "app.settings.account.deleteConfirmTitle": "למחוק את החשבון שלך?", "app.settings.account.deleteConfirmDescription": "כל הגישה לחשבון ונתוני סביבת העבודה השמורים יימחקו לצמיתות.", "app.settings.account.confirmDelete": "מחיקת החשבון לצמיתות", "app.settings.account.cancel": "ביטול", "app.settings.account.deleting": "החשבון נמחק…", "app.settings.account.deleteError": "לא הצלחנו למחוק את החשבון. יש לנסות שוב.", "app.theme.dark": "כהה", "app.theme.groupAria": "בחירת ערכת צבעים", "app.theme.label": "ערכת נושא", "app.theme.light": "בהיר", "app.theme.switcherAria": "מצב ערכת נושא",
  },
};
