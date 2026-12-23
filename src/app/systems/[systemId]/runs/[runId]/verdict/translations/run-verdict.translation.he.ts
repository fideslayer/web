// cspell:disable

export const RUN_VERDICT_TRANSLATIONS_HE = {
  "ui.runVerdict.verdictLabel": "פסיקה",
  "ui.runVerdict.subtitleRun": "הרצה {runId}",
  "ui.runVerdict.confidence": "ביטחון",
  "ui.runVerdict.pendingReviewBody": "ההרצה הסתיימה וממתינה להחלטת הבדיקה.",
  "ui.runVerdict.noRunBody": "אין הרצה לקישור הזה.",
  "ui.runVerdict.notRunYetBody": "ההרצה מוכנה ועוד לא התחילה.",
  "ui.runVerdict.gateLoadingBody": "טוען את פסק הרישום של ה-commit הזה.",
  "ui.runVerdict.gateErrorBody":
    "לא ניתן לטעון את פסק הרישום. רענן את הדף כדי לנסות שוב.",
  "ui.runVerdict.repositoryListFailed":
    "🙈 אופס, לא הצלחנו לקרוא את רשימת המאגרים: {cause} הדף הזה לא יכול להוסיף מזהה מאגר לבקשות שלו. יש לטעון את הדף מחדש כדי לנסות שוב.",
  "ui.runVerdict.repositoryNotLinked":
    "🧩 {repository} לא מקושר ל-System הזה, ולכן הדף הזה לא יכול להוסיף מזהה מאגר לבקשות שלו. יש לקשר אותו ל-System ולטעון את הדף מחדש.",
  "ui.runVerdict.startFailed":
    "🙈 אופס, לא הצלחנו לוודא שההרצות התחילו: {cause} יש ללחוץ על הכפתור כדי לנסות שוב.",
  "ui.runVerdict.runLoadFailed":
    "🙈 אופס, לא הצלחנו לטעון את ההרצה: {cause} יש לטעון את הדף מחדש כדי לנסות שוב.",
  "ui.runVerdict.cause.network": "לא הצלחנו להגיע לשרת. יש לבדוק את החיבור.",
  "ui.runVerdict.cause.access":
    "לא הצלחנו לקבל גישה לרג'יסטרי של סביבת העבודה ({reason}).",
  "ui.runVerdict.cause.server": "בשרת שלנו אירעה שגיאה.",
  "ui.runVerdict.cause.refused": "הרג'יסטרי דחה את הבקשה ({reason}).",
  "ui.runVerdict.cause.not_linked": "ה-System לא מקשר את המאגר הזה.",
  "ui.runVerdict.cause.other": "משהו השתבש אצלנו ({reason}).",
  "ui.runVerdict.traceCode": "קוד מעקב: {code}",
  "ui.runVerdict.progressLabel": "התקדמות ההרצה",
  "ui.runVerdict.phaseComplete": "הושלמה",
  "ui.runVerdict.liveLogLabel": "יומן חי",
  "ui.runVerdict.bugVideoCaption": "סרטון באג שהוקלט על ידי הסוכן",
  "ui.runVerdict.openRun": "פתיחת הרצה",
  "ui.runVerdict.seeRunReport": "צפייה בדוח ההרצה",
  "ui.runVerdict.promptText":
    "פתחו את ההרצה {runId} ב-FidesLayer ובדקו את הפסיקה: {runUrl}",
  "ui.runVerdict.previewGoal":
    "סוכן ה-AI שלך פותח את ההרצה {runId} ומדווח על הפסיקה שלה.",
  "ui.runVerdict.previewPrompt": "הנחיה",
  "ui.runVerdict.previewHint": "לחצו כדי להעתיק",
  "ui.notApplicable.missing": "אין רשומת לא רלוונטי שמכסה את הקומיט הזה.",
  "ui.notApplicable.openPullRequest": "פתיחת Pull Request",
  "ui.notApplicable.promptText":
    "פתיחת ה-Pull Request {repository} #{pr} ובדיקת הסיבה בכתובת: {url}",
  "ui.notApplicable.reasonLabel": "סיבה",
  "ui.notApplicable.showFull": "הצגת הסיבה המלאה",
  "ui.notApplicable.showLess": "הצגה מקוצרת",
  "ui.notApplicable.subtitle": "{repository} · PR #{pr} · ראש {sha}",
  "ui.notApplicable.verdictWord": "לא רלוונטי",
  "ui.runVerdict.headSha": "head {sha}",
  "ui.runVerdict.flowsFailed": "תהליכים נכשלו",
  "ui.runVerdict.stepsFailed": "שלבים נכשלו",
  "ui.runVerdict.flowsFailedLine": "{failed} מתוך {total} תהליכים נכשלו",
  "ui.runVerdict.checkRed": "check אדום",
  "ui.runVerdict.noRunPromptTarget": "{repository}#{pr}",
  "ui.runVerdict.noRunPromptTargetUnknown": "בקשת המשיכה",
  "ui.runVerdict.noRunPromptText":
    "ל-FidesLayer אין הרצה עבור {target}. הרץ את ה-flows של המערכת לבקשת המשיכה הזו כדי שהשער יוכל לבדוק אותה: {flowsUrl}",
  "ui.runVerdict.noRunCopyTitle": "העתק prompt",
  "ui.runVerdict.noRunCopyBody":
    "הדבק אותו בסוכן ה-AI שלך. הוא כותב תוכנית, מריץ את ה-flows ושולח את התוצאה.",
  "ui.runVerdict.noRunManualTitle": "הרצה ידנית",
  "ui.runVerdict.noRunManualBody": "בדוק את ה-flows בעצמך והעלה את הראיות.",
  "ui.runVerdict.noRunSetupTitle": "הגדרת FidesLayer",
  "ui.runVerdict.noRunSetupBody":
    "חבר את שרת ה-MCP ואת ה-GitHub App כדי שהרצות יתחילו בכל push.",
};
