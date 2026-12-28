import type { McpAuthorizationCopy } from "./mcp-authorization-copy.en";

export const es: McpAuthorizationCopy = {
  brand: "FidesLayer",
  noWorkspaceStatus: "Sin espacio de trabajo",
  noWorkspaceTitle: "Crea primero un espacio de trabajo",
  noWorkspaceDescription:
    "Un agente accede a un solo espacio de trabajo. Todavía no tienes ninguno. Crea uno y conecta el agente de nuevo.",
  noWorkspaceAction: "Crear un espacio de trabajo",
  workspacesLoading: "Revisando tus espacios de trabajo…",
  workspacesError:
    "No pudimos revisar tus espacios de trabajo. Inténtalo de nuevo.",
  workspacesRetry: "Reintentar",
  approveLabel: "Aprobar acceso del agente",
  limitedRecommended: "Se recomienda limitado",
  allowTitle: "¿Permitir que esta app use FidesLayer?",
  allowTitleNamed: "¿Permitir que {client} use FidesLayer?",
  sectionWho: "Quién y dónde",
  sectionWhat: "Qué puede hacer",
  appLabel: "App",
  appUnnamed: "Esta app",
  appNameNote: "Nombre dado por la app. FidesLayer no puede verificarlo.",
  accessGoesTo: "El acceso va a",
  accessThisComputer: "Este equipo · {target}",
  accessGoesToNote:
    "Solo una app que se ejecuta en este equipo recibe el acceso.",
  signedInAs: "Sesión iniciada como",
  notYouSignOut: "¿No eres tú? Cerrar sesión",
  workspacesLabel: "Espacios de trabajo",
  systemsLabel: "{workspace} · Sistemas",
  allSystems: "Todos los sistemas",
  removeWorkspace: "Quitar",
  addWorkspace: "+ Añadir espacio de trabajo",
  addWorkspaceUnavailable: "Añadir un espacio de trabajo aún no es posible.",
  presetLimited: "Limitado",
  presetLimitedLines: [
    "Ve Flujos, Ejecuciones e informes.",
    "Inicia y termina pruebas.",
    "Solo staging y vista previa.",
  ],
  presetSameAsYou: "Igual que tú",
  presetSameAsYouLines: ["Todo lo que puedes hacer.", "Sigue tu acceso."],
  sameAsYouRisk: "Incluye producción y aprobaciones",
  customize: "Personalizar por espacio de trabajo y sistema",
  customizeUnavailable: "El acceso por espacio de trabajo aún no es posible.",
  itCannot: "No puede",
  itCannotBody:
    "Puede hacer más de lo que puedes tú. Si tu acceso se reduce, su acceso también se reduce.",
  footerNote:
    "Después de Permitir, vuelves a la app. Puedes quitar el acceso en cualquier momento en Ajustes → Agentes conectados.",
  footerNoteNamed:
    "Después de Permitir, vuelves a {client}. Puedes quitar el acceso en cualquier momento en Ajustes → Agentes conectados.",
  deny: "Rechazar",
  allow: "Permitir",
  invalidStatus: "Solicitud no válida",
  invalidTitle: "Esta solicitud no se puede aprobar",
  invalidDescription:
    "La app envió una solicitud que FidesLayer no acepta, así que no se compartió nada. Vuelve a conectar desde la app.",
  expiredStatus: "Enlace caducado",
  expiredTitle: "Esta solicitud caducó",
  expiredDescription:
    "No se compartió nada. Empieza de nuevo desde la app: en Claude Code, ejecuta /mcp.",
  expiredAction: "Abrir FidesLayer",
};
