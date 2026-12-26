import type { Locale } from "../../i18n/translation";

// Copy for the home overview's access failure (a 401 from a summary call).
// Kept beside the view rather than in the i18n catalogs, so the committed
// catalog digests stay unchanged (see src/i18n/locale-modules.test.ts).
export const HOME_ACCESS_COPY: Record<
  Locale,
  { action: string; description: string; title: string }
> = {
  en: {
    action: "Sign in again",
    description:
      "Sign in again to load your System overview. Your saved Systems, Flows, Reports, and Runs have not changed.",
    title: "Your sign-in is no longer valid",
  },
  es: {
    action: "Volver a iniciar sesión",
    description:
      "Vuelve a iniciar sesión para cargar tu resumen de sistemas. Tus sistemas, flujos, informes y ejecuciones guardados no han cambiado.",
    title: "Tu inicio de sesión ya no es válido",
  },
  he: {
    action: "התחברות מחדש",
    description:
      "יש להתחבר שוב כדי לטעון את סקירת המערכות. המערכות, הזרימות, הדוחות וההרצות השמורים לא השתנו.",
    title: "הכניסה שלך כבר אינה תקפה",
  },
  hi: {
    action: "फिर से साइन इन करें",
    description:
      "अपना सिस्टम अवलोकन लोड करने के लिए फिर से साइन इन करें। आपके सहेजे गए सिस्टम, प्रवाह, रिपोर्ट और रन नहीं बदले हैं।",
    title: "आपका साइन-इन अब मान्य नहीं है",
  },
};
