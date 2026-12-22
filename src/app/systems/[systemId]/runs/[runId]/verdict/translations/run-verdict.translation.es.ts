// cspell:disable

export const RUN_VERDICT_TRANSLATIONS_ES = {
  "ui.runVerdict.verdictLabel": "Veredicto",
  "ui.runVerdict.subtitleRun": "Ejecución {runId}",
  "ui.runVerdict.confidence": "confianza",
  "ui.runVerdict.pendingReviewBody":
    "La ejecución terminó y espera una decisión de revisión.",
  "ui.runVerdict.noRunBody": "No existe una ejecución para este enlace.",
  "ui.runVerdict.notRunYetBody":
    "La ejecución está lista y aún no ha empezado.",
  "ui.runVerdict.gateLoadingBody":
    "Cargando el veredicto del registro para este commit.",
  "ui.runVerdict.gateErrorBody":
    "No se pudo cargar el veredicto del registro. Recarga la página para intentarlo de nuevo.",
  "ui.runVerdict.repositoryListFailed":
    "FidesLayer no pudo cargar los repositorios de este Sistema. Recarga la página. Si este Sistema enlaza más de un repositorio y el veredicto sigue fallando, revisa sus enlaces de repositorio en la configuración del Sistema.",
  "ui.runVerdict.progressLabel": "Progreso de la ejecución",
  "ui.runVerdict.phaseComplete": "Completada",
  "ui.runVerdict.liveLogLabel": "Registro en vivo",
  "ui.runVerdict.bugVideoCaption": "Video del error grabado por el agente",
  "ui.runVerdict.openRun": "Abrir ejecución",
  "ui.runVerdict.seeRunReport": "Ver el informe de la ejecución",
  "ui.runVerdict.promptText":
    "Abre la ejecución {runId} de FidesLayer y revisa su veredicto: {runUrl}",
  "ui.runVerdict.previewGoal":
    "Tu agente de IA abre la ejecución {runId} e informa de su veredicto.",
  "ui.runVerdict.previewPrompt": "Prompt",
  "ui.runVerdict.previewHint": "Haz clic para copiar",
  "ui.notApplicable.missing":
    "Ningún registro de no aplicable cubre este commit.",
  "ui.notApplicable.openPullRequest": "Abrir pull request",
  "ui.notApplicable.promptText":
    "Abre el pull request {repository} #{pr} y revisa el motivo de no aplicable en {url}.",
  "ui.notApplicable.reasonLabel": "Motivo",
  "ui.notApplicable.showFull": "Mostrar motivo completo",
  "ui.notApplicable.showLess": "Mostrar menos",
  "ui.notApplicable.subtitle": "{repository} · PR #{pr} · head {sha}",
  "ui.notApplicable.verdictWord": "No aplica",
  "ui.runVerdict.headSha": "head {sha}",
  "ui.runVerdict.flowsFailed": "flujos fallidos",
  "ui.runVerdict.stepsFailed": "pasos fallidos",
  "ui.runVerdict.flowsFailedLine": "{failed} de {total} flujos fallidos",
  "ui.runVerdict.checkRed": "check en rojo",
  "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
  "ui.runVerdict.noRunPromptTargetUnknown": "el pull request",
  "ui.runVerdict.noRunPromptText":
    "FidesLayer no tiene una ejecución para {target}. Ejecuta los flows del System para este pull request para que la puerta pueda validarlo: {flowsUrl}",
  "ui.runVerdict.noRunCopyTitle": "Copiar prompt",
  "ui.runVerdict.noRunCopyBody":
    "Pégalo en tu agente de IA. Escribe un plan, ejecuta los flows y envía el resultado.",
  "ui.runVerdict.noRunManualTitle": "Ejecutar manualmente",
  "ui.runVerdict.noRunManualBody":
    "Prueba los flows tú mismo y sube la evidencia.",
  "ui.runVerdict.noRunSetupTitle": "Configuración de FidesLayer",
  "ui.runVerdict.noRunSetupBody":
    "Conecta el servidor MCP y la GitHub App para que las ejecuciones empiecen en cada push.",
};
