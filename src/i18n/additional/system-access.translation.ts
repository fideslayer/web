// cspell:disable

export const SYSTEM_ACCESS_TRANSLATIONS = {
  en: {
    "ui.system.accessTitle": "System access",
    "ui.system.accessDescription":
      "Give teammates a role for this System. Access remains limited to explicit members.",
    "ui.system.accessLoading": "Loading System members…",
    "ui.system.accessReadinessLoading": "Loading access summary…",
    "ui.system.accessReadinessUnavailable":
      "Access summary is unavailable right now.",
    "ui.system.accessReadinessCount":
      "{count} teammates have explicit access to this System.",
    "ui.system.accessRoleSummary":
      "Owners: {owners} · Managers: {managers} · Viewers: {viewers}",
    "ui.system.accessReview": "Manage access",
    "ui.system.accessLoadError": "System members could not be loaded",
    "ui.system.accessLoadErrorDescription":
      "Check your connection and try again. Existing access has not changed.",
    "ui.system.accessEmpty": "No teammates have access to this System yet.",
    "ui.system.accessUserIdLabel": "Teammate user ID",
    "ui.system.accessUserIdPlaceholder": "auth0|teammate-id",
    "ui.system.accessUserRequired": "Enter a teammate user ID.",
    "ui.system.accessRoleLabel": "Role",
    "ui.system.accessRoleFor": "Role for {userId}",
    "ui.system.accessRoleOwner": "Owner",
    "ui.system.accessRoleManager": "Manager",
    "ui.system.accessRoleViewer": "Viewer",
    "ui.system.accessAdd": "Add teammate",
    "ui.system.accessRemove": "Remove access",
    "ui.system.accessMemberAdded": "Teammate access saved.",
    "ui.system.accessRoleSaved": "Teammate role saved.",
    "ui.system.accessMemberRemoved": "Teammate access removed.",
    "ui.system.accessSaveError":
      "The teammate role could not be saved. Try again.",
    "ui.system.accessRemoveError":
      "The teammate could not be removed. Try again.",
  },
  hi: {
    "ui.system.accessTitle": "सिस्टम एक्सेस",
    "ui.system.accessDescription":
      "इस सिस्टम के लिए टीम के साथियों को भूमिका दें। एक्सेस केवल स्पष्ट सदस्यों तक सीमित रहता है।",
    "ui.system.accessLoading": "सिस्टम सदस्य लोड हो रहे हैं…",
    "ui.system.accessReadinessLoading": "एक्सेस सारांश लोड हो रहा है…",
    "ui.system.accessReadinessUnavailable": "एक्सेस सारांश अभी उपलब्ध नहीं है।",
    "ui.system.accessReadinessCount":
      "{count} टीम साथियों के पास इस सिस्टम का स्पष्ट एक्सेस है।",
    "ui.system.accessRoleSummary":
      "मालिक: {owners} · प्रबंधक: {managers} · दर्शक: {viewers}",
    "ui.system.accessReview": "एक्सेस प्रबंधित करें",
    "ui.system.accessLoadError": "सिस्टम सदस्य लोड नहीं हो सके",
    "ui.system.accessLoadErrorDescription":
      "अपना कनेक्शन जांचें और फिर कोशिश करें। मौजूदा एक्सेस नहीं बदला है।",
    "ui.system.accessEmpty":
      "अभी तक किसी टीम सदस्य के पास इस सिस्टम का एक्सेस नहीं है।",
    "ui.system.accessUserIdLabel": "टीम सदस्य यूज़र आईडी",
    "ui.system.accessUserIdPlaceholder": "auth0|teammate-id",
    "ui.system.accessUserRequired": "टीम सदस्य की यूज़र आईडी दर्ज करें।",
    "ui.system.accessRoleLabel": "भूमिका",
    "ui.system.accessRoleFor": "{userId} की भूमिका",
    "ui.system.accessRoleOwner": "मालिक",
    "ui.system.accessRoleManager": "प्रबंधक",
    "ui.system.accessRoleViewer": "दर्शक",
    "ui.system.accessAdd": "टीम सदस्य जोड़ें",
    "ui.system.accessRemove": "एक्सेस हटाएं",
    "ui.system.accessMemberAdded": "टीम सदस्य का एक्सेस सहेजा गया।",
    "ui.system.accessRoleSaved": "टीम सदस्य की भूमिका सहेजी गई।",
    "ui.system.accessMemberRemoved": "टीम सदस्य का एक्सेस हटा दिया गया।",
    "ui.system.accessSaveError":
      "टीम सदस्य की भूमिका सहेजी नहीं जा सकी। फिर कोशिश करें।",
    "ui.system.accessRemoveError":
      "टीम सदस्य को हटाया नहीं जा सका। फिर कोशिश करें।",
  },
  es: {
    "ui.system.accessTitle": "Acceso al sistema",
    "ui.system.accessDescription":
      "Asigna un rol a los miembros del equipo para este sistema. El acceso se limita a miembros explícitos.",
    "ui.system.accessLoading": "Cargando miembros del sistema…",
    "ui.system.accessReadinessLoading": "Cargando el resumen de acceso…",
    "ui.system.accessReadinessUnavailable":
      "El resumen de acceso no está disponible ahora mismo.",
    "ui.system.accessReadinessCount":
      "{count} compañeros tienen acceso explícito a este sistema.",
    "ui.system.accessRoleSummary":
      "Propietarios: {owners} · Administradores: {managers} · Lectores: {viewers}",
    "ui.system.accessReview": "Gestionar acceso",
    "ui.system.accessLoadError":
      "No se pudieron cargar los miembros del sistema",
    "ui.system.accessLoadErrorDescription":
      "Comprueba tu conexión e inténtalo de nuevo. El acceso existente no ha cambiado.",
    "ui.system.accessEmpty":
      "Ningún miembro del equipo tiene acceso a este sistema todavía.",
    "ui.system.accessUserIdLabel": "ID de usuario del compañero",
    "ui.system.accessUserIdPlaceholder": "auth0|teammate-id",
    "ui.system.accessUserRequired":
      "Introduce el ID de usuario de un compañero.",
    "ui.system.accessRoleLabel": "Rol",
    "ui.system.accessRoleFor": "Rol de {userId}",
    "ui.system.accessRoleOwner": "Propietario",
    "ui.system.accessRoleManager": "Administrador",
    "ui.system.accessRoleViewer": "Lector",
    "ui.system.accessAdd": "Añadir compañero",
    "ui.system.accessRemove": "Quitar acceso",
    "ui.system.accessMemberAdded": "El acceso del compañero se guardó.",
    "ui.system.accessRoleSaved": "El rol del compañero se guardó.",
    "ui.system.accessMemberRemoved": "El acceso del compañero se eliminó.",
    "ui.system.accessSaveError":
      "No se pudo guardar el rol del compañero. Inténtalo de nuevo.",
    "ui.system.accessRemoveError":
      "No se pudo eliminar al compañero. Inténtalo de nuevo.",
  },
  he: {
    "ui.system.accessTitle": "גישה למערכת",
    "ui.system.accessDescription":
      "אפשר להקצות לחברי הצוות תפקיד עבור מערכת זו. הגישה מוגבלת לחברים שהוגדרו במפורש.",
    "ui.system.accessLoading": "טוען חברי מערכת…",
    "ui.system.accessReadinessLoading": "טוען סיכום גישה…",
    "ui.system.accessReadinessUnavailable": "סיכום הגישה אינו זמין כעת.",
    "ui.system.accessReadinessCount":
      "ל-{count} חברי צוות יש גישה מפורשת למערכת זו.",
    "ui.system.accessRoleSummary":
      "בעלים: {owners} · מנהלים: {managers} · צופים: {viewers}",
    "ui.system.accessReview": "ניהול גישה",
    "ui.system.accessLoadError": "לא ניתן היה לטעון את חברי המערכת",
    "ui.system.accessLoadErrorDescription":
      "יש לבדוק את החיבור ולנסות שוב. הגישה הקיימת לא השתנתה.",
    "ui.system.accessEmpty": "עדיין אין חברי צוות עם גישה למערכת זו.",
    "ui.system.accessUserIdLabel": "מזהה משתמש של חבר צוות",
    "ui.system.accessUserIdPlaceholder": "auth0|teammate-id",
    "ui.system.accessUserRequired": "יש להזין מזהה משתמש של חבר צוות.",
    "ui.system.accessRoleLabel": "תפקיד",
    "ui.system.accessRoleFor": "תפקיד עבור {userId}",
    "ui.system.accessRoleOwner": "בעלים",
    "ui.system.accessRoleManager": "מנהל",
    "ui.system.accessRoleViewer": "צופה",
    "ui.system.accessAdd": "הוספת חבר צוות",
    "ui.system.accessRemove": "הסרת גישה",
    "ui.system.accessMemberAdded": "הגישה של חבר הצוות נשמרה.",
    "ui.system.accessRoleSaved": "תפקיד חבר הצוות נשמר.",
    "ui.system.accessMemberRemoved": "הגישה של חבר הצוות הוסרה.",
    "ui.system.accessSaveError":
      "לא ניתן היה לשמור את תפקיד חבר הצוות. נסו שוב.",
    "ui.system.accessRemoveError": "לא ניתן היה להסיר את חבר הצוות. נסו שוב.",
  },
} as const;
