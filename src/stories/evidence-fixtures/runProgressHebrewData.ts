import type { RunProgressItem } from "../../apiTypes";
import { progress } from "./runProgressData";

// Hebrew labels and longer details, so the right-to-left story wraps real phase text.
export const runningRunProgressHebrew: RunProgressItem[] = [
  progress(
    "queued",
    "ממתין לתור ההרצה",
    "ההרצה נוצרה מהזרימה שנבחרה, וממתינה להקצאת סביבת עבודה פנויה לפני שהסוכן יתחיל.",
    "complete",
    "2026-07-26T09:10:00Z",
  ),
  progress(
    "starting_agent",
    "הפעלת הסוכן ומכולת הריצה",
    "מנהל זמן הריצה מכין את מכולת הסוכן, טוען את הכלים ומוודא שהגישה לאתר נבדקת כראוי.",
    "complete",
    "פועל",
  ),
  progress(
    "running_checks",
    "ביצוע הבדיקות מול האתר",
    "הסוכן מבצע את מטרת הזרימה מול כתובת האתר, שלב אחר שלב, ומתעד כל מסך שהוא פוגש.",
    "complete",
    "פותח את תצוגת התשלום המקדימה",
  ),
  progress(
    "collecting_evidence",
    "איסוף ראיות לבדיקה",
    "צילומי מסך, עקבות, יומנים ותשובות לדוח נאספים ומסומנים לבדיקה אנושית.",
    "complete",
    "0/1 פריטי ראיה נדרשים מוכנים",
  ),
  progress(
    "report_ready",
    "הדוח ממתין להשלמה",
    "ממתינים לדוח ולרמת הביטחון, לאחר שכל הראיות הנדרשות יסתיימו ויאושרו.",
    "active",
    null,
  ),
];
