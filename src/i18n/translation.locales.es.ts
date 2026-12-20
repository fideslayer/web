import { PLUGIN_TRANSLATIONS_LOCALES } from "../app/dynamic-dashboard/plugins/plugin-translations.locales";
import { AUTH_CALLBACK_TRANSLATIONS_LOCALES } from "../auth/callback/auth-callback.translation.locales";
import { ADDITIONAL_TRANSLATIONS_LOCALES } from "./additional.translation.locales";
import { WORKFLOW_TRANSLATIONS_LOCALES } from "./workflow.translation.locales";
import { SETUP_DESCRIPTION_TRANSLATIONS_LOCALES } from "./setup-description.translation.locales";
import { ONBOARDING_TRANSLATIONS_LOCALES } from "./onboarding.translation.locales";
import { WORKSPACE_REPORT_TRANSLATIONS_LOCALES } from "./workspace-report/workspace-report.translation.locales";
import { AGENT_TRANSLATIONS_LOCALES } from "./agent.translation.locales";

export const TRANSLATIONS_LOCALES_ES = {
  ...PLUGIN_TRANSLATIONS_LOCALES.es,
  ...AUTH_CALLBACK_TRANSLATIONS_LOCALES.es,
  ...ADDITIONAL_TRANSLATIONS_LOCALES.es,
  ...WORKFLOW_TRANSLATIONS_LOCALES.es,
  ...SETUP_DESCRIPTION_TRANSLATIONS_LOCALES.es,
  ...ONBOARDING_TRANSLATIONS_LOCALES.es,
  ...WORKSPACE_REPORT_TRANSLATIONS_LOCALES.es,
  ...AGENT_TRANSLATIONS_LOCALES.es,
  "app.auth.checkingSession.detail": "Preparando acceso seguro a FidesLayer.",
  "app.auth.checkingSession.title": "Verificando tu sesión",
  "app.auth.config.detail":
    "Configura {missing} antes de servir la interfaz protegida del producto.",
  "app.auth.config.missingSettings": "Ajustes faltantes",
  "app.auth.config.missingStatus": "Falta",
  "app.auth.config.section": "Configuración",
  "app.auth.config.title": "Se requiere configuración de Auth0",
  "app.auth.error.title": "Falló la autenticación",
  "app.auth.signIn.action": "Continuar con Auth0",
  "app.auth.signIn.oidcAction": "Inicia sesión con tu proveedor de identidad",
  "app.auth.signIn.detail":
    "Usa tu cuenta de Auth0 para acceder a flujos, ejecuciones, evidencia y ajustes del workspace.",
  "app.auth.signIn.title": "Inicia sesión en FidesLayer",
  "app.auth.passwordless.codeHint":
    "El código puede tardar unos segundos. Revisa también la carpeta de spam.",
  "app.auth.passwordless.codeSentTo": "Código enviado a",
  "app.auth.passwordless.codeLabel": "Código de verificación",
  "app.auth.passwordless.differentEmail": "Usar otro correo electrónico",
  "app.auth.passwordless.emailHint":
    "Usa el correo vinculado a tu cuenta de FidesLayer.",
  "app.auth.passwordless.emailLabel": "Dirección de correo electrónico",
  "app.auth.passwordless.progress": "Progreso de inicio de sesión",
  "app.auth.passwordless.resend": "Reenviar código",
  "app.auth.passwordless.sendCode": "Enviar código de verificación",
  "app.auth.passwordless.verify": "Verificar",
  "app.auth.passwordless.verifyAndContinue": "Verificar y continuar",
  "app.auth.passwordless.verifyDetail":
    "Introduce el código de seis dígitos que enviamos para continuar.",
  "app.auth.passwordless.verifyTitle": "Revisa tu correo",
  "app.auth.signedIn": "Sesión iniciada",
  "app.auth.signOut": "Cerrar sesión",
  "app.auth.surface": "Acceso seguro",
  "app.layout.activeSystem": "Sistema activo",
  "app.layout.confidenceSpeedometer": "Velocímetro de confianza",
  "app.layout.newFlow": "+ Nuevo flujo",
  "app.layout.create": "Crear",
  "app.layout.createMenuAria": "Menú de creación",
  "app.layout.createIn": "Crear en {name}",
  "app.layout.accountSettings": "Ajustes de la cuenta",
  "app.layout.createSystem": "Crear sistema",
  "app.layout.createFlow": "Crear flujo",
  "app.layout.createReport": "Crear informe",
  "app.layout.createRun": "Crear ejecución",
  "app.layout.workspaceTransfer": "Transferencia del espacio de trabajo",
  "app.layout.exportWorkspace": "Exportar espacio de trabajo",
  "app.layout.importWorkspace": "Importar espacio de trabajo",
  "app.layout.importingWorkspace": "Importando espacio de trabajo…",
  "app.layout.profile": "Perfil",
  "app.layout.profileAria": "Abrir menú de perfil",
  "app.layout.selectSystem": "Selecciona un sistema",
  "app.layout.systemFlows": "Flujos del sistema",
  "app.layout.systemRequired":
    "Selecciona un sistema en el inicio del workspace antes de crear flujos o revisar ejecuciones.",
  "app.layout.systemRuns": "Ejecuciones del sistema",
  "app.layout.systems": "Sistemas",
  "app.layout.tag": "Workspace → Sistema → Flujos + Entornos → Ejecuciones",
  "app.layout.validationReview": "Revisión de validación",
  "app.layout.workspace": "Workspace",
  "app.layout.workspaceSettings": "Ajustes del workspace",
  "app.settings.language.description":
    "Elige el idioma de la interfaz usado en este navegador.",
  "app.settings.language.title": "Idioma",
  "app.settings.language.english": "Inglés",
  "app.settings.language.hebrew": "Hebreo",
  "app.settings.language.hindi": "Hindi",
  "app.settings.language.spanish": "Español",
  "app.settings.language.groupAria": "Elegir idioma de la interfaz",
  "app.settings.language.switcherAria": "Idioma de la interfaz",
  "app.settings.user.description":
    "Controla preferencias de revisión específicas de este dispositivo solo para tu cuenta.",
  "app.settings.user.eyebrow": "Ajustes de usuario",
  "app.settings.user.title": "Preferencias personales",
  "app.settings.user.appearance.description":
    "Elige el tema de color usado en FidesLayer en este dispositivo.",
  "app.settings.user.appearance.title": "Apariencia",
  "app.settings.user.debugging.description":
    "Visibilidad de detalles internos de runtime solo para desarrolladores.",
  "app.settings.user.debugging.title": "Depuración",
  "app.settings.userSettings": "Ajustes de usuario",
  "app.settings.account.deleteTitle": "Eliminar cuenta",
  "app.settings.account.deleteDescription":
    "Elimina permanentemente tus datos de FidesLayer y tu cuenta de Auth0. Esta acción no se puede deshacer.",
  "app.settings.account.deleteAction": "Eliminar mi cuenta",
  "app.settings.account.deleteConfirmTitle":
    "¿Seguro que quieres eliminar tu cuenta?",
  "app.settings.account.deleteConfirmDescription":
    "Se eliminarán permanentemente todo el acceso a la cuenta y los datos guardados del workspace.",
  "app.settings.account.confirmDelete": "Eliminar cuenta permanentemente",
  "app.settings.account.cancel": "Cancelar",
  "app.settings.account.deleting": "Eliminando cuenta…",
  "app.settings.account.deleteError":
    "No pudimos eliminar tu cuenta. Inténtalo de nuevo.",
  "app.theme.dark": "Oscuro",
  "app.theme.groupAria": "Elegir tema de color",
  "app.theme.label": "Tema",
  "app.theme.light": "Claro",
  "app.theme.switcherAria": "Modo de tema",
};
