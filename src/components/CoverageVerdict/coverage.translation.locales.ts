// cspell:disable
// Missing keys fall back to English in useCoverageText.
export const COVERAGE_LOCALES: Record<string, Record<string, string>> = {
  es: {
    "ui.coverage.tableLabel": "Áreas cambiadas y qué las comprobó",
    "ui.coverage.changes": "Qué cambia este PR",
    "ui.coverage.checkedBy": "Qué lo comprobó",
    "ui.coverage.status": "Estado",
    "ui.coverage.nothing": "Nada",
    "ui.coverage.statusChecked": "Comprobado",
    "ui.coverage.statusNotChecked": "Sin comprobar",
    "ui.coverage.statusFailed": "Falló",
    "ui.coverage.statusNotApplicable": "No aplica",
    "ui.coverage.reasonGo":
      "Las {total} áreas cambiadas tienen una comprobación aprobada.",
    "ui.coverage.reasonNotChecked":
      "{count} de {total} áreas cambiadas nunca se comprobaron.",
    "ui.coverage.reasonFailed":
      "{count} de {total} áreas cambiadas fallaron su comprobación.",
    "ui.coverage.reasonNoPlan":
      "Este PR no tiene áreas cambiadas planificadas.",
    "ui.coverage.rule":
      "Go solo cuando cada área cambiada tiene una comprobación aprobada con evidencia. Una comprobación ausente es No-Go, no un pase.",
  },
  he: {
    "ui.coverage.tableLabel": "אזורים ששונו ומה בדק אותם",
    "ui.coverage.changes": "מה ה-PR משנה",
    "ui.coverage.checkedBy": "מה בדק אותו",
    "ui.coverage.status": "סטטוס",
    "ui.coverage.nothing": "כלום",
    "ui.coverage.statusChecked": "נבדק",
    "ui.coverage.statusNotChecked": "לא נבדק",
    "ui.coverage.statusFailed": "נכשל",
    "ui.coverage.statusNotApplicable": "לא רלוונטי",
    "ui.coverage.reasonGo": "לכל {total} האזורים ששונו יש בדיקה שעברה.",
    "ui.coverage.reasonNotChecked":
      "{count} מתוך {total} אזורים ששונו לא נבדקו אף פעם.",
    "ui.coverage.reasonFailed":
      "{count} מתוך {total} אזורים ששונו נכשלו בבדיקה.",
    "ui.coverage.reasonNoPlan": "אין אזורים מתוכננים ל-PR הזה.",
    "ui.coverage.rule":
      "Go רק כשלכל אזור ששונה יש בדיקה שעברה עם ראיות. בדיקה חסרה היא No-Go, לא מעבר.",
  },
  hi: {
    "ui.coverage.tableLabel": "बदले गए क्षेत्र और उन्हें किसने जांचा",
    "ui.coverage.changes": "यह PR क्या बदलता है",
    "ui.coverage.checkedBy": "किसने जांचा",
    "ui.coverage.status": "स्थिति",
    "ui.coverage.nothing": "कुछ नहीं",
    "ui.coverage.statusChecked": "जांचा गया",
    "ui.coverage.statusNotChecked": "नहीं जांचा गया",
    "ui.coverage.statusFailed": "विफल",
    "ui.coverage.statusNotApplicable": "लागू नहीं",
    "ui.coverage.reasonGo": "सभी {total} बदले गए क्षेत्रों की जांच पास हुई।",
    "ui.coverage.reasonNotChecked":
      "{total} में से {count} बदले गए क्षेत्र कभी नहीं जांचे गए।",
    "ui.coverage.reasonFailed":
      "{total} में से {count} बदले गए क्षेत्रों की जांच विफल रही।",
    "ui.coverage.reasonNoPlan":
      "इस PR के लिए कोई बदला हुआ क्षेत्र योजना में नहीं है।",
    "ui.coverage.rule":
      "Go तभी जब हर बदले गए क्षेत्र की प्रमाण सहित जांच पास हो। गायब जांच No-Go है, पास नहीं।",
  },
};
