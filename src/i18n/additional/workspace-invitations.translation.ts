// cspell:disable

export const WORKSPACE_INVITATION_TRANSLATIONS = {
  en: {
    "ui.settings.workspaceMembersTitle": "Workspace members",
    "ui.settings.workspaceMembersDescription":
      "Invite people to join this workspace and manage pending invitations.",
    "ui.settings.invitationsPendingTitle": "Invitations are pending",
    "ui.settings.invitationsPendingNotice":
      "Invitations remain pending until the invited person accepts with this exact verified email address. Email delivery is not available in this release.",
    "ui.settings.invitationEmail": "Email address",
    "ui.settings.invitationEmailPlaceholder": "person@example.com",
    "ui.settings.invitationRole": "Workspace role",
    "ui.settings.invitationRoleOwner": "Owner",
    "ui.settings.invitationRoleMember": "Member",
    "ui.settings.createInvitation": "Create invitation",
    "ui.settings.invitationCreateError": "We could not create the invitation.",
    "ui.settings.invitationRevokeError": "We could not revoke the invitation.",
    "ui.settings.invitationsLoading": "Loading invitations…",
    "ui.settings.invitationStatusPending": "Pending",
    "ui.settings.revokeInvitation": "Revoke",
    "ui.settings.noPendingInvitations": "There are no pending invitations.",
  },
  hi: {
    "ui.settings.workspaceMembersTitle": "कार्यस्थान सदस्य",
    "ui.settings.workspaceMembersDescription":
      "लोगों को इस कार्यस्थान में शामिल होने के लिए आमंत्रित करें और लंबित निमंत्रण प्रबंधित करें।",
    "ui.settings.invitationsPendingTitle": "निमंत्रण लंबित हैं",
    "ui.settings.invitationsPendingNotice":
      "निमंत्रण तब तक लंबित रहते हैं जब तक आमंत्रित व्यक्ति इसी सत्यापित ईमेल पते से स्वीकार नहीं करता। इस रिलीज़ में ईमेल वितरण उपलब्ध नहीं है।",
    "ui.settings.invitationEmail": "ईमेल पता",
    "ui.settings.invitationEmailPlaceholder": "person@example.com",
    "ui.settings.invitationRole": "कार्यस्थान भूमिका",
    "ui.settings.invitationRoleOwner": "स्वामी",
    "ui.settings.invitationRoleMember": "सदस्य",
    "ui.settings.createInvitation": "निमंत्रण बनाएँ",
    "ui.settings.invitationCreateError": "हम निमंत्रण नहीं बना सके।",
    "ui.settings.invitationRevokeError": "हम निमंत्रण रद्द नहीं कर सके।",
    "ui.settings.invitationsLoading": "निमंत्रण लोड हो रहे हैं…",
    "ui.settings.invitationStatusPending": "लंबित",
    "ui.settings.revokeInvitation": "रद्द करें",
    "ui.settings.noPendingInvitations": "कोई लंबित निमंत्रण नहीं है।",
  },
  es: {
    "ui.settings.workspaceMembersTitle": "Miembros del workspace",
    "ui.settings.workspaceMembersDescription":
      "Invita a personas a este workspace y gestiona las invitaciones pendientes.",
    "ui.settings.invitationsPendingTitle": "Las invitaciones están pendientes",
    "ui.settings.invitationsPendingNotice":
      "Las invitaciones permanecen pendientes hasta que la persona invitada acepte con esta dirección de correo verificada exacta. La entrega de correo no está disponible en esta versión.",
    "ui.settings.invitationEmail": "Dirección de correo",
    "ui.settings.invitationEmailPlaceholder": "persona@ejemplo.com",
    "ui.settings.invitationRole": "Rol del workspace",
    "ui.settings.invitationRoleOwner": "Propietario",
    "ui.settings.invitationRoleMember": "Miembro",
    "ui.settings.createInvitation": "Crear invitación",
    "ui.settings.invitationCreateError": "No pudimos crear la invitación.",
    "ui.settings.invitationRevokeError": "No pudimos revocar la invitación.",
    "ui.settings.invitationsLoading": "Cargando invitaciones…",
    "ui.settings.invitationStatusPending": "Pendiente",
    "ui.settings.revokeInvitation": "Revocar",
    "ui.settings.noPendingInvitations": "No hay invitaciones pendientes.",
  },
  he: {
    "ui.settings.workspaceMembersTitle": "חברי סביבת העבודה",
    "ui.settings.workspaceMembersDescription":
      "הזמנת אנשים להצטרף לסביבת העבודה וניהול הזמנות ממתינות.",
    "ui.settings.invitationsPendingTitle": "ההזמנות ממתינות",
    "ui.settings.invitationsPendingNotice":
      "ההזמנות נשארות ממתינות עד שהאדם שהוזמן מקבל אותן עם כתובת האימייל המאומתת המדויקת הזו. משלוח אימייל אינו זמין בגרסה זו.",
    "ui.settings.invitationEmail": "כתובת אימייל",
    "ui.settings.invitationEmailPlaceholder": "person@example.com",
    "ui.settings.invitationRole": "תפקיד בסביבת העבודה",
    "ui.settings.invitationRoleOwner": "בעלים",
    "ui.settings.invitationRoleMember": "חבר",
    "ui.settings.createInvitation": "יצירת הזמנה",
    "ui.settings.invitationCreateError": "לא הצלחנו ליצור את ההזמנה.",
    "ui.settings.invitationRevokeError": "לא הצלחנו לבטל את ההזמנה.",
    "ui.settings.invitationsLoading": "טוען הזמנות…",
    "ui.settings.invitationStatusPending": "ממתינה",
    "ui.settings.revokeInvitation": "ביטול",
    "ui.settings.noPendingInvitations": "אין הזמנות ממתינות.",
  },
} as const;

export type WorkspaceInvitationTranslationKey =
  keyof typeof WORKSPACE_INVITATION_TRANSLATIONS.en;
